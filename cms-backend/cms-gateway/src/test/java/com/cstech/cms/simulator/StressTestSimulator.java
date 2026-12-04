package com.cstech.cms.simulator;

import lombok.extern.slf4j.Slf4j;

import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Slf4j
public class StressTestSimulator {

    private static final Map<String, String> CHARGERS = Map.of(
            "CHARGER_004", "6052f820-a5e0-492a-8b40-9443873df35b",
            "CHARGER_005", "5b670446-6afb-44ce-9337-df8acbdf6e43",
            "CHARGER_006", "347a776e-7198-4dd6-a699-91bc32fc24ea",
            "CHARGER_007", "5723e064-efa4-45e9-8209-45deee08f4c7",
            "C0012", "1b8df5a5-37fc-4254-a80f-95a3d83dc77e",
            "adasd", "0ebdf0b5-33ec-4b03-851d-e663db0b3ac1",
            "CHARGER_003", "2365f48c-cfa2-493f-a4ad-4f104267a922",
            "CP_001", "efa8022f-fb42-4892-9db8-55ec18ef644f",
            "CHARGER_01", "7bebdbcb-55ea-4968-83ff-14cbd667fa2c",
            "CP_TEST_LOCATION", "46491306-7204-4d53-b4dc-ce63f6e59340"
    );

    private static final String HOST = System.getenv().getOrDefault("CMS_HOST", System.getProperty("cms.host", "localhost"));
    private static final String PORT = detectPort(HOST);
    private static final String WS_BASE_URL = "ws://" + HOST + ":" + PORT + "/ws/ocpp/%s?token=%s";
    private static final int SIMULATION_MINUTES = 5;

    private static String detectPort(String host) {
        String envPort = System.getenv("CMS_PORT");
        if (envPort != null && !envPort.isBlank()) return envPort;
        String sysPort = System.getProperty("cms.port");
        if (sysPort != null && !sysPort.isBlank()) return sysPort;
        try (java.net.Socket socket = new java.net.Socket(host, 18080)) {
            return "18080";
        } catch (Exception e) {
            return "8089";
        }
    }

    public static void main(String[] args) throws Exception {
        ExecutorService executor = Executors.newFixedThreadPool(CHARGERS.size());
        ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(CHARGERS.size() * 2);

        log.info("Starting 5-minute Stress Test for 10 Chargers...");

        int index = 0;
        for (Map.Entry<String, String> entry : CHARGERS.entrySet()) {
            final String chargerId = entry.getKey();
            final String token = entry.getValue();
            // Use 20 tags (1-20). If we have 10 chargers with 2 connectors each, that's exactly 20 simultaneous sessions.
            final int baseTag = (index * 2) + 1;
            final int startDelay = index * 3; // Stagger start
            index++;

            executor.submit(() -> {
                try {
                    TimeUnit.SECONDS.sleep(startDelay);
                    String url = String.format(WS_BASE_URL, chargerId, token);
                    ComplexChargerSimulator charger = new ComplexChargerSimulator(url);

                    if (!charger.connectBlocking(10, TimeUnit.SECONDS)) {
                        log.error("Failed to connect: {}", chargerId);
                        return;
                    }

                    // 1. Boot
                    charger.bootNotification();
                    charger.heartbeat();

                    // 2. Connector 1 & 2 Setup
                    for (int connId = 1; connId <= 2; connId++) {
                        charger.statusNotification(connId, "Available");
                        TimeUnit.MILLISECONDS.sleep(500);
                    }

                    // 3. Authorize & Start Tx
                    String tag1 = String.valueOf(baseTag);
                    String tag2 = String.valueOf(baseTag + 1);

                    charger.authorize(tag1);
                    charger.authorize(tag2);

                    // Start Connector 1
                    log.info("[STRESS] Starting Tx on {} C1 with Tag {}", chargerId, tag1);
                    charger.statusNotification(1, "Preparing");
                    charger.startTransaction(1, tag1);
                    charger.statusNotification(1, "Charging");

                    // Start Connector 2 (slightly later)
                    scheduler.schedule(() -> {
                        try {
                            log.info("[STRESS] Starting Tx on {} C2 with Tag {}", chargerId, tag2);
                            charger.statusNotification(2, "Preparing");
                            charger.startTransaction(2, tag2);
                            charger.statusNotification(2, "Charging");
                        } catch (Exception e) {
                            log.error("Error starting transaction on connector 2 for {}", chargerId, e);
                        }
                    }, 10, TimeUnit.SECONDS);

                    // 4. Periodic Meter Values for 5 minutes
                    for (int m = 0; m < (SIMULATION_MINUTES * 2); m++) { // every 30s
                        TimeUnit.SECONDS.sleep(30);
                        log.info("[STRESS] Meter Update for {}", chargerId);
                        charger.meterValues(1);
                        charger.meterValues(2);
                        charger.heartbeat();
                    }

                    // 5. Stop Transactions
                    log.info("[STRESS] Stopping Txs for {}", chargerId);
                    charger.stopTransaction(1, tag1);
                    charger.statusNotification(1, "Available");
                    charger.stopTransaction(2, tag2);
                    charger.statusNotification(2, "Available");

                    TimeUnit.SECONDS.sleep(2);
                    charger.close();
                    log.info("[STRESS] COMPLETED: {}", chargerId);

                } catch (Exception e) {
                    log.error("Error on {}: {}", chargerId, e.getMessage(), e);
                }
            });
        }

        executor.shutdown();
        executor.awaitTermination(SIMULATION_MINUTES + 2, TimeUnit.MINUTES);
        scheduler.shutdown();
        log.info("Stress Test Finished.");
    }
}
