package com.cstech.cms.ocpp.registry;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketSession;

import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import com.cstech.cms.ocpp.command.PendingCommand;

@Slf4j
@Component
public class ChargerRegistry {

    private final Map<String, WebSocketSession> sessions =
            new ConcurrentHashMap<>();

    // 🔐 Temporary idTag storage per charger/connector
    // chargerId -> (connectorId -> Set<idTag>)
    private final Map<String, Map<Integer, Set<String>>> authorizedIdTags =
            new ConcurrentHashMap<>();

    private final Map<String, PendingCommand> pendingCalls =
            new ConcurrentHashMap<>();

    // 🔌 Active transactions to connector mapping
    private final Map<Integer, Integer> transactionConnectors =
            new ConcurrentHashMap<>();

    public void registerTransaction(Integer transactionId, Integer connectorId) {
        if (transactionId != null && connectorId != null) {
            transactionConnectors.put(transactionId, connectorId);
            log.info("Registered active transactionId={} on connectorId={}", transactionId, connectorId);
        }
    }

    public Integer getAndClearTransactionConnector(Integer transactionId) {
        if (transactionId == null) return null;
        Integer connectorId = transactionConnectors.remove(transactionId);
        log.info("Cleared transactionId={}, resolved connectorId={}", transactionId, connectorId);
        return connectorId;
    }

    // =========================
    // WebSocket handling
    // =========================

    public void register(String chargerId, WebSocketSession session) {
        sessions.put(chargerId, session);
        log.info("Charger ONLINE: {}", chargerId);
    }

    public void unregister(String chargerId) {
        sessions.remove(chargerId);
        authorizedIdTags.remove(chargerId); // 🔥 clear auth on disconnect
        log.info("Charger OFFLINE: {}", chargerId);
    }

    public Optional<WebSocketSession> getSession(String chargerId) {
        return Optional.ofNullable(sessions.get(chargerId));
    }

    // =========================
    // Authorization handling
    // =========================

    /**
     * Store authorization. If connectorId is null, it's a charger-wide authorization.
     */
    public void authorize(String chargerId, Integer connectorId, String idTag) {
        authorizedIdTags
                .computeIfAbsent(chargerId, k -> new ConcurrentHashMap<>())
                .computeIfAbsent(connectorId == null ? -1 : connectorId, k -> ConcurrentHashMap.newKeySet())
                .add(idTag);
    }

    public boolean isAuthorized(String chargerId, Integer connectorId, String idTag) {
        Map<Integer, Set<String>> map = authorizedIdTags.get(chargerId);
        log.info("Checking authorization: chargerId={}, connectorId={}, idTag={}. Current registry for charger: {}", 
                chargerId, connectorId, idTag, map);
        
        if (map == null || idTag == null) {
            log.warn("Authorization FAILED: No registry entry for chargerId={} or idTag is null", chargerId);
            return false;
        }

        // Check for specific connector authorization
        Set<String> connectorTags = map.get(connectorId);
        if (connectorTags != null && connectorTags.contains(idTag)) {
            log.info("Authorization SUCCESS: Found connector-specific authorization for connectorId={}", connectorId);
            return true;
        }

        // Check for charger-wide (-1) authorization
        Set<String> chargerWideTags = map.get(-1);
        boolean chargerWideAuth = chargerWideTags != null && chargerWideTags.contains(idTag);
        if (chargerWideAuth) {
            log.info("Authorization SUCCESS: Found charger-wide authorization (-1)");
        } else {
            log.warn("Authorization FAILED: idTag={} not found in connector-specific ({}) or charger-wide (-1) lists", 
                    idTag, connectorId);
        }
        
        return chargerWideAuth;
    }

    public void clearAuthorization(String chargerId, Integer connectorId, String idTag) {
        Map<Integer, Set<String>> map = authorizedIdTags.get(chargerId);
        if (map == null || idTag == null) return;

        if (connectorId != null) {
            Set<String> connectorTags = map.get(connectorId);
            if (connectorTags != null) connectorTags.remove(idTag);
        }
        
        Set<String> chargerWideTags = map.get(-1);
        if (chargerWideTags != null) chargerWideTags.remove(idTag);

        // Optional: Cleanup empty sets/maps
    }

    // =========================
    // 🔥 Async Remote Call Handling
    // =========================

    // =========================
// 🔥 Async Remote Call Handling
// =========================

    public void registerPendingCall(
            String uid,
            Long commandId,
            CompletableFuture<JsonNode> future
    ) {
        pendingCalls.put(
                uid,
                new PendingCommand(commandId, future)
        );
    }

    public void completePendingCall(
            String uid,
            JsonNode payload
    ) {
        PendingCommand pending = pendingCalls.remove(uid);

        if (pending != null) {
            pending.getFuture().complete(payload);
        } else {
            log.warn(
                    "Received CALLRESULT for unknown uid={}",
                    uid
            );
        }
    }

    public void completePendingCallExceptionally(
            String uid,
            Throwable error
    ) {
        PendingCommand pending = pendingCalls.remove(uid);

        if (pending != null) {
            pending.getFuture().completeExceptionally(error);
        } else {
            log.warn(
                    "Received CALLERROR for unknown uid={}, error={}",
                    uid,
                    error.getMessage()
            );
        }
    }

    public void removePendingCall(String uid) {
        pendingCalls.remove(uid);
    }

    public Long getCommandId(String uid) {

        PendingCommand pending = pendingCalls.get(uid);

        return pending != null
                ? pending.getCommandId()
                : null;
    }

}
