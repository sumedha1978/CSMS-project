package com.cstech.cms.service;


import com.cstech.cms.dto.dashboard.DashboardEventType;
import com.cstech.cms.entity.Charger;
import com.cstech.cms.entity.ConnectorStatus;
import com.cstech.cms.enums.ChargerState;
import com.cstech.cms.enums.ConnectionStatus;
import com.cstech.cms.enums.ConnectorOperationalStatus;
import com.cstech.cms.enums.DashboardEventSubType;
import com.cstech.cms.repository.ChargerRepository;
import com.cstech.cms.repository.ConnectorStatusRepository;
import com.cstech.cms.request.ChargerStateRequest;
import com.cstech.cms.utility.DashboardEventUtility;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class ChargerStateService {

    private final ChargerRepository repository;
    private final ConnectorStatusRepository connectorStatusRepository;
    private final DashboardEventUtility dashboardEventUtility;

    public ChargerStateService(
            ChargerRepository repository,
            ConnectorStatusRepository connectorStatusRepository,
            DashboardEventUtility dashboardEventUtility) {

        this.repository = repository;
        this.connectorStatusRepository = connectorStatusRepository;
        this.dashboardEventUtility = dashboardEventUtility;
    }


    public void updateFromChargePoint(
            String chargerId,
            ChargerState state
    ) {
        Charger charger = repository.findById(chargerId)
                .orElseThrow(() -> new IllegalStateException("Charger not found"));

        charger.setState(state);
        repository.save(charger);

        log.info("CHARGER STATE UPDATED → chargerId={}, state={}", chargerId, state);

        ChargerStateRequest chargerRequest = ChargerStateRequest.builder()
                .chargerId(chargerId)
                .chargerState(state)
                .timestamp(LocalDateTime.now())
                .build();

        dashboardEventUtility.createChargerEvent(chargerRequest,
                                                  DashboardEventType.CHARGER_STATUS,
                                                  DashboardEventSubType.CHARGER_STATE_CHANGED);
//        DashboardEvent event = DashboardEvent.builder()
//                .eventType(DashboardEventType.CHARGER_STATUS)
//                .subType("CHARGER_STATE_CHANGED")
//                .chargerId(chargerId)
//                .chargerState(state)
//                .timestamp(LocalDateTime.now())
//                .build();
//        dashboardHandler.broadcast(event);
    }

    public void transition(String chargerId, ChargerState next) {

        Charger charger = repository.findById(chargerId)
                .orElseThrow(() -> new IllegalStateException("Charger not found"));

        ChargerState current = charger.getState();
        if (current == null) {
            current = ChargerState.OFFLINE;
        }

        // ✅ FIX: ignore self-transition
        if (current == next) {
            log.error("STATE NO-OP → chargerId={}, state={}", chargerId, current);
            return;
        }

        if (!isValid(current, next)) {
            throw new IllegalStateException(
                    "Invalid charger transition: " + current + " → " + next
            );
        }

        charger.setState(next);
        repository.save(charger);

        log.error("STATE TRANSITION SUCCESS → chargerId={}, state={}", chargerId, next);

        ChargerStateRequest transitionRequest  = ChargerStateRequest.builder()
                .chargerId(chargerId)
                .chargerState(next)
                .timestamp(LocalDateTime.now())
                .build();

        dashboardEventUtility.createChargerEvent(transitionRequest ,
                DashboardEventType.CHARGER_STATUS,
                DashboardEventSubType.CHARGER_STATE_CHANGED);
//        DashboardEvent event = DashboardEvent.builder()
//                .eventType(DashboardEventType.CHARGER_STATUS)
//                .subType("CHARGER_STATE_CHANGED")
//                .chargerId(chargerId)
//                .chargerState(next)
//                .timestamp(LocalDateTime.now())
//                .build();
//        dashboardHandler.broadcast(event);
    }



    private boolean isValid(ChargerState from, ChargerState to) {

        // OFFLINE can go to AVAILABLE or FAULTED
        if (from == ChargerState.OFFLINE) {
            return to == ChargerState.AVAILABLE || to == ChargerState.FAULTED;
        }

        // AVAILABLE can go to FAULTED or OFFLINE
        if (from == ChargerState.AVAILABLE) {
            return to == ChargerState.FAULTED || to == ChargerState.OFFLINE;
        }

        // FAULTED can go to AVAILABLE or OFFLINE
        if (from == ChargerState.FAULTED) {
            return to == ChargerState.AVAILABLE || to == ChargerState.OFFLINE;
        }

        return false;
    }


    public void forceTransition(String chargerId, ChargerState next) {
        Charger charger = repository.findById(chargerId)
                .orElseThrow();

        charger.setState(next);
        repository.save(charger);

        ChargerStateRequest forceTransitionRequest  = ChargerStateRequest.builder()
                .chargerId(chargerId)
                .chargerState(next)
                .timestamp(LocalDateTime.now())
                .build();

        dashboardEventUtility.createChargerEvent(forceTransitionRequest,
                DashboardEventType.CHARGER_STATUS,
                DashboardEventSubType.CHARGER_STATE_CHANGED);
//        DashboardEvent event = DashboardEvent.builder()
//                .eventType(DashboardEventType.CHARGER_STATUS)
//                .subType("CHARGER_STATE_CHANGED")
//                .chargerId(chargerId)
//                .chargerState(next)
//                .timestamp(LocalDateTime.now())
//                .build();
//        dashboardHandler.broadcast(event);
    }

    @Transactional
    public void recalculateFromConnectors(String chargerId) {

        Charger charger = repository.findById(chargerId)
                .orElseThrow(() -> new IllegalStateException("Charger not found"));

        ChargerState previousState = charger.getState();

        // 🔌 Transport-level OFFLINE has absolute priority
        if (charger.getConnectionStatus() == ConnectionStatus.OFFLINE) {

            if (previousState != ChargerState.OFFLINE) {
                charger.setState(ChargerState.OFFLINE);
                repository.save(charger);
                log.info("CHARGER STATE UPDATED → chargerId={}, state=OFFLINE", chargerId);
                ChargerStateRequest offlineRequest  = ChargerStateRequest.builder()
                        .chargerId(chargerId)
                        .chargerState(ChargerState.OFFLINE)
                        .timestamp(LocalDateTime.now())
                        .build();

                dashboardEventUtility.createChargerEvent(offlineRequest ,
                        DashboardEventType.CHARGER_STATUS,
                        DashboardEventSubType.CHARGER_STATE_CHANGED);
//                DashboardEvent event = DashboardEvent.builder()
//                        .eventType(DashboardEventType.CHARGER_STATUS)
//                        .subType("CHARGER_STATE_CHANGED")
//                        .chargerId(chargerId)
//                        .chargerState(ChargerState.OFFLINE)
//                        .timestamp(LocalDateTime.now())
//                        .build();
//                dashboardHandler.broadcast(event);
            }

            return;
        }

        List<ConnectorStatus> connectors =
                connectorStatusRepository.findByChargerId(chargerId);

        if (connectors.isEmpty()) {

            if (previousState != ChargerState.AVAILABLE) {
                charger.setState(ChargerState.AVAILABLE);
                repository.save(charger);
                log.info("CHARGER STATE UPDATED → chargerId={}, state=AVAILABLE", chargerId);

                ChargerStateRequest availableRequest  = ChargerStateRequest.builder()
                        .chargerId(chargerId)
                        .chargerState(ChargerState.AVAILABLE)
                        .timestamp(LocalDateTime.now())
                        .build();

                dashboardEventUtility.createChargerEvent(availableRequest ,
                        DashboardEventType.CHARGER_STATUS,
                        DashboardEventSubType.CHARGER_STATE_CHANGED);
//                DashboardEvent event = DashboardEvent.builder()
//                        .eventType(DashboardEventType.CHARGER_STATUS)
//                        .subType("CHARGER_STATE_CHANGED")
//                        .chargerId(chargerId)
//                        .chargerState(ChargerState.AVAILABLE)
//                        .timestamp(LocalDateTime.now())
//                        .build();
//                dashboardHandler.broadcast(event);
            }

            return;
        }

        long total = connectors.size();

        long faulted = connectors.stream()
                .filter(c -> c.getStatus() == ConnectorOperationalStatus.Faulted)
                .count();

        long charging = connectors.stream()
                .filter(c ->
                        c.getStatus() == ConnectorOperationalStatus.Charging ||
                                c.getStatus() == ConnectorOperationalStatus.SuspendedEV ||
                                c.getStatus() == ConnectorOperationalStatus.SuspendedEVSE
                )
                .count();

        long unavailable = connectors.stream()
                .filter(c -> c.getStatus() == ConnectorOperationalStatus.Unavailable)
                .count();

        ChargerState newState;

        // 🔥 PRIORITY ORDER (Correct Business Logic)
        // 🔥 CORRECT PRIORITY ORDER
        if (faulted == total) {
            newState = ChargerState.FAULTED;
        }
        else if (faulted > 0) {
            newState = ChargerState.PARTIALLY_FAULTED;
        }
        else if (charging > 0) {
            newState = ChargerState.CHARGING;
        }
        else if (unavailable == total) {
            newState = ChargerState.UNAVAILABLE;
        }
        else {
            newState = ChargerState.AVAILABLE;
        }

        // 🔄 Update only if changed (prevents unnecessary DB writes)
        if (previousState != newState) {

            charger.setState(newState);
            repository.save(charger);

            log.info("CHARGER STATE TRANSITION → chargerId={}, {} → {}",
                    chargerId, previousState, newState);

            ChargerStateRequest newStateRequest = ChargerStateRequest.builder()
                    .chargerId(chargerId)
                    .chargerState(newState)
                    .timestamp(LocalDateTime.now())
                    .build();

            dashboardEventUtility.createChargerEvent(newStateRequest,
                    DashboardEventType.CHARGER_STATUS,
                    DashboardEventSubType.CHARGER_STATE_CHANGED);
//            DashboardEvent event = DashboardEvent.builder()
//                    .eventType(DashboardEventType.CHARGER_STATUS)
//                    .subType("CHARGER_STATE_CHANGED")
//                    .chargerId(chargerId)
//                    .chargerState(newState)
//                    .timestamp(LocalDateTime.now())
//                    .build();
//            dashboardHandler.broadcast(event);
        }
    }
}
