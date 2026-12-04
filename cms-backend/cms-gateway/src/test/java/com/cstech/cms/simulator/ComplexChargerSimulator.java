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
import java.util.concurrent.TimeUnit;

@Slf4j
public class ComplexChargerSimulator extends WebSocketClient {

    private final ObjectMapper mapper = new ObjectMapper();
    private final Map<String, CompletableFuture<String>> pending = new ConcurrentHashMap<>();
    private final Random random = new Random();

    // State per connector
    private final Map<Integer, Double> connectorMeters = new ConcurrentHashMap<>();
    private final Map<Integer, Integer> connectorTransactions = new ConcurrentHashMap<>();
    private final Map<Integer, Instant> lastMeterTime = new ConcurrentHashMap<>();
    private final Map<Integer, Double> connectorSoC = new ConcurrentHashMap<>();

    public ComplexChargerSimulator(String url) throws Exception {
        super(new URI(url), Map.of("Sec-WebSocket-Protocol", "ocpp1.6"));
    }

    @Override
    public void onOpen(ServerHandshake handshake) {
        log.info("[SIMULATOR] WS Connected: {}", uri);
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
                CompletableFuture<String> future = pending.remove(uid);
                if (future != null) {
                    String errorCode = node.get(2).asText();
                    String errorDescription = node.size() > 3 ? node.get(3).asText() : "";
                    future.completeExceptionally(new RuntimeException("OCPP ERROR: " + errorCode + ": " + errorDescription));
                }
            } else if (type == 2) {
                handleRemoteCommand(node);
            }
        } catch (Exception e) {
            log.error("Error on message", e);
        }
    }

    private void handleRemoteCommand(JsonNode node) throws Exception {
        String uid = node.get(1).asText();
        String action = node.get(2).asText();
        log.info("[SIMULATOR] Remote command: {}", action);
        send(mapper.writeValueAsString(new Object[]{3, uid, Map.of("status", "Accepted")}));
    }

    @Override
    public void onClose(int code, String reason, boolean remote) {
        pending.forEach((uid, f) -> f.completeExceptionally(new RuntimeException("Closed: " + reason)));
        pending.clear();
    }

    @Override
    public void onError(Exception ex) {
        log.error("WebSocket error", ex);
    }

    private String sendCall(String action, Object payload) throws Exception {
        String uid = UUID.randomUUID().toString();
        String msg = mapper.writeValueAsString(new Object[]{2, uid, action, payload});
        CompletableFuture<String> future = new CompletableFuture<>();
        pending.put(uid, future);
        send(msg);
        return future.get(20, TimeUnit.SECONDS);
    }

    public void bootNotification() throws Exception {
        String res = sendCall("BootNotification", Map.of(
                "chargePointVendor", "Alfen BV",
                "chargePointModel", "Eve Multi",
                "chargePointSerialNumber", "MULTI-" + UUID.randomUUID().toString().substring(0, 8),
                "firmwareVersion", "v2.0.0"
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

    public void statusNotification(int connectorId, String status) throws Exception {
        String uid = UUID.randomUUID().toString();
        send(mapper.writeValueAsString(new Object[]{2, uid, "StatusNotification", Map.of(
                "connectorId", connectorId,
                "errorCode", "NoError",
                "status", status,
                "timestamp", Instant.now().toString()
        )}));
    }

    public void authorize(String idTag) throws Exception {
        String res = sendCall("Authorize", Map.of("idTag", idTag));
        JsonNode node = mapper.readTree(res);
        JsonNode payloadNode = node.get(2);
        if (payloadNode.has("idTagInfo")) {
            String status = payloadNode.get("idTagInfo").get("status").asText();
            if (!"Accepted".equals(status)) {
                throw new RuntimeException("Authorize rejected: " + status);
            }
        }
    }

    public void startTransaction(int connectorId, String idTag) throws Exception {
        double meterStart = connectorMeters.getOrDefault(connectorId, 1000.0);
        String res = sendCall("StartTransaction", Map.of(
                "connectorId", connectorId,
                "idTag", idTag,
                "meterStart", (int) meterStart,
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
        connectorSoC.put(connectorId, 20.0 + random.nextDouble() * 10.0); // Start between 20-30%
        lastMeterTime.put(connectorId, Instant.now());
    }

    public void meterValues(int connectorId) throws Exception {
        Integer txId = connectorTransactions.get(connectorId);
        if (txId == null) return;

        // Calculate dynamic energy increment based on elapsed time and power
        Instant now = Instant.now();
        Instant last = lastMeterTime.getOrDefault(connectorId, now.minusSeconds(30));
        long secondsElapsed = java.time.Duration.between(last, now).getSeconds();
        if (secondsElapsed <= 0) secondsElapsed = 1;

        // Randomize Power (W): 3.0kW to 22.0kW
        double powerW = 3000 + random.nextDouble() * 19000;
        
        // Calculate Wh increment: (PowerW * seconds) / 3600
        double energyIncrementWh = (powerW * secondsElapsed) / 3600.0;
        
        double currentMeter = connectorMeters.getOrDefault(connectorId, 1000.0) + energyIncrementWh;
        connectorMeters.put(connectorId, currentMeter);
        lastMeterTime.put(connectorId, now);

        // SoC increment: based on energy (roughly 1% per 0.5kWh for a 50kWh battery)
        double currentSoC = connectorSoC.getOrDefault(connectorId, 30.0);
        double socIncrement = (energyIncrementWh / 1000.0) / 0.5; // Simple approximation
        currentSoC = Math.min(100.0, currentSoC + socIncrement);
        connectorSoC.put(connectorId, currentSoC);

        // Randomized Voltage: 220V - 245V, with occasional spike (10% chance)
        double voltageV = (random.nextInt(10) == 0) ? 1200.0 : 220.0 + random.nextDouble() * 25.0;
        // Randomized Current: derived from Power and Voltage, with occasional drop (10% chance)
        double currentA = (random.nextInt(10) == 1) ? 0.0 : powerW / voltageV;

        Map<String, Object> sample = Map.of(
                "timestamp", now.toString(),
                "sampledValue", new Object[]{
                        Map.of(
                                "value", String.format(java.util.Locale.US, "%.2f", currentMeter),
                                "context", "Sample.Periodic",
                                "format", "Raw",
                                "measurand", "Energy.Active.Import.Register",
                                "unit", "Wh"
                        ),
                        Map.of(
                                "value", String.format(java.util.Locale.US, "%.2f", powerW),
                                "context", "Sample.Periodic",
                                "format", "Raw",
                                "measurand", "Power.Active.Import",
                                "unit", "W"
                        ),
                        Map.of(
                                "value", String.format(java.util.Locale.US, "%.1f", voltageV),
                                "context", "Sample.Periodic",
                                "format", "Raw",
                                "measurand", "Voltage",
                                "phase", "L1",
                                "unit", "V"
                        ),
                        Map.of(
                                "value", String.format(java.util.Locale.US, "%.2f", currentA),
                                "context", "Sample.Periodic",
                                "format", "Raw",
                                "measurand", "Current.Import",
                                "phase", "L1",
                                "unit", "A"
                        ),
                        Map.of(
                                "value", String.format(java.util.Locale.US, "%.0f", currentSoC),
                                "context", "Sample.Periodic",
                                "format", "Raw",
                                "measurand", "SoC",
                                "unit", "Percent"
                        )
                }
        );

        Map<String, Object> payload = new ConcurrentHashMap<>();
        payload.put("connectorId", connectorId);
        payload.put("transactionId", txId); // optional but included
        payload.put("meterValue", new Object[]{sample});

        sendCall("MeterValues", payload);
    }

    public void heartbeat() throws Exception {
        sendCall("Heartbeat", Map.of());
    }

    public void stopTransaction(int connectorId, String idTag) throws Exception {
        Integer txId = connectorTransactions.get(connectorId);
        if (txId == null) return;

        double currentMeter = connectorMeters.getOrDefault(connectorId, 1000.0);
        double finalMeter = currentMeter + 1.0; // tiny final increment
        sendCall("StopTransaction", Map.of(
                "transactionId", txId,
                "meterStop", (int) finalMeter,
                "timestamp", Instant.now().toString(),
                "reason", "Local",
                "idTag", idTag
        ));
        connectorTransactions.remove(connectorId);
        lastMeterTime.remove(connectorId);
    }
}
