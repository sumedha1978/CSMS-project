package com.cstech.cms.simulator;

import lombok.extern.slf4j.Slf4j;

@Slf4j
public class TestRunner {

    public static void main(String[] args) throws Exception {

        String host = System.getenv().getOrDefault("CMS_HOST", System.getProperty("cms.host", "localhost"));
        String port = detectPort(host);
        String url = "ws://" + host + ":" + port + "/ws/ocpp/CHARGER_01?token=7bebdbcb-55ea-4968-83ff-14cbd667fa2c";

        ChargerSimulator charger = new ChargerSimulator(url);

        charger.connectBlocking();

        charger.bootNotification();

        charger.statusAvailable();

        charger.heartbeat();

        String idTag = charger.authorize("1");

        charger.startTransaction(idTag);

        for (int i = 0; i < 5; i++) {
            charger.meterValues();
            Thread.sleep(3000);
        }

        charger.stopTransaction(idTag);

        log.info("Simulation complete.");
    }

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
}
