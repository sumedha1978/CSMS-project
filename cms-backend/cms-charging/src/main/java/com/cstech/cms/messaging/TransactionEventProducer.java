package com.cstech.cms.messaging;

import com.cstech.cms.entity.ChargingTransaction;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionEventProducer {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public void publishCompletedEvent(ChargingTransaction tx) {
        log.info("Kafka: Publishing TransactionCompletedEvent for txId: {}", tx.getTransactionId());
        try {
            double totalEnergyWh = tx.getEnergyConsumedKwh() != null ? tx.getEnergyConsumedKwh() * 1000 : 0.0;
            Map<String, Object> event = Map.of(
                    "transactionId", tx.getTransactionId(),
                    "chargerId", tx.getChargerId() != null ? tx.getChargerId() : "",
                    "connectorId", tx.getConnectorId() != null ? tx.getConnectorId() : 0,
                    "companyId", tx.getCompanyId() != null ? tx.getCompanyId() : 0L,
                    "siteId", tx.getSiteId() != null ? tx.getSiteId() : 0L,
                    "idTag", tx.getCustomerId() != null ? String.valueOf(tx.getCustomerId()) : "", 
                    "status", tx.getState() != null ? tx.getState().name() : "COMPLETED",
                    "startTime", tx.getStartTime() != null ? tx.getStartTime().toString() : "",
                    "endTime", tx.getEndTime() != null ? tx.getEndTime().toString() : "",
                    "totalEnergyWh", totalEnergyWh
            );
            String payload = objectMapper.writeValueAsString(event);
            kafkaTemplate.send("transaction-events", String.valueOf(tx.getTransactionId()), payload);
            log.info("Kafka: Successfully published event: {}", payload);
        } catch (Exception e) {
            log.error("Kafka: Failed to publish transaction completed event", e);
        }
    }

    public void publishStartedEvent(ChargingTransaction tx) {
        log.info("Kafka: Publishing TransactionStartedEvent for txId: {}", tx.getTransactionId());
        try {
            Map<String, Object> event = Map.of(
                    "transactionId", tx.getTransactionId(),
                    "chargerId", tx.getChargerId() != null ? tx.getChargerId() : "",
                    "connectorId", tx.getConnectorId() != null ? tx.getConnectorId() : 0,
                    "companyId", tx.getCompanyId() != null ? tx.getCompanyId() : 0L,
                    "siteId", tx.getSiteId() != null ? tx.getSiteId() : 0L,
                    "idTag", tx.getCustomerId() != null ? String.valueOf(tx.getCustomerId()) : "", 
                    "status", tx.getState() != null ? tx.getState().name() : "ACTIVE",
                    "startTime", tx.getStartTime() != null ? tx.getStartTime().toString() : "",
                    "endTime", "",
                    "totalEnergyWh", 0.0
            );
            String payload = objectMapper.writeValueAsString(event);
            kafkaTemplate.send("transaction-events", String.valueOf(tx.getTransactionId()), payload);
            log.info("Kafka: Successfully published event: {}", payload);
        } catch (Exception e) {
            log.error("Kafka: Failed to publish transaction started event", e);
        }
    }
}
