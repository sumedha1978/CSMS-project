package com.cstech.cms.ocpp.command;

import com.cstech.cms.entity.OcppCommand;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.enums.ConnectionStatus;
import com.cstech.cms.enums.CommandStatus;
import com.cstech.cms.context.TenantContext;
import com.cstech.cms.ocpp.registry.ChargerRegistry;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.OcppCommandRepository;
import com.cstech.cms.request.ClearChargingProfileRequest;
import com.cstech.cms.request.SetChargingProfileRequest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.time.LocalDateTime;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class RemoteCommandService {

    private static final long COMMAND_TIMEOUT_SECONDS = 30;

    private final ChargerRegistry registry;
    private final ObjectMapper mapper;
    private final OcppCommandRepository commandRepository;
    private final ChargerRepository chargerRepository;

    public JsonNode sendCommand(
            String chargerId,
            OcppCommandType commandType,
            Object payload
    ) {

        log.info(
                "Sending OCPP command -> charger={}, type={}, payload={}",
                chargerId,
                commandType,
                payload
        );

        Charger charger = chargerRepository.findById(chargerId)
                .orElseThrow(() -> new IllegalArgumentException("Charger not found: " + chargerId));

        WebSocketSession session = registry.getSession(chargerId)
                .orElseThrow(() -> new IllegalStateException("Charger is offline: " + chargerId));

        String messageId = UUID.randomUUID().toString();
        OcppCommand cmd = null;

        try {
            // [2, "MessageId", "Action", {Payload}]
            String jsonRequest = mapper.writeValueAsString(
                    List.of(2, messageId, commandType.action(), payload)
            );

            // Save to database for history
            cmd = new OcppCommand();
            cmd.setUid(messageId);
            cmd.setChargerId(chargerId);
            cmd.setCommandType(commandType.action());
            cmd.setConnectorId(extractConnectorId(payload));
            cmd.setCompanyId(charger.getCompanyId());
            cmd.setSiteId(charger.getSiteId());
            cmd.setRequestedBy(TenantContext.getCurrentUser());
            cmd.setRequestPayload(mapper.valueToTree(payload).toString());
            cmd.setStatus(CommandStatus.SENT);
            cmd.setSentAt(LocalDateTime.now());
            cmd = commandRepository.save(cmd);

            CompletableFuture<JsonNode> responseFuture = new CompletableFuture<>();
            registry.registerPendingCall(messageId, cmd.getId(), responseFuture);

            synchronized (session) {
                session.sendMessage(new TextMessage(jsonRequest));
            }

            return responseFuture.get(COMMAND_TIMEOUT_SECONDS, TimeUnit.SECONDS);

        } catch (TimeoutException e) {
            registry.removePendingCall(messageId);
            if (cmd != null) {
                cmd.setStatus(CommandStatus.TIMEOUT);
                cmd.setErrorMessage("Timed out waiting for charger response");
                cmd.setCompletedAt(LocalDateTime.now());
                commandRepository.save(cmd);
            }
            throw new IllegalStateException("Timed out waiting for charger response", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            registry.removePendingCall(messageId);
            if (cmd != null) {
                cmd.setStatus(CommandStatus.FAILED);
                cmd.setErrorMessage("Interrupted while waiting for charger response");
                cmd.setCompletedAt(LocalDateTime.now());
                commandRepository.save(cmd);
            }
            throw new IllegalStateException("Interrupted while waiting for charger response", e);
        } catch (ExecutionException e) {
            registry.removePendingCall(messageId);
            throw new IllegalStateException("Charger rejected command", e.getCause());
        } catch (Exception e) {
            log.error("Failed to send OCPP command -> charger={}, error={}", chargerId, e.getMessage());
            registry.removePendingCall(messageId);
            if (cmd != null) {
                cmd.setStatus(CommandStatus.FAILED);
                cmd.setErrorMessage(e.getMessage());
                cmd.setCompletedAt(LocalDateTime.now());
                commandRepository.save(cmd);
            }
            throw new IllegalStateException("Failed to send command", e);
        }
    }

    // =====================================================
    // CHANGE AVAILABILITY
    // =====================================================

    public void changeAvailability(
            String chargerId,
            Integer connectorId,
            String type // "Operative" | "Inoperative"
    ) {

        WebSocketSession session = registry.getSession(chargerId)
                .orElseThrow(() -> new IllegalStateException("Charger is offline"));

        String uid = UUID.randomUUID().toString();

        String msg = """
        [2,"%s","ChangeAvailability",{
            "connectorId":%d,
            "type":"%s"
        }]
        """.formatted(uid, connectorId, type);

        send(session, msg);
    }


    // =====================================================
    // RESET
    // =====================================================

    public JsonNode reset(String chargerId, String type) {

        validateChargerOnline(chargerId);

        Map<String, Object> payload = Map.of(
                "type", type  // "Soft" | "Hard"
        );

        return sendCommand(
                chargerId,
                OcppCommandType.RESET,
                payload
        );
    }

    // =====================================================
    // PRIVATE HELPERS
    // =====================================================

    private void validateChargerOnline(String chargerId) {
        if (registry.getSession(chargerId).isEmpty()) {
            throw new IllegalStateException("Charger is offline");
        }
    }

    private void send(WebSocketSession session, String msg) {
        try {
            synchronized (session) {
                session.sendMessage(new TextMessage(msg));
            }
        } catch (Exception e) {
            log.error("Failed to send OCPP message -> sessionId={}", session.getId(),e);
            throw new IllegalStateException("WebSocket send failed");
        }
    }


    public JsonNode remoteStart(String chargerId, int connectorId, String idTag) {

        // 🛡️ Pre-authorize in registry so StartTransaction is allowed
        registry.authorize(chargerId, connectorId, idTag);

        return sendCommand(
                chargerId,
                OcppCommandType.REMOTE_START_TRANSACTION,
                Map.of(
                        "connectorId", connectorId,
                        "idTag", idTag
                )
        );
    }


    public JsonNode remoteStop(String chargerId, int transactionId) {

        return sendCommand(
                chargerId,
                OcppCommandType.REMOTE_STOP_TRANSACTION,
                Map.of(
                        "transactionId", transactionId
                )
        );
    }


    public JsonNode reserveNow(String chargerId, int connectorId, String idTag, String expiryDate, int reservationId) {

        return sendCommand(
                chargerId,
                OcppCommandType.RESERVE_NOW,
                Map.of(
                        "connectorId", connectorId,
                        "idTag", idTag,
                        "expiryDate", expiryDate,
                        "reservationId", reservationId
                )
        );
    }


    public JsonNode cancelReservation(String chargerId, int reservationId) {

        return sendCommand(
                chargerId,
                OcppCommandType.CANCEL_RESERVATION,
                Map.of(
                        "reservationId", reservationId
                )
        );
    }

    private Integer extractConnectorId(Object payload) {

        if (!(payload instanceof Map<?, ?> map)) {
            return null;
        }

        Object connectorId = map.get("connectorId");

        if (connectorId instanceof Integer value) {
            return value;
        }

        return null;
    }


    public JsonNode setChargingProfile(
            String chargerId,
            SetChargingProfileRequest request
    ) {

        Map<String, Object> payload = Map.of(

                "connectorId",
                request.getConnectorId(),

                "csChargingProfiles",
                Map.of(

                        "chargingProfileId",
                        request.getChargingProfileId(),

                        "stackLevel",
                        request.getStackLevel(),

                        "chargingProfilePurpose",
                        request.getChargingProfilePurpose(),

                        "chargingProfileKind",
                        request.getChargingProfileKind(),

                        "chargingSchedule",
                        Map.of(

                                "chargingRateUnit",
                                request.getChargingRateUnit(),

                                "chargingSchedulePeriod",
                                List.of(
                                        Map.of(
                                                "startPeriod", 0,
                                                "limit", request.getLimitW()
                                         )
                                )
                        )
                )
        );

        return sendCommand(
                chargerId,
                OcppCommandType.SET_CHARGING_PROFILE,
                payload
        );
    }

    public JsonNode clearChargingProfile(
            String chargerId,
            ClearChargingProfileRequest request
    ) {

        Map<String, Object> payload = new HashMap<>();

        if (request.getConnectorId() != null) {
            payload.put(
                    "connectorId",
                    request.getConnectorId()
            );
        }

        if (request.getChargingProfileId() != null) {
            payload.put(
                    "id",
                    request.getChargingProfileId()
            );
        }

        return sendCommand(
                chargerId,
                OcppCommandType.CLEAR_CHARGING_PROFILE,
                payload
        );
    }

}
