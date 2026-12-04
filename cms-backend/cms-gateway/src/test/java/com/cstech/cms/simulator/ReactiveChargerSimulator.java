package com.cstech.cms.simulator;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.java_websocket.client.WebSocketClient;
import org.java_websocket.handshake.ServerHandshake;

import java.net.URI;
import java.time.Instant;
import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

/**
 * A Reactive Simulator that responds to RemoteStart and RemoteStop commands
 * by initiating actual StartTransaction/StopTransaction flows.
 */
@Slf4j
public class ReactiveChargerSimulator extends WebSocketClient {

    private final ObjectMapper mapper = new ObjectMapper();
    private final Map<String, CompletableFuture<String>> pending = new ConcurrentHashMap<>();
    private final Random random = new Random();
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(2);

    // State management
    private final Map<Integer, Integer> connectorTransactions = new ConcurrentHashMap<>();
    private final Map<Integer, Double> connectorMeters = new ConcurrentHashMap<>();
    private final Map<Integer, Instant> lastMeterTime = new ConcurrentHashMap<>();

    public ReactiveChargerSimulator(String url) throws Exception {
        super(new URI(url), Map.of("Sec-WebSocket-Protocol", "ocpp1.6"));
    }

    @Override
    public void onOpen(ServerHandshake handshake) {
        log.info("[REACTIVE SIM] WS Connected");
    }

    @Override
    public void onMessage(String message) {
        try {
            JsonNode node = mapper.readTree(message);
            int type = node.get(0).asInt();

            if (type == 3) {
                String uid = node.get(1).asText();
                CompletableFuture<String> future = pending.remove(uid);
                if (future != null) future.complete(message);
            } else if (type == 4) {
                String uid = node.get(1).asText();
                String errorCode = node.get(2).asText();
                String errorDescription = node.get(3).asText();
                log.error("[REACTIVE SIM] CALLERROR Received: {} - {}", errorCode, errorDescription);
                CompletableFuture<String> future = pending.remove(uid);
                if (future != null) {
                    future.completeExceptionally(new RuntimeException("OCPP ERROR: " + errorCode + " - " + errorDescription));
                }
            } else if (type == 2) {
                handleRemoteCommand(node);
            }
        } catch (Exception e) {
            log.error("[REACTIVE SIM] Error processing message", e);
        }
    }

    private void handleRemoteCommand(JsonNode node) throws Exception {
        String uid = node.get(1).asText();
        String action = node.get(2).asText();
        JsonNode payload = node.get(3);

        log.info("[REACTIVE SIM] Incoming Remote Command: {}", action);

        // 1. Immediately send CALLRESULT Accepted
        send(mapper.writeValueAsString(new Object[]{3, uid, Map.of("status", "Accepted")}));

        // 2. React to the command
        if ("RemoteStartTransaction".equals(action)) {
            int connectorId = payload.get("connectorId").asInt();
            String idTag = payload.get("idTag").asText();
            
            scheduler.schedule(() -> {
                try {
                    startLocalTransaction(connectorId, idTag);
                } catch (Exception e) {
                    log.error("[REACTIVE SIM] Failed to start local transaction", e);
                }
            }, 1, TimeUnit.SECONDS);

        } else if ("RemoteStopTransaction".equals(action)) {
            int transactionId = payload.get("transactionId").asInt();
            
            scheduler.schedule(() -> {
                try {
                    stopLocalTransaction(transactionId);
                } catch (Exception e) {
                    log.error("[REACTIVE SIM] Failed to stop local transaction", e);
                }
            }, 1, TimeUnit.SECONDS);
        }
    }

    private void startLocalTransaction(int connectorId, String idTag) throws Exception {
        log.info("[REACTIVE SIM] Initiating StartTransaction for connector={}, idTag={}", connectorId, idTag);
        
        double meterStart = connectorMeters.getOrDefault(connectorId, 1000.0);
        
        String res = sendCall("StartTransaction", Map.of(
                "connectorId", connectorId,
                "idTag", idTag,
                "meterStart", (int) meterStart,
                "timestamp", Instant.now().toString()
        ));

        JsonNode responseNode = mapper.readTree(res);
        JsonNode payloadNode = responseNode.get(2);
        if (payloadNode.has("idTagInfo")) {
            String status = payloadNode.get("idTagInfo").get("status").asText();
            if (!"Accepted".equals(status)) {
                throw new RuntimeException("Transaction rejected: " + status);
            }
        }
        int txId = payloadNode.get("transactionId").asInt();
        
        connectorTransactions.put(connectorId, txId);
        connectorMeters.put(connectorId, meterStart);
        lastMeterTime.put(connectorId, Instant.now());

        log.info("[REACTIVE SIM] Transaction started: ID={}", txId);
        
        // Start meter values loop
        startMeterLoop(connectorId);
    }

    private void stopLocalTransaction(int transactionId) throws Exception {
        log.info("[REACTIVE SIM] Initiating StopTransaction for txId={}", transactionId);
        
        Integer connectorId = null;
        for (Map.Entry<Integer, Integer> entry : connectorTransactions.entrySet()) {
            if (entry.getValue() == transactionId) {
                connectorId = entry.getKey();
                break;
            }
        }

        if (connectorId == null) {
            log.warn("[REACTIVE SIM] No active connector found for transactionId={}", transactionId);
            return;
        }

        double meterStop = connectorMeters.getOrDefault(connectorId, 1000.0) + 5.0; // small increment
        
        sendCall("StopTransaction", Map.of(
                "transactionId", transactionId,
                "meterStop", (int) meterStop,
                "timestamp", Instant.now().toString(),
                "reason", "Remote"
        ));

        connectorTransactions.remove(connectorId);
        log.info("[REACTIVE SIM] Transaction stopped: ID={}", transactionId);
    }

    private void startMeterLoop(int connectorId) {
        scheduler.scheduleAtFixedRate(() -> {
            try {
                if (connectorTransactions.containsKey(connectorId)) {
                    sendMeterValues(connectorId);
                }
            } catch (Exception e) {
                log.error("[REACTIVE SIM] Meter value error", e);
            }
        }, 5, 5, TimeUnit.SECONDS);
    }

    private void sendMeterValues(int connectorId) throws Exception {
        Integer txId = connectorTransactions.get(connectorId);
        if (txId == null) return;

        double currentMeter = connectorMeters.getOrDefault(connectorId, 1000.0) + 10.0;
        connectorMeters.put(connectorId, currentMeter);

        Map<String, Object> sample = Map.of(
                "timestamp", Instant.now().toString(),
                "sampledValue", new Object[]{
                        Map.of("value", String.format("%.2f", currentMeter), "measurand", "Energy.Active.Import.Register", "unit", "Wh")
                }
        );

        sendFireAndForget("MeterValues", Map.of(
                "connectorId", connectorId,
                "transactionId", txId,
                "meterValue", new Object[]{sample}
        ));
    }

    private String sendCall(String action, Object payload) throws Exception {
        String uid = UUID.randomUUID().toString();
        String msg = mapper.writeValueAsString(new Object[]{2, uid, action, payload});
        CompletableFuture<String> future = new CompletableFuture<>();
        pending.put(uid, future);
        send(msg);
        return future.get(10, TimeUnit.SECONDS);
    }

    private void sendFireAndForget(String action, Object payload) throws Exception {
        String uid = UUID.randomUUID().toString();
        send(mapper.writeValueAsString(new Object[]{2, uid, action, payload}));
    }

    public void bootNotification() throws Exception {
        String res = sendCall("BootNotification", Map.of(
                "chargePointVendor", "ReactiveSimulator",
                "chargePointModel", "Model-X",
                "chargePointSerialNumber", "SN-999",
                "firmwareVersion", "v1.0"
        ));
        JsonNode node = mapper.readTree(res);
        JsonNode payloadNode = node.get(2);
        if (payloadNode.has("status")) {
            String status = payloadNode.get("status").asText();
            if (!"Accepted".equals(status)) {
                throw new RuntimeException("Boot rejected: " + status);
            }
        }
    }

    public void statusAvailable(int connectorId) throws Exception {
        sendFireAndForget("StatusNotification", Map.of(
                "connectorId", connectorId,
                "errorCode", "NoError",
                "status", "Available",
                "timestamp", Instant.now().toString()
        ));
    }

    @Override
    public void onClose(int code, String reason, boolean remote) {
        log.info("[REACTIVE SIM] Closed: {}", reason);
    }

    @Override
    public void onError(Exception ex) {
        log.error("[REACTIVE SIM] Error", ex);
    }
}
