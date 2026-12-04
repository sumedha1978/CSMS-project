package com.cstech.cms.dashboardWebsocket;

import com.cstech.cms.dto.dashboard.DashboardRealtimeEvent;
import com.cstech.cms.dto.dashboard.DashboardSubscriptionRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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
public class DashboardWebSocketHandler extends TextWebSocketHandler {

    private static final Logger log =
            LoggerFactory.getLogger(DashboardWebSocketHandler.class);

    private static final String ATTR_TOPICS = "subscribed_topics";
    private static final String TOPIC_DASHBOARD = "DASHBOARD";
    private static final String TOPIC_SITE_PREFIX = "SITE:";
    private static final String TOPIC_TX_PREFIX = "TRANSACTION:";
    private static final String TOPIC_CHARGER_PREFIX = "CHARGER:";

    private final Map<Long, Set<WebSocketSession>> companySessions =
            new ConcurrentHashMap<>();

    private final Set<WebSocketSession> superAdminSessions =
            ConcurrentHashMap.newKeySet();

    private final ObjectMapper objectMapper;

    public DashboardWebSocketHandler(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        Long companyId = getCompanyId(session);
        String role = getRole(session);

        // Initialize empty topics set
        session.getAttributes().put(ATTR_TOPICS, Collections.synchronizedSet(new HashSet<>()));

        if ("SUPER_ADMIN".equals(role) && companyId == null) {
            superAdminSessions.add(session);
            log.info("Dashboard connected: {} role={}", session.getId(), role);
            return;
        }

        if (companyId == null) {
            log.warn("Closing dashboard session without tenant: {}", session.getId());
            closeQuietly(session, CloseStatus.POLICY_VIOLATION);
            return;
        }

        companySessions
                .computeIfAbsent(companyId, ignored -> ConcurrentHashMap.newKeySet())
                .add(session);
        
        // Auto-subscribe to dashboard for regular company users
        getSubscribedTopics(session).add(TOPIC_DASHBOARD);
        
        log.info("Dashboard connected: {} companyId={}", session.getId(), companyId);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        try {
            DashboardSubscriptionRequest request = objectMapper.readValue(message.getPayload(), DashboardSubscriptionRequest.class);
            if (request.getAction() == null || request.getTopics() == null) {
                return;
            }

            Long companyId = getCompanyId(session);
            Set<String> sessionTopics = getSubscribedTopics(session);

            for (String topic : request.getTopics()) {
                if (request.getAction() == DashboardSubscriptionRequest.Action.SUBSCRIBE) {
                    if (isValidTopic(topic, companyId)) {
                        sessionTopics.add(topic);
                        log.debug("Session {} subscribed to {}", session.getId(), topic);
                    }
                } else {
                    sessionTopics.remove(topic);
                    log.debug("Session {} unsubscribed from {}", session.getId(), topic);
                }
            }
        } catch (Exception e) {
            log.error("Failed to handle dashboard websocket message", e);
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session,
                                      CloseStatus status) {
        removeSession(session);
        log.info("Dashboard disconnected: {}", session.getId());
    }

    public void sendToCompanyAndSuperAdmins(Long companyId, Object event) {
        if (companyId == null) {
            log.warn("Skipping dashboard event without companyId: {}", event);
            return;
        }

        // 1. Send to Super Admins (they see everything)
        sendToSessions(superAdminSessions, event, null);

        // 2. Send to Company Sessions who are subscribed to the relevant topic
        Set<WebSocketSession> sessions = companySessions.get(companyId);
        if (sessions != null && !sessions.isEmpty()) {
            Set<String> relevantTopics = resolveTopics(event);
            sendToSessions(sessions, event, relevantTopics);
        }
    }

    private void sendToSessions(Set<WebSocketSession> sessions, Object event, Set<String> relevantTopics) {
        if (sessions == null || sessions.isEmpty()) {
            return;
        }
        try {
            String json = objectMapper.writeValueAsString(event);

            Iterator<WebSocketSession> iterator = sessions.iterator();

            while (iterator.hasNext()) {
                WebSocketSession session = iterator.next();

                if (session == null || !session.isOpen()) {
                    iterator.remove();
                    continue;
                }

                // If relevantTopics is provided, only send if session is subscribed to at least one
                if (relevantTopics != null) {
                    Set<String> sessionTopics = getSubscribedTopics(session);
                    if (Collections.disjoint(sessionTopics, relevantTopics)) {
                        continue;
                    }
                }

                try {
                    synchronized (session) {
                        session.sendMessage(new TextMessage(json));
                    }
                } catch (IOException e) {
                    log.warn("Removing broken dashboard session {}",
                            session.getId());
                    iterator.remove();
                }
            }

        } catch (Exception e) {
            log.error("Dashboard broadcast failed", e);
        }
    }

    private Set<String> resolveTopics(Object event) {
        Set<String> topics = new HashSet<>();
        topics.add(TOPIC_DASHBOARD); // Default topic for all events

        if (event instanceof DashboardRealtimeEvent e) {
            if (e.getSiteId() != null) topics.add(TOPIC_SITE_PREFIX + e.getSiteId());
            if (e.getTransactionId() != null) topics.add(TOPIC_TX_PREFIX + e.getTransactionId());
            if (e.getChargerId() != null) topics.add(TOPIC_CHARGER_PREFIX + e.getChargerId());
        }

        return topics;
    }

    private boolean isValidTopic(String topic, Long companyId) {
        return true;
    }

    @SuppressWarnings("unchecked")
    private Set<String> getSubscribedTopics(WebSocketSession session) {
        return (Set<String>) session.getAttributes().get(ATTR_TOPICS);
    }

    private Long getCompanyId(WebSocketSession session) {
        Object value = session.getAttributes().get(DashboardAuthInterceptor.ATTR_COMPANY_ID);
        return value instanceof Long cid ? cid : null;
    }

    private String getRole(WebSocketSession session) {
        Object value = session.getAttributes().get(DashboardAuthInterceptor.ATTR_ROLE);
        return value instanceof String role ? role : null;
    }

    private void removeSession(WebSocketSession session) {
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

        superAdminSessions.remove(session);
    }

    private void closeQuietly(WebSocketSession session, CloseStatus status) {
        try {
            session.close(status);
        } catch (IOException ex) {
            log.debug("Failed to close dashboard session {}", session.getId(), ex);
        }
    }
}
