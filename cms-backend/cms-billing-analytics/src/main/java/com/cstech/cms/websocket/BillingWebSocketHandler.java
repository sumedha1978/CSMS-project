package com.cstech.cms.websocket;

import com.cstech.cms.dto.billing.BillingRealtimeEvent;
import com.cstech.cms.dto.billing.BillingSubscriptionRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Collections;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
@Slf4j
public class BillingWebSocketHandler extends TextWebSocketHandler {

    private static final String ATTR_SECTIONS = "subscribed_sections";
    private static final String ATTR_SITE_ID = "subscribed_site_id";

    private final Set<WebSocketSession> allSessions = ConcurrentHashMap.newKeySet();
    private final Map<Long, Set<WebSocketSession>> companySessions = new ConcurrentHashMap<>();
    private final Set<WebSocketSession> superAdminSessions = ConcurrentHashMap.newKeySet();

    private final ObjectMapper objectMapper;
    private final BillingRealtimePublisher billingRealtimePublisher;

    public BillingWebSocketHandler(ObjectMapper objectMapper, @Lazy BillingRealtimePublisher billingRealtimePublisher) {
        this.objectMapper = objectMapper;
        this.billingRealtimePublisher = billingRealtimePublisher;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        allSessions.add(session);
        Long companyId = getCompanyId(session);
        String role = getRole(session);

        Set<String> defaultSections = Collections.synchronizedSet(new HashSet<>(
                Set.of("REVENUE_SUMMARY", "SITE_REVENUE_SHARE", "HIERARCHY_TREE", "HIERARCHY_DETAILS")
        ));
        session.getAttributes().put(ATTR_SECTIONS, defaultSections);

        if ("SUPER_ADMIN".equals(role) || companyId == null) {
            superAdminSessions.add(session);
        } else {
            companySessions.computeIfAbsent(companyId, k -> ConcurrentHashMap.newKeySet()).add(session);
        }

        log.info("Billing WebSocket session connected: sessionId={} companyId={} role={}", session.getId(), companyId, role);

        pushInitialSnapshot(session, companyId, null);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        try {
            String payload = message.getPayload();
            log.debug("Received WebSocket message on billing WebSocket: {}", payload);

            BillingSubscriptionRequest request = objectMapper.readValue(payload, BillingSubscriptionRequest.class);
            if (request.getAction() == null) {
                return;
            }

            Set<String> sessionSections = getSubscribedSections(session);
            Long companyId = getCompanyId(session);

            if (request.getSiteId() != null) {
                session.getAttributes().put(ATTR_SITE_ID, request.getSiteId());
            }

            if (request.getSections() != null && !request.getSections().isEmpty()) {
                if (request.getAction() == BillingSubscriptionRequest.Action.SUBSCRIBE) {
                    sessionSections.addAll(request.getSections());
                } else if (request.getAction() == BillingSubscriptionRequest.Action.UNSUBSCRIBE) {
                    sessionSections.removeAll(request.getSections());
                }
            }

            pushInitialSnapshot(session, companyId, request.getSiteId());
        } catch (Exception e) {
            log.error("Error processing text message in BillingWebSocketHandler", e);
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        allSessions.remove(session);
        superAdminSessions.remove(session);

        Long companyId = getCompanyId(session);
        if (companyId != null) {
            Set<WebSocketSession> sessions = companySessions.get(companyId);
            if (sessions != null) {
                sessions.remove(session);
                if (sessions.isEmpty()) {
                    companySessions.remove(companyId);
                }
            }
        }
        log.info("Billing WebSocket session closed: sessionId={}", session.getId());
    }

    public void broadcastEvent(Long companyId, BillingRealtimeEvent event) {
        if (event == null) return;

        try {
            String json = objectMapper.writeValueAsString(event);
            TextMessage textMessage = new TextMessage(json);

            sendToSessions(superAdminSessions, textMessage, event.getSection());

            if (companyId != null) {
                Set<WebSocketSession> targetSessions = companySessions.get(companyId);
                if (targetSessions != null && !targetSessions.isEmpty()) {
                    sendToSessions(targetSessions, textMessage, event.getSection());
                }
            } else {
                for (Set<WebSocketSession> set : companySessions.values()) {
                    sendToSessions(set, textMessage, event.getSection());
                }
            }
        } catch (Exception e) {
            log.error("Failed to broadcast billing realtime event: section={}", event.getSection(), e);
        }
    }

    public void sendToSingleSession(WebSocketSession session, BillingRealtimeEvent event) {
        if (session == null || !session.isOpen() || event == null) return;
        try {
            String json = objectMapper.writeValueAsString(event);
            synchronized (session) {
                session.sendMessage(new TextMessage(json));
            }
        } catch (IOException e) {
            log.warn("Failed to send realtime event to session {}", session.getId(), e);
        }
    }

    private void sendToSessions(Set<WebSocketSession> sessions, TextMessage message, String section) {
        if (sessions == null || sessions.isEmpty()) return;

        Iterator<WebSocketSession> iterator = sessions.iterator();
        while (iterator.hasNext()) {
            WebSocketSession session = iterator.next();
            if (session == null || !session.isOpen()) {
                iterator.remove();
                continue;
            }

            Set<String> sessionSections = getSubscribedSections(session);
            if (section != null && !sessionSections.contains(section)) {
                continue;
            }

            try {
                synchronized (session) {
                    session.sendMessage(message);
                }
            } catch (IOException e) {
                log.warn("Removing closed or broken session: {}", session.getId());
                iterator.remove();
            }
        }
    }

    private void pushInitialSnapshot(WebSocketSession session, Long companyId, Long siteId) {
        try {
            billingRealtimePublisher.publishInitialSnapshotForSession(session, companyId, siteId);
        } catch (Exception e) {
            log.error("Failed to push initial snapshot to session {}", session.getId(), e);
        }
    }

    @SuppressWarnings("unchecked")
    public Set<String> getSubscribedSections(WebSocketSession session) {
        Set<String> sections = (Set<String>) session.getAttributes().get(ATTR_SECTIONS);
        if (sections == null) {
            sections = Collections.synchronizedSet(new HashSet<>());
            session.getAttributes().put(ATTR_SECTIONS, sections);
        }
        return sections;
    }

    private Long getCompanyId(WebSocketSession session) {
        Object val = session.getAttributes().get(BillingAuthInterceptor.ATTR_COMPANY_ID);
        return val instanceof Long cid ? cid : null;
    }

    private String getRole(WebSocketSession session) {
        Object val = session.getAttributes().get(BillingAuthInterceptor.ATTR_ROLE);
        return val instanceof String role ? role : null;
    }

    public int getActiveConnectionCount() {
        return allSessions.size();
    }
}
