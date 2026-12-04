package com.cstech.cms.simulator;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.java_websocket.client.WebSocketClient;
import org.java_websocket.handshake.ServerHandshake;

import java.net.URI;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

@Slf4j
public class ValidationSimulator extends WebSocketClient {

    private final ObjectMapper mapper = new ObjectMapper();
    private final Map<String, CompletableFuture<String>> pending = new ConcurrentHashMap<>();
    private final Map<Integer, Integer> connectorMeters = new ConcurrentHashMap<>();
    private final Map<Integer, Integer> connectorTransactions = new ConcurrentHashMap<>();
    private final String chargerId;
    private final ScheduledExecutorService heartbeatScheduler =
            Executors.newSingleThreadScheduledExecutor();

    private ScheduledFuture<?> heartbeatTask;

    public ValidationSimulator(String url, String chargerId)
            throws Exception {

        super(new URI(url), Map.of("Sec-WebSocket-Protocol", "ocpp1.6"));

        this.chargerId = chargerId;
    }

    @Override
    public void onOpen(ServerHandshake handshake) {
        log.info("[VALIDATION] Connected: {}", chargerId);
    }

    @Override
    public void onMessage(String message) {
        try {
            JsonNode node = mapper.readTree(message);
            int type = node.get(0).asInt();
            String uid = node.get(1).asText();

            if (type == 3) {
                CompletableFuture<String> future = pending.remove(uid);
                if (future != null) future.complete(message);
            } else if (type == 4) {
                String errorCode = node.get(2).asText();
                String errorDescription = node.get(3).asText();
                log.error("[VALIDATION] Received CALLERROR: {} - {}", errorCode, errorDescription);
                CompletableFuture<String> future = pending.remove(uid);
                if (future != null) future.completeExceptionally(new RuntimeException("OCPP ERROR: " + errorCode + ": " + errorDescription));
            } else if (type == 2) {
                String action = node.get(2).asText();

                log.info("[CMS -> SIMULATOR] CALL: {}", action);

                send(mapper.writeValueAsString(
                        new Object[]{
                                3,
                                uid,
                                Map.of("status", "Accepted")
                        }
                ));
            }
        } catch (Exception e) {
            log.error("Error on message", e);
        }
    }

    @Override
    public void onClose(int code, String reason, boolean remote) {
        stopHeartbeatLoop();
        heartbeatScheduler.shutdownNow();
        log.info("[VALIDATION] Disconnected: {}", reason);
        pending.forEach((uid, f) -> f.completeExceptionally(new RuntimeException("Closed: " + reason)));
        pending.clear();
    }

    @Override
    public void onError(Exception ex) {
        log.error("[VALIDATION] Error: {}", ex.getMessage(), ex);
        stopHeartbeatLoop();
    }

    public String sendCall(String action, Object payload) throws Exception {
        String uid = UUID.randomUUID().toString();
        String msg = mapper.writeValueAsString(new Object[]{2, uid, action, payload});
        CompletableFuture<String> future = new CompletableFuture<>();
        pending.put(uid, future);
        send(msg);
        try {

            return future.get(10, TimeUnit.SECONDS);

        } catch (TimeoutException e) {

            throw new RuntimeException(
                    "Timeout waiting for CALLRESULT for action: "
                            + action
            );
        }
    }

    public void bootNotification() throws Exception {
        String res = sendCall("BootNotification", Map.of(
                "chargePointVendor", "Validation-Vendor",
                "chargePointModel", "Sim-Model-V1",
                "chargePointSerialNumber", "SN-" + chargerId,
                "firmwareVersion", "v1.0.0"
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

    public void statusNotification(int connectorId, String status, String errorCode) throws Exception {
        sendCall("StatusNotification", Map.of(
                "connectorId", connectorId,
                "errorCode", errorCode,
                "status", status,
                "timestamp", Instant.now().toString()
        ));
    }

    public void heartbeat() throws Exception {
        sendCall("Heartbeat", Map.of());
    }

    public void authorize(String idTag) throws Exception {
        String res = sendCall("Authorize", Map.of(
                "idTag", idTag
        ));
        JsonNode node = mapper.readTree(res);
        JsonNode payloadNode = node.get(2);
        if (payloadNode.has("idTagInfo")) {
            String status = payloadNode.get("idTagInfo").get("status").asText();
            if (!"Accepted".equals(status)) {
                throw new RuntimeException("Authorize rejected: " + status);
            }
        }
    }


    public int startTransaction(int connectorId, String idTag, int meterStart) throws Exception {
        String res = sendCall("StartTransaction", Map.of(
                "connectorId", connectorId,
                "idTag", idTag,
                "meterStart", meterStart,
                "timestamp", Instant.now().toString()
        ));
        JsonNode node = mapper.readTree(res);
        JsonNode payloadNode = node.get(2);
        if (payloadNode.has("idTagInfo")) {
            String status = payloadNode.get("idTagInfo").get("status").asText();
            if (!"Accepted".equals(status)) {
                throw new RuntimeException("Transaction rejected: " + status);
            }
        }
        int txId = payloadNode.get("transactionId").asInt();
        connectorTransactions.put(connectorId, txId);
        connectorMeters.put(connectorId, meterStart);
        return txId;
    }

    public void stopTransaction(int txId, int meterStop, String idTag) throws Exception {
        sendCall("StopTransaction", Map.of(
                "transactionId", txId,
                "meterStop", meterStop,
                "timestamp", Instant.now().toString(),
                "reason", "Local",
                "idTag", idTag
        ));
        // Remove from tracking if it was tracked
        connectorTransactions.entrySet().removeIf(entry -> entry.getValue() == txId);
    }

    public void sendMeterValue(int connectorId, Integer txId, int energy, String timestamp, Double voltage, Double current) throws Exception {
        if (txId != null) {
            Integer activeTxId = connectorTransactions.get(connectorId);
            if (activeTxId == null) {
                throw new IllegalArgumentException("No active transaction on connector " + connectorId);
            }
            if (!activeTxId.equals(txId)) {
                throw new IllegalArgumentException("Transaction ID " + txId + " does not belong to connector " + connectorId);
            }
        }

        Map<String, Object> energySample = Map.of(
                "value", String.valueOf(energy),
                "context", "Sample.Periodic",
                "measurand", "Energy.Active.Import.Register",
                "unit", "Wh"
        );

        Map<String, Object> voltageSample = Map.of(
                "value", String.valueOf(voltage != null ? voltage : 230.0),
                "context", "Sample.Periodic",
                "measurand", "Voltage",
                "unit", "V"
        );

        Map<String, Object> currentSample = Map.of(
                "value", String.valueOf(current != null ? current : 10.0),
                "context", "Sample.Periodic",
                "measurand", "Current.Import",
                "unit", "A"
        );

        Map<String, Object> meterSample = Map.of(
                "timestamp", timestamp != null ? timestamp : Instant.now().toString(),
                "sampledValue", new Object[]{energySample, voltageSample, currentSample}
        );

        Map<String, Object> payload = new java.util.HashMap<>();
        payload.put("connectorId", connectorId);
        if (txId != null) payload.put("transactionId", txId);
        payload.put("meterValue", new Object[]{meterSample});

        sendCall("MeterValues", payload);
    }

    public void startHeartbeatLoop(int intervalSeconds) {

        stopHeartbeatLoop();

        heartbeatTask =
                heartbeatScheduler.scheduleAtFixedRate(() -> {

                            try {

                                if (isOpen()) {

                                    log.info("[HEARTBEAT] Sending heartbeat for {}", chargerId);

                                    heartbeat();
                                }

                            } catch (Exception e) {

                                log.error("[HEARTBEAT] Failed: {}", e.getMessage(), e);
                            }

                        },
                        0,
                        intervalSeconds,
                        TimeUnit.SECONDS);
    }

    public void stopHeartbeatLoop() {

        if (heartbeatTask != null) {

            heartbeatTask.cancel(true);
        }
    }

    public void closeSimulator() {

        try {

            stopHeartbeatLoop();

            heartbeatScheduler.shutdownNow();

            close();

        } catch (Exception e) {

            log.error("Error closing simulator", e);
        }
    }
}
