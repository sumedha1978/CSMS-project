package com.cstech.cms.messaging;

import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.Site;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.SiteRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AssetEventConsumer {

    private final ChargerRepository chargerRepository;
    private final SiteRepository siteRepository;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "core-asset-events", groupId = "cms-charging-asset-group")
    public void consumeAssetEvent(String message) {
        log.info("Kafka: Received asset event: {}", message);
        try {
            JsonNode root = objectMapper.readTree(message);
            String action = root.path("action").asText();
            String entityType = root.path("entityType").asText();
            JsonNode data = root.path("data");

            if ("CHARGER".equalsIgnoreCase(entityType)) {
                String chargerId = data.path("id").asText();
                if (chargerId == null || chargerId.isEmpty()) {
                    chargerId = data.path("chargerId").asText(); // fallback
                }
                
                if ("DELETED".equalsIgnoreCase(action)) {
                    chargerRepository.deleteById(chargerId);
                    log.info("Replicated deletion of charger: {}", chargerId);
                } else {
                    Long companyId = data.path("companyId").asLong();
                    Long siteId = data.hasNonNull("siteId") ? data.path("siteId").asLong() : null;
                    Double capacityKw = data.hasNonNull("capacityKw") ? data.path("capacityKw").asDouble() : null;
                    
                    Charger charger = Charger.builder()
                            .id(chargerId)
                            .companyId(companyId)
                            .siteId(siteId)
                            .capacityKw(capacityKw)
                            .build();
                    chargerRepository.save(charger);
                    log.info("Replicated charger: {}, company: {}, site: {}", chargerId, companyId, siteId);
                }
            } else if ("SITE".equalsIgnoreCase(entityType)) {
                Long siteId = data.path("id").asLong();
                if ("DELETED".equalsIgnoreCase(action)) {
                    siteRepository.deleteById(siteId);
                    log.info("Replicated deletion of site: {}", siteId);
                } else {
                    Long companyId = data.path("companyId").asLong();
                    String siteName = data.path("siteName").asText();
                    
                    Site site = Site.builder()
                            .id(siteId)
                            .companyId(companyId)
                            .siteName(siteName)
                            .build();
                    siteRepository.save(site);
                    log.info("Replicated site: {}, company: {}, name: {}", siteId, companyId, siteName);
                }
            }
        } catch (Exception e) {
            log.error("Kafka: Failed to process asset event", e);
        }
    }
}
