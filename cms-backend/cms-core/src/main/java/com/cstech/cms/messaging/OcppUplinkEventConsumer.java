package com.cstech.cms.messaging;

import com.cstech.cms.enums.ConnectorOperationalStatus;
import com.cstech.cms.ocpp.error.OcppErrorCode;
import com.cstech.cms.request.ConnectorRequest;
import com.cstech.cms.service.ChargerService;
import com.cstech.cms.service.ConnectorStatusService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class OcppUplinkEventConsumer {

    private final ConnectorStatusService connectorStatusService;
    private final ChargerService chargerService;
    private final ObjectMapper objectMapper;

    private void authenticateSystemUser() {
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_SUPER_ADMIN");
        User systemUser = new User("system@cstech.ai", "", List.of(authority));
        UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(systemUser, null, systemUser.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(authToken);
    }

    @KafkaListener(topics = "ocpp-uplink", groupId = "cms-core-uplink-group")
    public void consumeUplinkEvent(String message) {
        log.info("Kafka (cms-core): Received OCPP uplink event: {}", message);
        authenticateSystemUser();
        try {
            JsonNode root = objectMapper.readTree(message);
            String eventType = root.path("eventType").asText();
            String chargerId = root.path("chargerId").asText();
            String payloadStr = root.path("payload").asText();

            if ("StatusNotification".equalsIgnoreCase(eventType)) {
                JsonNode payload = objectMapper.readTree(payloadStr);
                Integer connectorId = payload.path("connectorId").asInt();
                String status = payload.path("status").asText();
                String errorCode = payload.path("errorCode").asText();
                String vendorErrorCode = payload.path("vendorErrorCode").asText(null);

                ConnectorOperationalStatus opStatus;
                try {
                    opStatus = ConnectorOperationalStatus.valueOf(status);
                } catch (Exception ex) {
                    log.warn("Invalid connector operational status: {}", status);
                    opStatus = ConnectorOperationalStatus.Available;
                }

                OcppErrorCode ocppErrorCode;
                try {
                    ocppErrorCode = OcppErrorCode.valueOf(errorCode);
                } catch (Exception ex) {
                    ocppErrorCode = OcppErrorCode.NoError;
                }

                ConnectorRequest request = ConnectorRequest.builder()
                        .chargerId(chargerId)
                        .connectorId(connectorId)
                        .status(opStatus)
                        .errorCode(ocppErrorCode)
                        .vendorErrorCode(vendorErrorCode)
                        .build();

                connectorStatusService.update(request);
                log.info("Successfully updated connector status in cms-core: chargerId={}, connectorId={}, status={}",
                        chargerId, connectorId, status);
            }
        } catch (Exception e) {
            log.error("Kafka (cms-core): Failed to process OCPP uplink event", e);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    @KafkaListener(topics = "charger-connection-events", groupId = "cms-core-connection-group")
    public void consumeConnectionEvent(String message) {
        log.info("Kafka (cms-core): Received charger connection event: {}", message);
        authenticateSystemUser();
        try {
            JsonNode root = objectMapper.readTree(message);
            String eventType = root.path("eventType").asText();
            String chargerId = root.path("chargerId").asText();

            if ("CONNECTED".equalsIgnoreCase(eventType)) {
                chargerService.updateHeartbeat(chargerId);
                log.info("Successfully updated charger connection status to ONLINE: chargerId={}", chargerId);
            } else if ("DISCONNECTED".equalsIgnoreCase(eventType)) {
                chargerService.markOffline(chargerId);
                log.info("Successfully marked charger and its connectors OFFLINE/UNAVAILABLE: chargerId={}", chargerId);
            }
        } catch (Exception e) {
            log.error("Kafka (cms-core): Failed to process charger connection event", e);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }
}
