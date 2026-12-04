package com.cstech.cms.messaging;

import com.cstech.cms.dto.ocpp.MeterValuesRequest;
import com.cstech.cms.entity.ChargingTransaction;
import com.cstech.cms.service.MeterValueService;
import com.cstech.cms.service.TransactionService;
import com.cstech.cms.context.TenantContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class OcppUplinkEventConsumer {

    private final MeterValueService meterValueService;
    private final TransactionService transactionService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "ocpp-uplink", groupId = "cms-charging-uplink-group")
    public void consumeUplinkEvent(String message) {
        log.info("Kafka: Received OCPP uplink event: {}", message);
        try {
            JsonNode root = objectMapper.readTree(message);
            String eventType = root.path("eventType").asText();
            Long companyId = root.hasNonNull("companyId") ? root.path("companyId").asLong() : null;
            String payloadStr = root.path("payload").asText();

            if ("MeterValues".equalsIgnoreCase(eventType)) {
                MeterValuesRequest dto = objectMapper.readValue(payloadStr, MeterValuesRequest.class);
                try {
                    TenantContext.setCurrentTenant(companyId);
                    meterValueService.saveMeterValues(dto);
                    log.info("Successfully processed and saved MeterValues for transaction: {}", dto.getTransactionId());
                } finally {
                    TenantContext.clear();
                }
            } else {
                log.debug("Skipping OCPP uplink event type: {}", eventType);
            }
        } catch (Exception e) {
            log.error("Kafka: Failed to process OCPP uplink event", e);
        }
    }

    @KafkaListener(topics = "charger-connection-events", groupId = "cms-charging-connection-group")
    public void consumeConnectionEvent(String message) {
        log.info("Kafka (cms-charging): Received charger connection event: {}", message);
        authenticateSystemUser();
        try {
            JsonNode root = objectMapper.readTree(message);
            String eventType = root.path("eventType").asText();
            String chargerId = root.path("chargerId").asText();
            Long companyId = root.hasNonNull("companyId") ? root.path("companyId").asLong() : null;
            String stopReason = root.hasNonNull("reason") ? root.path("reason").asText() : "WebSocketDisconnect";

            if ("DISCONNECTED".equalsIgnoreCase(eventType)) {
                TenantContext.setCurrentTenant(companyId);
                try {
                    List<ChargingTransaction> activeTxs = transactionService.findActiveByCharger(chargerId);
                    for (ChargingTransaction tx : activeTxs) {
                        log.warn("AUTO-STOP TX (DISCONNECT) in cms-charging → chargerId={}, txId={}", chargerId, tx.getTransactionId());
                        transactionService.forceStopWithEnergyRecovery(tx, stopReason);
                    }
                    log.info("Successfully processed disconnect transactions for charger: {}", chargerId);
                } finally {
                    TenantContext.clear();
                }
            }
        } catch (Exception e) {
            log.error("Kafka (cms-charging): Failed to process charger connection event", e);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    private void authenticateSystemUser() {
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_SUPER_ADMIN");
        User systemUser = new User("system@cstech.ai", "", List.of(authority));
        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(systemUser, null, systemUser.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(authToken);
    }
}
