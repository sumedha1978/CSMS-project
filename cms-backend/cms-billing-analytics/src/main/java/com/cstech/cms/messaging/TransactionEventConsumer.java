package com.cstech.cms.messaging;

import com.cstech.cms.entity.ChargingTransaction;
import com.cstech.cms.enums.TransactionState;
import com.cstech.cms.repository.TransactionRepository;
import com.cstech.cms.service.BillingService;
import com.cstech.cms.service.KpiService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import com.cstech.cms.context.TenantContext;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionEventConsumer {

    private final TransactionRepository transactionRepository;
    private final BillingService billingService;
    private final KpiService kpiService;
    private final com.cstech.cms.websocket.BillingRealtimePublisher billingRealtimePublisher;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "transaction-events", groupId = "cms-billing-analytics-group")
    public void consumeTransactionEvent(String message) {
        log.info("Kafka: Received transaction event in cms-billing-analytics: {}", message);
        try {
            JsonNode root = objectMapper.readTree(message);
            Integer transactionId = root.path("transactionId").asInt();
            String chargerId = root.path("chargerId").asText();
            Integer connectorId = root.path("connectorId").asInt();
            Long companyId = root.path("companyId").asLong();
            Long siteId = root.hasNonNull("siteId") ? root.path("siteId").asLong() : null;
            String idTag = root.path("idTag").asText();
            String status = root.path("status").asText();
            String startTimeStr = root.path("startTime").asText();
            String endTimeStr = root.path("endTime").asText();
            double totalEnergyWh = root.path("totalEnergyWh").asDouble();

            LocalDateTime startTime = null;
            if (startTimeStr != null && !startTimeStr.isEmpty()) {
                startTime = LocalDateTime.parse(startTimeStr);
            }
            LocalDateTime endTime = null;
            if (endTimeStr != null && !endTimeStr.isEmpty()) {
                endTime = LocalDateTime.parse(endTimeStr);
            }

            Long customerId = null;
            if (idTag != null && !idTag.isEmpty()) {
                try {
                    customerId = Long.valueOf(idTag);
                } catch (NumberFormatException e) {
                    log.warn("Invalid customer idTag: {}", idTag);
                }
            }

            TransactionState state;
            try {
                state = TransactionState.valueOf(status);
            } catch (IllegalArgumentException e) {
                state = TransactionState.COMPLETED;
            }

            ChargingTransaction tx = transactionRepository.findByTransactionId(transactionId)
                    .orElseGet(() -> ChargingTransaction.builder()
                            .id((long) transactionId)
                            .transactionId(transactionId)
                            .build());

            tx.setChargerId(chargerId);
            tx.setConnectorId(connectorId);
            tx.setCompanyId(companyId);
            tx.setSiteId(siteId);
            tx.setCustomerId(customerId);
            tx.setState(state);
            tx.setStartTime(startTime);
            tx.setEndTime(endTime);
            tx.setEnergyConsumedKwh(totalEnergyWh / 1000.0);

            if (tx.getTotalAmount() == null) {
                tx.setTotalAmount(java.math.BigDecimal.ZERO);
            }

            // Save transaction to analytics database
            transactionRepository.save(tx);
            log.info("Saved transaction: {} to cms-billing-analytics db", transactionId);

            // Publish real-time live section events over WebSocket
            try {
                billingRealtimePublisher.publishAllSections(companyId, siteId);
            } catch (Exception e) {
                log.error("Failed to publish real-time billing WebSocket events", e);
            }

            // If the transaction is stopped/completed, generate bill and update KPI!
            if (state == TransactionState.STOPPED || state == TransactionState.COMPLETED) {
                try {
                    TenantContext.setCurrentTenant(companyId);
                    
                    org.springframework.security.core.authority.SimpleGrantedAuthority authority =
                            new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_SUPER_ADMIN");
                    org.springframework.security.core.userdetails.User systemUser =
                            new org.springframework.security.core.userdetails.User("system@cstech.ai", "", java.util.List.of(authority));
                    org.springframework.security.authentication.UsernamePasswordAuthenticationToken authToken =
                            new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(systemUser, null, systemUser.getAuthorities());
                    org.springframework.security.core.context.SecurityContextHolder.getContext().setAuthentication(authToken);
                    
                    try {
                        log.info("Generating bill for transaction: {}", transactionId);
                        billingService.generateBill(transactionId);
                    } catch (Exception e) {
                        log.error("Failed to generate bill for transaction: {}", transactionId, e);
                    }

                    try {
                        log.info("Updating energy KPI for transaction: {}", transactionId);
                        kpiService.updateEnergyKpi(endTime, chargerId, totalEnergyWh / 1000.0, companyId, siteId);
                    } catch (Exception e) {
                        log.error("Failed to update energy KPI for transaction: {}", transactionId, e);
                    }
                } finally {
                    TenantContext.clear();
                    org.springframework.security.core.context.SecurityContextHolder.clearContext();
                }
            }
        } catch (Exception e) {
            log.error("Kafka: Failed to process transaction event in cms-billing-analytics", e);
        }
    }
}
