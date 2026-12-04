package com.cstech.cms.ocpp.router;

import com.cstech.cms.dto.ocpp.BootNotificationRequest;
import com.cstech.cms.dto.ocpp.MeterValuesRequest;
import com.cstech.cms.dto.ocpp.StartTransactionRequest;
import com.cstech.cms.dto.ocpp.StatusNotificationRequest;
import com.cstech.cms.dto.ocpp.StopTransactionRequest;
import com.cstech.cms.entity.OcppCommand;
import com.cstech.cms.grpc.*;
import com.cstech.cms.ocpp.error.OcppErrorCode;
import com.cstech.cms.ocpp.error.OcppException;
import com.cstech.cms.ocpp.registry.ChargerRegistry;
import com.cstech.cms.ocpp.util.OcppErrorBuilder;
import com.cstech.cms.service.OcppCommandService;
import com.cstech.cms.service.OcppMessageLogService;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.devh.boot.grpc.client.inject.GrpcClient;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class OcppMessageRouter {

    private final ObjectMapper mapper = new ObjectMapper()
            .configure(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    private final ChargerRegistry registry;
    private final OcppMessageLogService messageLogService;
    private final OcppCommandService commandService;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final com.cstech.cms.repository.ChargerRepository chargerRepository;
    private final com.cstech.cms.service.DashboardRealtimeService dashboardRealtimeService;

    @GrpcClient("cms-core")
    private ChargerAuthServiceGrpc.ChargerAuthServiceBlockingStub chargerAuthServiceStub;

    @GrpcClient("cms-charging")
    private ChargingGrpcServiceGrpc.ChargingGrpcServiceBlockingStub chargingServiceStub;

    private <T> T readDto(JsonNode payload, Class<T> type) {
        try {
            return mapper.treeToValue(payload, type);
        } catch (Exception e) {
            log.error("OCPP Deserialization Failed for {}: payload={}, error={}", 
                    type.getSimpleName(), payload, e.getMessage());
            throw new OcppException(
                    OcppErrorCode.FormationViolation,
                    "Invalid payload for " + type.getSimpleName() + ": " + e.getMessage()
            );
        }
    }

    private void handleCallResult(String uid, JsonNode payload) {
        log.info("CALLRESULT received -> uid={}", uid);
        try {
            OcppCommand command = commandService.findByUid(uid);
            if (command != null) {
                logOcppMessage(command.getChargerId(), "Result", payload, "[3,\"" + uid + "\",...]");
            }
            commandService.markAccepted(uid, payload != null ? payload.toString() : "{}");
            registry.completePendingCall(uid, payload);
        } catch (Exception e) {
            log.error("Failed processing CALLRESULT -> uid={}", uid, e);
            registry.completePendingCallExceptionally(uid, e);
        }
    }

    private void handleCallError(String uid, String errorCode, String errorDescription) {
        log.error("CALLERROR received -> uid={}, error={}", uid, errorCode);
        try {
            OcppCommand command = commandService.findByUid(uid);
            if (command != null) {
                logOcppMessage(command.getChargerId(), "Error", null, "[4,\"" + uid + "\",\"" + errorCode + "\",\"" + errorDescription + "\"]");
            }
            commandService.markRejected(uid, errorCode + ": " + errorDescription);
        } finally {
            registry.completePendingCallExceptionally(uid, new RuntimeException("OCPP Error: " + errorCode + " - " + errorDescription));
        }
    }

    private void logOcppMessage(String chargerId, String action, JsonNode payload, String response) {
        try {
            Integer connectorId = null;
            Integer transactionId = null;

            if (payload != null) {
                if (payload.has("connectorId") && !payload.get("connectorId").isNull()) {
                    connectorId = payload.get("connectorId").asInt();
                }
                if (payload.has("transactionId") && !payload.get("transactionId").isNull()) {
                    transactionId = payload.get("transactionId").asInt();
                }
            }

            messageLogService.log(
                    chargerId,
                    connectorId,
                    transactionId,
                    action,
                    "CP→CMS",
                    payload != null ? payload.toString() : null,
                    response
            );
        } catch (Exception e) {
            log.error("Failed to log OCPP message → action={}, charger={}", action, chargerId, e);
        }
    }

    public void route(WebSocketSession session, String rawMessage) {
        try {
            JsonNode root = mapper.readTree(rawMessage);
            int messageType = root.get(0).asInt();
            String uid = root.get(1).asText();

            if (messageType == 2) {
                String action = root.get(2).asText();
                JsonNode payload = root.get(3);
                String chargerId = extractChargerId(session);

                try {
                    handleCall(session, uid, action, payload);
                } catch (OcppException oe) {
                    String errorResponse = OcppErrorBuilder.build(uid, oe.getErrorCode(), oe.getMessage());
                    logOcppMessage(chargerId, action, payload, errorResponse);
                    send(session, errorResponse);
                } catch (Exception e) {
                    log.error("OCPP INTERNAL ERROR → action={}, uid={}", action, uid, e);
                    String errorResponse = OcppErrorBuilder.build(uid, OcppErrorCode.InternalError, e.getClass().getSimpleName() + ": " + e.getMessage());
                    logOcppMessage(chargerId, action, payload, errorResponse);
                    send(session, errorResponse);
                }
            } else if (messageType == 3) {
                JsonNode payload = root.get(2);
                handleCallResult(uid, payload);
            } else if (messageType == 4) {
                String errorCode = root.get(2).asText();
                String errorDescription = root.get(3).asText();
                handleCallError(uid, errorCode, errorDescription);
            }
        } catch (Exception e) {
            log.error("Failed to parse OCPP raw message: {}", rawMessage, e);
        }
    }

    private void handleCall(WebSocketSession session, String uid, String action, JsonNode payload) throws IOException {
        String chargerId = extractChargerId(session);
        Long companyId = (Long) session.getAttributes().get("companyId");

        switch (action) {
            case "BootNotification" -> {
                BootNotificationRequest dto = readDto(payload, BootNotificationRequest.class);
                log.info("BootNotification: chargerId={}, vendor={}, model={}", chargerId, dto.getChargePointVendor(), dto.getChargePointModel());

                BootRequest bootRequest = BootRequest.newBuilder()
                        .setChargerId(chargerId)
                        .setChargePointVendor(dto.getChargePointVendor() != null ? dto.getChargePointVendor() : "")
                        .setChargePointModel(dto.getChargePointModel() != null ? dto.getChargePointModel() : "")
                        .setFirmwareVersion(dto.getFirmwareVersion() != null ? dto.getFirmwareVersion() : "")
                        .setChargePointSerialNumber(dto.getChargePointSerialNumber() != null ? dto.getChargePointSerialNumber() : "")
                        .setIccid(dto.getIccid() != null ? dto.getIccid() : "")
                        .build();

                BootResponse bootResponse = chargingServiceStub.processBootNotification(bootRequest);

                String response = mapper.writeValueAsString(
                        List.of(3, uid, Map.of(
                                "status", bootResponse.getStatus(),
                                "currentTime", bootResponse.getCurrentTime(),
                                "interval", bootResponse.getInterval()
                        ))
                );

                logOcppMessage(chargerId, "BootNotification", payload, response);
                send(session, response);
            }

            case "Heartbeat" -> {
                // Async Heartbeat publish
                publishUplinkEvent(chargerId, companyId, "Heartbeat", payload);
                String response = mapper.writeValueAsString(
                        List.of(3, uid, Map.of("currentTime", Instant.now().toString()))
                );
                logOcppMessage(chargerId, "Heartbeat", payload, response);
                send(session, response);

                try {
                    Long siteId = null;
                    var charger = chargerRepository.findById(chargerId).orElse(null);
                    if (charger != null) {
                        siteId = charger.getSiteId();
                        if (companyId == null) {
                            companyId = charger.getCompanyId();
                        }
                    }
                    dashboardRealtimeService.publishHeartbeat(companyId, siteId, chargerId);
                } catch (Exception e) {
                    log.error("Failed to publish live heartbeat to dashboard", e);
                }
            }

            case "StatusNotification" -> {
                StatusNotificationRequest dto = readDto(payload, StatusNotificationRequest.class);
                // Async StatusNotification publish
                publishUplinkEvent(chargerId, companyId, "StatusNotification", payload);
                String response = buildOkResponse(uid);
                logOcppMessage(chargerId, "StatusNotification", payload, response);
                send(session, response);

                try {
                    Long siteId = null;
                    var charger = chargerRepository.findById(chargerId).orElse(null);
                    if (charger != null) {
                        siteId = charger.getSiteId();
                        if (companyId == null) {
                            companyId = charger.getCompanyId();
                        }
                    }
                    dashboardRealtimeService.publishStatusNotification(companyId, siteId, chargerId, dto.getConnectorId(), dto.getStatus(), dto.getErrorCode());
                } catch (Exception e) {
                    log.error("Failed to publish live status notification to dashboard", e);
                }
            }

            case "Authorize" -> {
                String idTag = payload.get("idTag").asText();
                AuthorizeRfidRequest authReq = AuthorizeRfidRequest.newBuilder()
                        .setIdTag(idTag)
                        .setCompanyId(companyId != null ? companyId : 0L)
                        .build();

                AuthorizeRfidResponse authRes = chargerAuthServiceStub.authorizeRfid(authReq);

                if ("Accepted".equals(authRes.getStatus())) {
                    log.info("gRPC: Authorize ACCEPTED for chargerId={}, idTag={}", chargerId, idTag);
                    registry.authorize(chargerId, null, idTag);
                }

                String response = mapper.writeValueAsString(
                        List.of(3, uid, Map.of("idTagInfo", Map.of("status", authRes.getStatus())))
                );

                logOcppMessage(chargerId, "Authorize", payload, response);
                send(session, response);
            }

            case "StartTransaction" -> {
                StartTransactionRequest dto = readDto(payload, StartTransactionRequest.class);
                log.info("StartTransaction: chargerId={}, connectorId={}, idTag={}", chargerId, dto.getConnectorId(), dto.getIdTag());

                StartTxRequest txRequest = StartTxRequest.newBuilder()
                        .setChargerId(chargerId)
                        .setConnectorId(dto.getConnectorId())
                        .setIdTag(dto.getIdTag())
                        .setMeterStart(dto.getMeterStart())
                        .setTimestamp(dto.getTimestamp() != null ? dto.getTimestamp().toString() : Instant.now().toString())
                        .build();

                StartTxResponse txResponse = chargingServiceStub.processStartTransaction(txRequest);

                String response = mapper.writeValueAsString(
                        List.of(3, uid, Map.of(
                                "transactionId", txResponse.getTransactionId(),
                                "idTagInfo", Map.of("status", txResponse.getStatus())
                        ))
                );

                logOcppMessage(chargerId, "StartTransaction", payload, response);
                send(session, response);

                try {
                    Long siteId = null;
                    var charger = chargerRepository.findById(chargerId).orElse(null);
                    if (charger != null) {
                        siteId = charger.getSiteId();
                        if (companyId == null) {
                            companyId = charger.getCompanyId();
                        }
                    }
                    if ("Accepted".equals(txResponse.getStatus())) {
                        registry.registerTransaction(txResponse.getTransactionId(), dto.getConnectorId());
                        dashboardRealtimeService.publishTransactionStarted(companyId, siteId, chargerId, dto.getConnectorId(), txResponse.getTransactionId());
                    }
                } catch (Exception e) {
                    log.error("Failed to publish live transaction start to dashboard", e);
                }
            }

            case "StopTransaction" -> {
                StopTransactionRequest dto = readDto(payload, StopTransactionRequest.class);
                log.info("StopTransaction: chargerId={}, transactionId={}", chargerId, dto.getTransactionId());

                StopTxRequest stopRequest = StopTxRequest.newBuilder()
                        .setChargerId(chargerId)
                        .setTransactionId(dto.getTransactionId())
                        .setMeterStop(dto.getMeterStop())
                        .setTimestamp(dto.getTimestamp() != null ? dto.getTimestamp().toString() : Instant.now().toString())
                        .setReason(dto.getReason() != null ? dto.getReason() : "")
                        .build();

                StopTxResponse stopResponse = chargingServiceStub.processStopTransaction(stopRequest);

                String response = buildOkResponse(uid);
                logOcppMessage(chargerId, "StopTransaction", payload, response);
                send(session, response);

                try {
                    Long siteId = null;
                    var charger = chargerRepository.findById(chargerId).orElse(null);
                    if (charger != null) {
                        siteId = charger.getSiteId();
                        if (companyId == null) {
                            companyId = charger.getCompanyId();
                        }
                    }
                    Integer connId = registry.getAndClearTransactionConnector(dto.getTransactionId());
                    dashboardRealtimeService.publishTransactionStopped(companyId, siteId, chargerId, connId, dto.getTransactionId());
                } catch (Exception e) {
                    log.error("Failed to publish live transaction stop to dashboard", e);
                }
            }

            case "MeterValues" -> {
                // Async MeterValues publish to Kafka
                publishUplinkEvent(chargerId, companyId, "MeterValues", payload);
                String response = buildOkResponse(uid);
                logOcppMessage(chargerId, "MeterValues", payload, response);
                send(session, response);
            }

            default -> throw new OcppException(OcppErrorCode.NotSupported, "Action " + action + " is not supported");
        }
    }

    private void publishUplinkEvent(String chargerId, Long companyId, String eventType, JsonNode payload) {
        try {
            Map<String, Object> event = Map.of(
                "chargerId", chargerId,
                "companyId", companyId != null ? companyId : 0L,
                "eventType", eventType,
                "payload", payload.toString(),
                "timestamp", Instant.now().toString()
            );
            String message = mapper.writeValueAsString(event);
            kafkaTemplate.send("ocpp-uplink", chargerId, message);
        } catch (Exception e) {
            log.error("Failed to publish OCPP uplink event to Kafka", e);
        }
    }

    private String buildOkResponse(String uid) {
        return "[3,\"" + uid + "\",{}]";
    }

    private void send(WebSocketSession session, String rawMessage) {
        try {
            if (session.isOpen()) {
                session.sendMessage(new TextMessage(rawMessage));
                log.info("WS SENT → sessionId={}, payload={}", session.getId(), rawMessage);
            }
        } catch (Exception e) {
            log.error("Failed to send WebSocket message", e);
        }
    }

    private String extractChargerId(WebSocketSession session) {
        String path = session.getUri().getPath();
        return path.substring(path.lastIndexOf("/") + 1);
    }
}
