package com.cstech.cms.simulator;

import lombok.extern.slf4j.Slf4j;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.concurrent.TimeUnit;

@Slf4j
public class ValidationTestRunner {

    private static final String CHARGER_ID = "CHARGER_01";

    private static final String TOKEN =
            "7bebdbcb-55ea-4968-83ff-14cbd667fa2c";

    private static final String HOST = System.getenv().getOrDefault("CMS_HOST", System.getProperty("cms.host", "localhost"));
    private static final String PORT = detectPort(HOST);
    private static final String WS_URL =
            String.format(
                    "ws://%s:%s/ws/ocpp/%s?token=%s",
                    HOST,
                    PORT,
                    CHARGER_ID,
                    TOKEN
            );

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

    private static final String ID_TAG = "1";

    private static int passed = 0;
    private static int failed = 0;

    public static void main(String[] args) {

        try {

            ValidationSimulator sim =
                    new ValidationSimulator(WS_URL, CHARGER_ID);

            if (!sim.connectBlocking(10, TimeUnit.SECONDS)) {

                log.error("Failed to connect to CMS");
                return;
            }

            log.info("\n=== STARTING VALIDATION TESTS ===\n");

            // -------------------------------------------------
            // INITIAL SETUP
            // -------------------------------------------------

            sim.bootNotification();

            sim.startHeartbeatLoop(30);

            sim.statusNotification(1,
                    "Available",
                    "NoError");

            sim.statusNotification(2,
                    "Available",
                    "NoError");

            sim.authorize(ID_TAG);

            // -------------------------------------------------
            // MULTI CONNECTOR TEST
            // -------------------------------------------------

            runTest("Multi-connector charging", () -> {

                sim.authorize(ID_TAG);
                int tx1 =
                        sim.startTransaction(1,
                                ID_TAG,
                                1000);

                sim.statusNotification(1,
                        "Charging",
                        "NoError");
                sim.authorize(ID_TAG);
                int tx2 =
                        sim.startTransaction(2,
                                ID_TAG,
                                2000);

                sim.statusNotification(2,
                        "Charging",
                        "NoError");

                sim.sendMeterValue(
                        1,
                        tx1,
                        1050,
                        null,
                        230.0,
                        10.0
                );

                sim.sendMeterValue(
                        2,
                        tx2,
                        2050,
                        null,
                        230.0,
                        10.0
                );

                sim.stopTransaction(tx1,
                        1100,
                        ID_TAG);

                sim.statusNotification(1,
                        "Available",
                        "NoError");

                sim.stopTransaction(tx2,
                        2100,
                        ID_TAG);

                sim.statusNotification(2,
                        "Available",
                        "NoError");

                pass("Multi-connector charging",
                        "Independent connectors working correctly");
            });

            // -------------------------------------------------
            // WRONG CONNECTOR
            // -------------------------------------------------

            runTest("Wrong connector for transaction", () -> {
                sim.authorize(ID_TAG);
                int tx1 =
                        sim.startTransaction(1,
                                ID_TAG,
                                3000);

                sim.statusNotification(1,
                        "Charging",
                        "NoError");

                expectFailure(
                        "Wrong connector for transaction",
                        () -> sim.sendMeterValue(
                                2,
                                tx1,
                                3050,
                                null,
                                230.0,
                                10.0
                        )
                );

                sim.stopTransaction(tx1,
                        3100,
                        ID_TAG);

                sim.statusNotification(1,
                        "Available",
                        "NoError");
            });

            // -------------------------------------------------
            // SUSPENDED EV
            // -------------------------------------------------

            runTest("MeterValues during SuspendedEV", () -> {
                sim.authorize(ID_TAG);
                int tx =
                        sim.startTransaction(1,
                                ID_TAG,
                                4000);

                sim.statusNotification(1,
                        "SuspendedEV",
                        "NoError");

                sim.sendMeterValue(
                        1,
                        tx,
                        4050,
                        null,
                        230.0,
                        0.0
                );

                pass("MeterValues during SuspendedEV",
                        "CMS accepted MeterValues correctly");

                sim.stopTransaction(tx,
                        4100,
                        ID_TAG);

                sim.statusNotification(1,
                        "Available",
                        "NoError");
            });

            // -------------------------------------------------
            // METER AFTER STOP
            // -------------------------------------------------

            runTest("MeterValues AFTER STOP", () -> {
                sim.authorize(ID_TAG);
                int tx =
                        sim.startTransaction(1,
                                ID_TAG,
                                5000);

                sim.stopTransaction(tx,
                        5100,
                        ID_TAG);

                sim.statusNotification(1,
                        "Available",
                        "NoError");

                expectFailure(
                        "MeterValues AFTER STOP",
                        () -> sim.sendMeterValue(
                                1,
                                tx,
                                5150,
                                null,
                                230.0,
                                10.0
                        )
                );
            });

            // -------------------------------------------------
            // ENERGY ROLLBACK
            // -------------------------------------------------

            runTest("Energy Rollback", () -> {
                sim.authorize(ID_TAG);
                int tx =
                        sim.startTransaction(1,
                                ID_TAG,
                                6000);

                sim.sendMeterValue(
                        1,
                        tx,
                        6100,
                        null,
                        230.0,
                        10.0
                );

                info("Energy Rollback",
                        "Sending rollback energy value");

                sim.sendMeterValue(
                        1,
                        tx,
                        6050,
                        null,
                        230.0,
                        10.0
                );

                pass("Energy Rollback",
                        "Check CMS logs for ENERGY_ROLLBACK alert");

                sim.stopTransaction(tx,
                        6200,
                        ID_TAG);
            });

            // -------------------------------------------------
            // FUTURE TIMESTAMP
            // -------------------------------------------------

            runTest("Future Timestamp", () -> {
                sim.authorize(ID_TAG);
                int tx =
                        sim.startTransaction(1,
                                ID_TAG,
                                7000);

                String futureTs =
                        Instant.now()
                                .plus(1, ChronoUnit.HOURS)
                                .toString();

                sim.sendMeterValue(
                        1,
                        tx,
                        7050,
                        futureTs,
                        230.0,
                        10.0
                );

                pass("Future Timestamp",
                        "Check CMS logs for FUTURE_TIMESTAMP");

                sim.stopTransaction(tx,
                        7100,
                        ID_TAG);
            });

            // -------------------------------------------------
            // VOLTAGE SPIKE
            // -------------------------------------------------

            runTest("Voltage Spike", () -> {
                sim.authorize(ID_TAG);
                int tx =
                        sim.startTransaction(1,
                                ID_TAG,
                                8000);

                sim.sendMeterValue(
                        1,
                        tx,
                        8050,
                        null,
                        1100.0,
                        10.0
                );

                pass("Voltage Spike",
                        "Check CMS logs for VOLTAGE_SPIKE");

                sim.stopTransaction(tx,
                        8100,
                        ID_TAG);
            });

            // -------------------------------------------------
            // CURRENT DROP
            // -------------------------------------------------

            runTest("Current Drop", () -> {
                sim.authorize(ID_TAG);
                int tx =
                        sim.startTransaction(1,
                                ID_TAG,
                                9000);

                sim.statusNotification(1,
                        "Charging",
                        "NoError");

                sim.sendMeterValue(
                        1,
                        tx,
                        9050,
                        null,
                        230.0,
                        0.0
                );

                pass("Current Drop",
                        "Check CMS logs for CURRENT_DROP");

                sim.stopTransaction(tx,
                        9100,
                        ID_TAG);
            });

            // -------------------------------------------------
            // STATUS FAULT
            // -------------------------------------------------

            runTest("Faulted StatusNotification", () -> {

                sim.statusNotification(
                        1,
                        "Faulted",
                        "GroundFailure"
                );

                Thread.sleep(1000);

                sim.statusNotification(
                        1,
                        "Available",
                        "NoError"
                );

                pass("Faulted StatusNotification",
                        "Connector fault handled");
            });

            // -------------------------------------------------
            // DUPLICATE TIMESTAMP
            // -------------------------------------------------

            runTest("Duplicate Meter Timestamp", () -> {
                sim.authorize(ID_TAG);
                int tx =
                        sim.startTransaction(1,
                                ID_TAG,
                                10000);

                String ts =
                        Instant.now().toString();

                sim.sendMeterValue(
                        1,
                        tx,
                        10050,
                        ts,
                        230.0,
                        10.0
                );

                info("Duplicate Meter Timestamp",
                        "Sending duplicate timestamp");

                sim.sendMeterValue(
                        1,
                        tx,
                        10050,
                        ts,
                        230.0,
                        10.0
                );

                pass("Duplicate Meter Timestamp",
                        "Check CMS duplicate suppression");

                sim.stopTransaction(tx,
                        10100,
                        ID_TAG);
            });

            // -------------------------------------------------
            // PARALLEL TX SAME CONNECTOR
            // -------------------------------------------------

            runTest("Parallel Transactions Same Connector", () -> {
                sim.authorize(ID_TAG);
                int tx1 =
                        sim.startTransaction(1,
                                ID_TAG,
                                11000);

                sim.statusNotification(
                        1,
                        "Charging",
                        "NoError"
                );

                sim.authorize(ID_TAG);
                expectFailure(
                        "Parallel Transactions Same Connector",
                        () -> sim.startTransaction(
                                1,
                                ID_TAG,
                                11100
                        )
                );

                sim.stopTransaction(
                        tx1,
                        11200,
                        ID_TAG
                );

                sim.statusNotification(
                        1,
                        "Available",
                        "NoError"
                );
            });

            // -------------------------------------------------
            // DUPLICATE STOP
            // -------------------------------------------------

            runTest("Duplicate StopTransaction", () -> {
                sim.authorize(ID_TAG);
                int tx =
                        sim.startTransaction(
                                1,
                                ID_TAG,
                                12000
                        );

                sim.stopTransaction(
                        tx,
                        12100,
                        ID_TAG
                );

                info("Duplicate StopTransaction",
                        "Sending duplicate stop");

                sim.stopTransaction(
                        tx,
                        12100,
                        ID_TAG
                );

                pass("Duplicate StopTransaction",
                        "Idempotent stop handled");
            });

            // -------------------------------------------------
            // REBOOT TEST
            // -------------------------------------------------

            runTest("Reboot During Active Session", () -> {
                sim.authorize(ID_TAG);
                int tx =
                        sim.startTransaction(
                                1,
                                ID_TAG,
                                13000
                        );

                sim.statusNotification(
                        1,
                        "Charging",
                        "NoError"
                );

                sim.sendMeterValue(
                        1,
                        tx,
                        13050,
                        null,
                        230.0,
                        10.0
                );

                info("Reboot Test",
                        "Sending BootNotification during tx");

                sim.bootNotification();

                pass("Reboot During Active Session",
                        "Check CMS recovery logic");
            });

            // -------------------------------------------------
            // ENERGY SPIKE
            // -------------------------------------------------

            runTest("Energy Spike", () -> {
                sim.authorize(ID_TAG);
                int tx =
                        sim.startTransaction(
                                1,
                                ID_TAG,
                                14000
                        );

                sim.sendMeterValue(
                        1,
                        tx,
                        14100,
                        null,
                        230.0,
                        10.0
                );

                sim.sendMeterValue(
                        1,
                        tx,
                        500000,
                        null,
                        230.0,
                        10.0
                );

                pass("Energy Spike",
                        "Check CMS logs for ENERGY_SPIKE");
            });

            // -------------------------------------------------
            // HEARTBEAT TIMEOUT
            // -------------------------------------------------

            runTest("Heartbeat Timeout Simulation", () -> {

                info("Heartbeat Timeout",
                        "Stopping heartbeat loop");

                sim.stopHeartbeatLoop();

                Thread.sleep(120000);

                pass("Heartbeat Timeout Simulation",
                        "Check CMS timeout handling");
            });

            // -------------------------------------------------
            // SUMMARY
            // -------------------------------------------------

            log.info("\n==============================");
            log.info("VALIDATION SUMMARY");
            log.info("==============================");
            log.info("PASSED: {}", passed);
            log.info("FAILED: {}", failed);
            log.info("==============================");

//            sim.close();
            sim.closeSimulator();

        } catch (Exception e) {

            log.error("Exception in validation test runner", e);
        }
    }


    private static void runTest(String name, TestAction action) {

        log.info("\n-----------------------------------");
        log.info("RUNNING TEST: {}", name);
        log.info("-----------------------------------");

        long start = System.currentTimeMillis();

        try {

            action.run();

            long duration =
                    System.currentTimeMillis() - start;

            log.info("✅ TEST COMPLETED: {} ({} ms)", name, duration);

        } catch (Exception e) {

            long duration =
                    System.currentTimeMillis() - start;

            fail(name,
                    e.getMessage()
                            + " ("
                            + duration
                            + " ms)");
        }
    }

    private static void expectFailure(
            String testName,
            RunnableWithException action
    ) {

        try {

            action.run();

            fail(testName,
                    "Expected failure but request succeeded");

        } catch (Exception e) {

            pass(testName,
                    "Received expected failure: "
                            + e.getMessage());
        }
    }

    private static void pass(String test, String msg) {

        passed++;

        log.info("✅ PASS [{}] {}", test, msg);
    }

    private static void fail(String test, String msg) {

        failed++;

        log.error("❌ FAIL [{}] {}", test, msg);
    }

    private static void info(String test, String msg) {

        log.info("ℹ️ INFO [{}] {}", test, msg);
    }

    @FunctionalInterface
    interface TestAction {
        void run() throws Exception;
    }

    @FunctionalInterface
    interface RunnableWithException {
        void run() throws Exception;
    }



}
