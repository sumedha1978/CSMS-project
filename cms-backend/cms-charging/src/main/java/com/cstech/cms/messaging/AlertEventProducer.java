package com.cstech.cms.messaging;

import com.cstech.cms.request.AlertRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AlertEventProducer {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public void publishAlert(AlertRequest request) {
        log.info("Kafka: Publishing AlertEvent for charger: {}, type: {}", request.getChargerId(), request.getType());
        try {
            String payload = objectMapper.writeValueAsString(request);
            kafkaTemplate.send("alert-events", request.getChargerId(), payload);
            log.info("Kafka: Successfully published alert event: {}", payload);
        } catch (Exception e) {
            log.error("Kafka: Failed to publish alert event", e);
        }
    }
}
