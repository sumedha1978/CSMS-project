package com.cstech.cms.simulator;

import lombok.extern.slf4j.Slf4j;

/**
 * Runner for the Reactive Simulator.
 * Connects a simulator that will automatically start and stop transactions
 * when it receives remote commands from the CMS.
 */
@Slf4j
public class ReactiveTestRunner {

    public static void main(String[] args) throws Exception {

        // --- CONFIGURATION ---
        String chargerId = "CHARGER_01";
        String authToken = "7bebdbcb-55ea-4968-83ff-14cbd667fa2c";
        String cmsWsUrl = "ws://localhost:8089/ws/ocpp/";
        // ---------------------

        String url = cmsWsUrl + chargerId + "?token=" + authToken;

        log.info("[RUNNER] Starting Reactive Simulator for {}", chargerId);
        ReactiveChargerSimulator simulator = new ReactiveChargerSimulator(url);

        if (!simulator.connectBlocking()) {
            log.error("[RUNNER] Failed to connect. Is the CMS running at {}?", cmsWsUrl);
            return;
        }

        log.info("[RUNNER] Step 1: BootNotification");
        simulator.bootNotification();

        log.info("[RUNNER] Step 2: StatusNotification (Available)");
        simulator.statusAvailable(1);

        log.info("[RUNNER] --- SIMULATOR ONLINE AND REACTIVE ---");
        log.info("[RUNNER] Waiting for Remote Commands...");

        // Keep running until disconnected
        while (simulator.isOpen()) {
            Thread.sleep(1000);
        }

        log.info("[RUNNER] Simulator disconnected. Exiting.");
    }
}
