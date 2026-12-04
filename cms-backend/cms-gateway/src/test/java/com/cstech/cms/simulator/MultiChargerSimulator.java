package com.cstech.cms.simulator;

import lombok.extern.slf4j.Slf4j;

import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

@Slf4j
public class MultiChargerSimulator {

    private static final Map<String, String> CHARGERS = Map.of(
            "CP_001", "efa8022f-fb42-4892-9db8-55ec18ef644f",
            "C0012", "1b8df5a5-37fc-4254-a80f-95a3d83dc77e",
            "CHARGER_003", "2365f48c-cfa2-493f-a4ad-4f104267a922",
            "adasd", "0ebdf0b5-33ec-4b03-851d-e663db0b3ac1",
            "CHARGER_01", "7bebdbcb-55ea-4968-83ff-14cbd667fa2c",
            "CP_TEST_LOCATION", "46491306-7204-4d53-b4dc-ce63f6e59340"
    );

    private static final int THREAD_POOL_SIZE = 10;
    private static final String CMS_URL_TEMPLATE = "ws://localhost:8089/ws/ocpp/%s?token=%s";

    public static void main(String[] args) throws Exception {

        ExecutorService pool = Executors.newFixedThreadPool(THREAD_POOL_SIZE);

        log.info("Starting multi-charger simulation for {} chargers...", CHARGERS.size());

        int index = 0;
        for (Map.Entry<String, String> entry : CHARGERS.entrySet()) {
            final String chargerId = entry.getKey();
            final String token = entry.getValue();
            final String idTag = String.valueOf((index % 4) + 1); // Tags 1, 2, 3, 4
            final int delayMs = index * 2000; // Stagger by 2 seconds
            index++;

            if (index > 4) break; // Only use 4 chargers to match 4 customers

            pool.submit(() -> {
                try {
                    Thread.sleep(delayMs);
                    String url = String.format(CMS_URL_TEMPLATE, chargerId, token);
                    log.info("[SIMULATOR] Connecting: {} to {}", chargerId, url);

                    ChargerSimulator charger = new ChargerSimulator(url);

                    if (!charger.connectBlocking(10, TimeUnit.SECONDS)) {
                        log.error("[SIMULATOR] Connection Failed: {}", chargerId);
                        return;
                    }

                    log.info("[SIMULATOR] Connected: {}", chargerId);

                    // 1. Boot Notification
                    charger.bootNotification();
                    Thread.sleep(1000);

                    //Heartbeat
                    charger.startHeartbeatLoop(30);

                    // 2. Status Update
                    charger.statusAvailable();
                    Thread.sleep(1000);

                    // 3. Heartbeat
                    charger.heartbeat();

                    // 4. Authorize
                    log.info("[SIMULATOR] Authorizing for: {} with tag: {}", chargerId, idTag);
                    charger.authorize(idTag);

                    // 5. Start Transaction
                    log.info("[SIMULATOR] Starting Transaction: {}", chargerId);
                    charger.startTransaction(idTag);

                    // 6. Send Meter Values (Simulate updates)
                    for (int j = 1; j <= 5; j++) {
                        log.info("[SIMULATOR] Meter Update {}/5 for: {}", j, chargerId);
                        charger.meterValues();
                        Thread.sleep(3000);
                    }

                    // 7. Stop Transaction
                    log.info("[SIMULATOR] Stopping Transaction: {}", chargerId);
                    charger.stopTransaction(idTag);

                    // 8. Go back to Available
                    charger.statusAvailable();

                    Thread.sleep(2000);
                    charger.close();
                    log.info("[SIMULATOR] COMPLETED successfully: {}", chargerId);

                } catch (Exception e) {
                    log.error("[SIMULATOR] FATAL ERROR on charger {}: {}", chargerId, e.getMessage(), e);
                }
            });
        }

        pool.shutdown();
        if (pool.awaitTermination(5, TimeUnit.MINUTES)) {
            log.info("All simulations finished.");
        } else {
            log.error("Simulation timed out before all chargers finished.");
        }
    }
}
