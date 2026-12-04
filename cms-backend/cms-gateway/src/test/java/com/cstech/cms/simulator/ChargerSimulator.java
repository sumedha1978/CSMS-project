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
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;

@Slf4j
public class ChargerSimulator extends WebSocketClient {

    private final ObjectMapper mapper = new ObjectMapper();
    private final Map<String, CompletableFuture<String>> pending = new ConcurrentHashMap<>();

    private final Random random = new Random();

    private int connectorId = 1;
    private double meter = 1000.0;
    private double soc = 20.0;
    private int transactionId = -1;
    private Instant lastMeterTime;

    private final ScheduledExecutorService heartbeatScheduler =
            Executors.newSingleThreadScheduledExecutor();

    private ScheduledFuture<?> heartbeatTask;

    public ChargerSimulator(String url) throws Exception {
        super(new URI(url), Map.of("Sec-WebSocket-Protocol", "ocpp1.6"));
    }

    @Override
    public void onOpen(ServerHandshake handshake) {
        log.info("Connected to CMS");
    }

    @Override
    public void onMessage(String message) {

        try {

            JsonNode node = mapper.readTree(message);
            int type = node.get(0).asInt();

            if (type == 3) {
                String uid = node.get(1).asText();
                CompletableFuture<String> future = pending.remove(uid);
                if (future != null) {
                    future.complete(message);
                }
            }

            if (type == 4) {
                String uid = node.get(1).asText();
                String errorCode = node.get(2).asText();
                String errorDescription = node.get(3).asText();
                CompletableFuture<String> future = pending.remove(uid);
                if (future != null) {
                    future.completeExceptionally(new RuntimeException("OCPP CALLERROR: " + errorCode + " - " + errorDescription));
                }
            }

            if (type == 2) {
                handleRemoteCommand(node);
            }

        } catch (Exception e) {
            log.error("Error on message", e);
        }
    }

    private void handleRemoteCommand(JsonNode node) throws Exception {


        String uid = node.get(1).asText();
        String action = node.get(2).asText();

        log.info("Remote command received: {}", action);

        String response = mapper.writeValueAsString(new Object[]{
                3,
                uid,
                Map.of("status", "Accepted")
        });

        send(response);
    }

    @Override
    public void onClose(int code, String reason, boolean remote) {
        log.info("Disconnected: {}", reason);
        pending.forEach((uid, future) ->
                future.completeExceptionally(new RuntimeException("Disconnected: " + reason)));
        pending.clear();
    }

    @Override
    public void onError(Exception ex) {
        log.error("WebSocket error", ex);
        pending.forEach((uid, future) ->
                future.completeExceptionally(ex));
        pending.clear();
    }

    private String sendCall(String action, Object payload) throws Exception {

        String uid = UUID.randomUUID().toString();

        String msg = mapper.writeValueAsString(new Object[]{
                2,
                uid,
                action,
                payload
        });

        CompletableFuture<String> future = new CompletableFuture<>();
        pending.put(uid, future);

        log.info("[OCPP SEND] {} -> {}", action, payload);

        send(msg);

        String response =
                future.get(10, TimeUnit.SECONDS);

        log.info("[OCPP RECV] {}", response);

        return response;
    }

    public void bootNotification() throws Exception {

        Map<String, Object> payload = Map.of(
                "chargePointVendor", "Alfen BV",
                "chargePointModel", "Eve Single Pro-line",
                "chargePointSerialNumber", "ALF-00123",
                "firmwareVersion", "v1.5.0",
                "iccid", "8901234567890123456F"
        );

        String res = sendCall("BootNotification", payload);

        log.info("BootNotification response: {}", res);
        JsonNode node = mapper.readTree(res);
        JsonNode payloadNode = node.get(2);
        if (payloadNode.has("status")) {
            String status = payloadNode.get("status").asText();
            if (!"Accepted".equals(status)) {
                throw new RuntimeException("Boot rejected: " + status);
            }
        }
    }

    public void statusAvailable() throws Exception {

        Map<String, Object> payload = Map.of(
                "connectorId", connectorId,
                "errorCode", "NoError",
                "status", "Available",
                "timestamp", Instant.now().toString(),
                "info", "Simulator status",
                "vendorId", "SimulatorVendor",
                "vendorErrorCode", "0x00",
                "type","CCS1"
        );

        sendFireAndForget("StatusNotification", payload);
    }

    private void sendFireAndForget(String action, Object payload) throws Exception {

        String uid = UUID.randomUUID().toString();

        String msg = mapper.writeValueAsString(new Object[]{
                2,
                uid,
                action,
                payload
        });

        send(msg);

        log.info("{} sent.", action);
    }

    public void heartbeat() throws Exception {

        String res = sendCall("Heartbeat", Map.of());

        log.info("Heartbeat response: {}", res);
    }

    public String authorize(String idTag) throws Exception {

        Map<String, Object> payload = Map.of(
                "idTag", idTag
        );

        String res = sendCall("Authorize", payload);

        log.info("Authorize response: {}", res);
        JsonNode node = mapper.readTree(res);
        JsonNode payloadNode = node.get(2);
        if (payloadNode.has("idTagInfo")) {
            String status = payloadNode.get("idTagInfo").get("status").asText();
            if (!"Accepted".equals(status)) {
                throw new RuntimeException("Authorize rejected: " + status);
            }
        }
        return idTag;
    }

    public void startTransaction(String idTag) throws Exception {

        Map<String, Object> payload = Map.of(
                "connectorId", connectorId,
                "idTag", idTag,
                "meterStart", (int) meter,
                "timestamp", Instant.now().toString()
        );

        String res = sendCall("StartTransaction", payload);

        log.info("StartTransaction response: {}", res);

        JsonNode node = mapper.readTree(res);
        JsonNode payloadNode = node.get(2);
        if (payloadNode.has("idTagInfo")) {
            String status = payloadNode.get("idTagInfo").get("status").asText();
            if (!"Accepted".equals(status)) {
                throw new RuntimeException("Transaction rejected: " + status);
            }
        }

        transactionId = payloadNode.get("transactionId").asInt();
        lastMeterTime = Instant.now();
        soc = 20.0 + random.nextDouble() * 10.0;

        log.info("TransactionId: {}", transactionId);
    }

    public void meterValues() throws Exception {

        // Calculate dynamic energy increment based on elapsed time and power
        Instant now = Instant.now();
        if (lastMeterTime == null) lastMeterTime = now.minusSeconds(30);
        long secondsElapsed = java.time.Duration.between(lastMeterTime, now).getSeconds();
        if (secondsElapsed <= 0) secondsElapsed = 1;

        // Randomize Power (W): 3.0kW to 22.0kW
        double powerW = 3000 + random.nextDouble() * 19000;
        
        // Calculate Wh increment: (PowerW * seconds) / 3600
        double energyIncrementWh = (powerW * secondsElapsed) / 3600.0;

        meter += energyIncrementWh;
        lastMeterTime = now;

        // SoC increment: based on energy (roughly 1% per 0.5kWh for a 50kWh battery)
        double socIncrement = (energyIncrementWh / 1000.0) / 0.5;
        soc = Math.min(100.0, soc + socIncrement);

        // Randomized Voltage: 220V - 245V
        double voltageV = 220 + random.nextDouble() * 25;
        // Randomized Current: derived from Power and Voltage
        double currentA = powerW / voltageV;

        Map<String, Object> energy = Map.of(
                "value", String.format("%.2f", meter),
                "context", "Sample.Periodic",
                "format", "Raw",
                "measurand", "Energy.Active.Import.Register",
                "unit", "Wh"
        );

        Map<String, Object> power = Map.of(
                "value", String.format("%.2f", powerW),
                "context", "Sample.Periodic",
                "format", "Raw",
                "measurand", "Power.Active.Import",
                "unit", "W"
        );

        Map<String, Object> voltage = Map.of(
                "value", String.format("%.1f", voltageV),
                "context", "Sample.Periodic",
                "format", "Raw",
                "measurand", "Voltage",
                "phase", "L1",
                "unit", "V"
        );

        Map<String, Object> current = Map.of(
                "value", String.format("%.2f", currentA),
                "context", "Sample.Periodic",
                "format", "Raw",
                "measurand", "Current.Import",
                "phase", "L1",
                "unit", "A"
        );

        Map<String, Object> socSample = Map.of(
                "value", String.format("%.0f", soc),
                "context", "Sample.Periodic",
                "format", "Raw",
                "measurand", "SoC",
                "unit", "Percent"
        );

        Map<String, Object> meterSample = Map.of(
                "timestamp", now.toString(),
                "sampledValue", new Object[]{energy, power, voltage, current, socSample}
        );

        Map<String, Object> payload = Map.of(
                "connectorId", connectorId,
                "transactionId", transactionId,
                "meterValue", new Object[]{meterSample}
        );

        sendCall("MeterValues", payload);

        log.info("MeterValues sent: {} Wh, {} W, {}% SoC", meter, powerW, soc);
    }

    public void stopTransaction(String idTag) throws Exception {

        meter += 1.0;

        Map<String, Object> energy = Map.of(
                "value", String.format("%.2f", meter),
                "context", "Transaction.End",
                "format", "Raw",
                "measurand", "Energy.Active.Import.Register",
                "unit", "Wh"
        );

        Map<String, Object> power = Map.of(
                "value", "0.00",
                "context", "Transaction.End",
                "format", "Raw",
                "measurand", "Power.Active.Import",
                "unit", "W"
        );

        Map<String, Object> sample = Map.of(
                "timestamp", Instant.now().toString(),
                "sampledValue", new Object[]{energy, power}
        );

        Map<String, Object> payload = Map.of(
                "transactionId", transactionId,
                "meterStop", (int) meter,
                "timestamp", Instant.now().toString(),
                "reason", "EVDisconnected",
                "idTag", idTag,
                "transactionData", new Object[]{sample}
        );

        String res = sendCall("StopTransaction", payload);

        log.info("StopTransaction response: {}", res);
        lastMeterTime = null;
    }

    public void startHeartbeatLoop(int intervalSeconds) {

        stopHeartbeatLoop();

        heartbeatTask = heartbeatScheduler.scheduleAtFixedRate(() -> {

            try {

                if (isOpen()) {

                    log.info("[HEARTBEAT] Sending heartbeat...");
                    heartbeat();

                }

            } catch (Exception e) {

                log.error("[HEARTBEAT] Failed: {}", e.getMessage());
            }

        }, intervalSeconds, intervalSeconds, TimeUnit.SECONDS);
    }

    public void stopHeartbeatLoop() {

        if (heartbeatTask != null) {
            heartbeatTask.cancel(true);
        }
    }
}
