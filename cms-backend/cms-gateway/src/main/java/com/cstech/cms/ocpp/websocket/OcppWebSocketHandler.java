package com.cstech.cms.ocpp.websocket;

import com.cstech.cms.context.TenantContext;
import com.cstech.cms.ocpp.registry.ChargerRegistry;
import com.cstech.cms.ocpp.router.OcppMessageRouter;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.socket.BinaryMessage;
import org.springframework.web.socket.SubProtocolCapable;

import java.util.List;
import java.util.Map;

@Slf4j
@Component
public class OcppWebSocketHandler extends TextWebSocketHandler implements SubProtocolCapable {

    private static final String DISCONNECT_CLEANUP_DONE = "disconnectCleanupDone";

    private final ChargerRegistry registry;
    private final OcppMessageRouter router;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final com.cstech.cms.repository.ChargerRepository chargerRepository;
    private final com.cstech.cms.service.DashboardRealtimeService dashboardRealtimeService;
    private final ObjectMapper mapper = new ObjectMapper();

    public OcppWebSocketHandler(
            ChargerRegistry registry,
            OcppMessageRouter router,
            KafkaTemplate<String, String> kafkaTemplate,
            com.cstech.cms.repository.ChargerRepository chargerRepository,
            com.cstech.cms.service.DashboardRealtimeService dashboardRealtimeService) {
        this.registry = registry;
        this.router = router;
        this.kafkaTemplate = kafkaTemplate;
        this.chargerRepository = chargerRepository;
        this.dashboardRealtimeService = dashboardRealtimeService;
    }

    @Override
    public List<String> getSubProtocols() {
        return List.of("ocpp1.6", "ocpp1.5");
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        String chargerId = extractChargerId(session);
        log.info("WS CONNECTED → chargerId={}, sessionId={}, protocol={}", 
                chargerId, session.getId(), session.getAcceptedProtocol());
        Long companyId = (Long) session.getAttributes().get("companyId");
        
        Long siteId = null;
        var charger = chargerRepository.findById(chargerId).orElse(null);
        if (charger != null) {
            siteId = charger.getSiteId();
            if (companyId == null) {
                companyId = charger.getCompanyId();
            }
        }
        
        TenantContext.setCurrentTenant(companyId);
        try {
            registry.register(chargerId, session);
            
            // Publish ChargerConnectedEvent to Kafka
            publishConnectionEvent(chargerId, companyId, "CONNECTED", "Normal");
            
            // Broadcast live to dashboard WebSocket
            dashboardRealtimeService.publishChargerConnectionChanged(companyId, siteId, chargerId, "CONNECTED");
        } finally {
            TenantContext.clear();
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        String chargerId = safeExtractChargerId(session);
        log.info("WS TEXT RECEIVED → chargerId={}, sessionId={}, payload={}", 
                chargerId, session.getId(), message.getPayload());
        
        Long companyId = (Long) session.getAttributes().get("companyId");
        TenantContext.setCurrentTenant(companyId);
        try {
            router.route(session, message.getPayload());
        } catch (Throwable t) {
            log.error("CRITICAL ERROR IN handleTextMessage → chargerId={}, error={}",
                    chargerId, t.getMessage(), t);
        } finally {
            TenantContext.clear();
        }
    }

    @Override
    protected void handleBinaryMessage(WebSocketSession session, BinaryMessage message) {
        log.warn("WS BINARY RECEIVED (UNSUPPORTED) → chargerId={}, size={}", 
                safeExtractChargerId(session), message.getPayloadLength());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        cleanupDisconnectedChargerSafely(session, "WebSocketDisconnect");
    }

    private void cleanupDisconnectedChargerSafely(WebSocketSession session, String stopReason) {
        try {
            cleanupDisconnectedCharger(session, stopReason);
        } catch (Exception e) {
            log.error("Disconnect cleanup failed - chargerId={}, error={}",
                    safeExtractChargerId(session),
                    e.getMessage());
        }
    }

    private void cleanupDisconnectedCharger(WebSocketSession session, String stopReason) {
        String chargerId = extractChargerId(session);
        Long companyId = (Long) session.getAttributes().get("companyId");

        if (Boolean.TRUE.equals(session.getAttributes().put(DISCONNECT_CLEANUP_DONE, Boolean.TRUE))) {
            log.debug("Disconnect cleanup already completed for chargerId={}", chargerId);
            return;
        }

        Long siteId = null;
        var charger = chargerRepository.findById(chargerId).orElse(null);
        if (charger != null) {
            siteId = charger.getSiteId();
            if (companyId == null) {
                companyId = charger.getCompanyId();
            }
        }

        TenantContext.setCurrentTenant(companyId);

        try {
            log.info("WS DISCONNECTED → chargerId={}", chargerId);
            registry.unregister(chargerId);

            // Publish ChargerDisconnectedEvent to Kafka
            publishConnectionEvent(chargerId, companyId, "DISCONNECTED", stopReason);
            
            // Broadcast live to dashboard WebSocket
            dashboardRealtimeService.publishChargerConnectionChanged(companyId, siteId, chargerId, "DISCONNECTED");
        } finally {
            TenantContext.clear();
        }
    }

    private void publishConnectionEvent(String chargerId, Long companyId, String eventType, String reason) {
        try {
            Map<String, Object> event = Map.of(
                "chargerId", chargerId,
                "companyId", companyId != null ? companyId : 0L,
                "eventType", eventType,
                "reason", reason,
                "timestamp", java.time.Instant.now().toString()
            );
            String payload = mapper.writeValueAsString(event);
            kafkaTemplate.send("charger-connection-events", chargerId, payload);
            log.info("Published connection event to Kafka: {}", payload);
        } catch (Exception e) {
            log.error("Failed to publish connection event for chargerId: {}", chargerId, e);
        }
    }

    private String extractChargerId(WebSocketSession session) {
        if (session == null || session.getUri() == null) {
            throw new RuntimeException("Invalid WebSocket session");
        }
        String path = session.getUri().getPath();
        if (path == null || !path.contains("/")) {
            throw new RuntimeException("Invalid charger path");
        }
        return path.substring(path.lastIndexOf("/") + 1);
    }

    private String safeExtractChargerId(WebSocketSession session) {
        try {
            return extractChargerId(session);
        } catch (Exception e) {
            return "unknown";
        }
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) {
        log.error("WS TRANSPORT ERROR → chargerId={}, error={}",
                safeExtractChargerId(session),
                exception.getMessage());
        try {
            cleanupDisconnectedChargerSafely(session, "WebSocketTransportError");
        } catch (Exception e) {
            log.warn("WS transport error cleanup skipped - chargerId={}, error={}",
                    safeExtractChargerId(session),
                    e.getMessage());
        }
    }
}
