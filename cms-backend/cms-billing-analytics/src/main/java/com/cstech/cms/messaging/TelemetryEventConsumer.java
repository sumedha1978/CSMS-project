package com.cstech.cms.messaging;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.ConnectorStatus;
import com.cstech.cms.enums.ChargerState;
import com.cstech.cms.enums.ConnectorOperationalStatus;
import com.cstech.cms.ocpp.error.OcppErrorCode;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.ConnectorStatusRepository;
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

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class TelemetryEventConsumer {

    private final ChargerRepository chargerRepository;
    private final ConnectorStatusRepository connectorStatusRepository;
    private final ObjectMapper objectMapper;

    private void authenticateSystemUser() {
        SimpleGrantedAuthority authority = new SimpleGrantedAuthority("ROLE_SUPER_ADMIN");
        User systemUser = new User("system@cstech.ai", "", List.of(authority));
        UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(systemUser, null, systemUser.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(authToken);
    }

    @KafkaListener(topics = "charger-connection-events", groupId = "cms-billing-analytics-group")
    public void consumeConnectionEvent(String message) {
        log.info("Kafka: Received charger connection event in cms-billing-analytics: {}", message);
        authenticateSystemUser();
        try {
            JsonNode root = objectMapper.readTree(message);
            String chargerId = root.path("chargerId").asText();
            String eventType = root.path("eventType").asText(); // CONNECTED or DISCONNECTED
            Long companyId = root.hasNonNull("companyId") ? root.path("companyId").asLong() : null;

            if (companyId != null) {
                TenantContext.setCurrentTenant(companyId);
            }
            try {
                chargerRepository.findById(chargerId).ifPresent(charger -> {
                    if ("CONNECTED".equalsIgnoreCase(eventType)) {
                        charger.setState(ChargerState.AVAILABLE);
                    } else if ("DISCONNECTED".equalsIgnoreCase(eventType)) {
                        charger.setState(ChargerState.OFFLINE);
                    }
                    chargerRepository.save(charger);
                    log.info("Updated charger {} state to {}", chargerId, charger.getState());
                });
            } finally {
                TenantContext.clear();
            }
        } catch (Exception e) {
            log.error("Kafka: Failed to process charger connection event", e);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    @KafkaListener(topics = "ocpp-uplink", groupId = "cms-billing-analytics-group")
    public void consumeUplinkEvent(String message) {
        authenticateSystemUser();
        try {
            JsonNode root = objectMapper.readTree(message);
            String eventType = root.path("eventType").asText();
            String chargerId = root.path("chargerId").asText();
            Long companyId = root.hasNonNull("companyId") ? root.path("companyId").asLong() : null;
            String payloadStr = root.path("payload").asText();

            if (companyId != null) {
                TenantContext.setCurrentTenant(companyId);
            }

            try {
                if ("StatusNotification".equalsIgnoreCase(eventType)) {
                    log.info("Kafka: Received StatusNotification for charger: {}", chargerId);
                    JsonNode payload = objectMapper.readTree(payloadStr);
                    Integer connectorId = payload.path("connectorId").asInt();
                    String status = payload.path("status").asText();
                    String errorCode = payload.path("errorCode").asText();
                    String vendorErrorCode = payload.path("vendorErrorCode").asText(null);

                    ConnectorStatus cs = connectorStatusRepository.findByChargerIdAndConnectorId(chargerId, connectorId)
                            .orElseGet(() -> {
                                Charger charger = chargerRepository.findById(chargerId).orElse(null);
                                return ConnectorStatus.builder()
                                        .chargerId(chargerId)
                                        .connectorId(connectorId)
                                        .companyId(charger != null ? charger.getCompanyId() : (companyId != null ? companyId : 0L))
                                        .siteId(charger != null ? charger.getSiteId() : 0L)
                                        .build();
                            });

                    try {
                        cs.setStatus(ConnectorOperationalStatus.valueOf(status));
                    } catch (Exception ex) {
                        log.warn("Invalid connector operational status: {}", status);
                        cs.setStatus(ConnectorOperationalStatus.Available);
                    }

                    try {
                        cs.setErrorCode(OcppErrorCode.valueOf(errorCode));
                    } catch (Exception ex) {
                        cs.setErrorCode(OcppErrorCode.NoError);
                    }

                    cs.setVendorErrorCode(vendorErrorCode);
                    cs.setLastStatusUpdate(LocalDateTime.now());
                    connectorStatusRepository.save(cs);

                    recalculateChargerState(chargerId);
                } else if ("Heartbeat".equalsIgnoreCase(eventType)) {
                    log.info("Kafka: Received Heartbeat for charger: {}", chargerId);
                    chargerRepository.findById(chargerId).ifPresent(charger -> {
                        if (charger.getState() == ChargerState.OFFLINE) {
                            charger.setState(ChargerState.AVAILABLE);
                            chargerRepository.save(charger);
                            log.info("Brought charger {} online via Heartbeat", chargerId);
                        }
                    });
                }
            } finally {
                TenantContext.clear();
            }
        } catch (Exception e) {
            log.error("Kafka: Failed to process OCPP uplink event in cms-billing-analytics", e);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    private void recalculateChargerState(String chargerId) {
        Charger charger = chargerRepository.findById(chargerId).orElse(null);
        if (charger == null) return;

        if (charger.getState() == ChargerState.OFFLINE) {
            // Keep disconnected offline
            return;
        }

        List<ConnectorStatus> connectors = connectorStatusRepository.findByChargerId(chargerId);
        if (connectors.isEmpty()) {
            charger.setState(ChargerState.AVAILABLE);
            chargerRepository.save(charger);
            return;
        }

        long total = connectors.size();
        long faulted = connectors.stream().filter(c -> c.getStatus() == ConnectorOperationalStatus.Faulted).count();
        long charging = connectors.stream().filter(c ->
                c.getStatus() == ConnectorOperationalStatus.Charging ||
                c.getStatus() == ConnectorOperationalStatus.SuspendedEV ||
                c.getStatus() == ConnectorOperationalStatus.SuspendedEVSE
        ).count();
        long unavailable = connectors.stream().filter(c -> c.getStatus() == ConnectorOperationalStatus.Unavailable).count();

        ChargerState newState;
        if (faulted == total) {
            newState = ChargerState.FAULTED;
        } else if (faulted > 0) {
            newState = ChargerState.PARTIALLY_FAULTED;
        } else if (charging > 0) {
            newState = ChargerState.CHARGING;
        } else if (unavailable == total) {
            newState = ChargerState.UNAVAILABLE;
        } else {
            newState = ChargerState.AVAILABLE;
        }

        if (charger.getState() != newState) {
            charger.setState(newState);
            chargerRepository.save(charger);
            log.info("Charger state updated from connectors: chargerId={}, state={}", chargerId, newState);
        }
    }
}
