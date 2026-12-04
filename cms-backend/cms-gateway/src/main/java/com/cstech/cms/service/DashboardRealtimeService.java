package com.cstech.cms.service;

import com.cstech.cms.dashboardWebsocket.DashboardWebSocketHandler;
import com.cstech.cms.dto.dashboard.DashboardEventType;
import com.cstech.cms.dto.dashboard.DashboardRealtimeEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardRealtimeService {

    private final DashboardWebSocketHandler dashboardWebSocketHandler;

    public void publishChargerConnectionChanged(Long companyId, Long siteId, String chargerId, String status) {
        boolean isConnected = "CONNECTED".equals(status);
        Map<String, Object> payloadMap = new java.util.HashMap<>();
        payloadMap.put("eventType", "CHARGER_STATUS");
        payloadMap.put("subType", isConnected ? "HEARTBEAT" : "CHARGER_OFFLINE");
        payloadMap.put("chargerId", chargerId);
        if (!isConnected) {
            payloadMap.put("chargerState", "OFFLINE");
        }
        payloadMap.put("siteId", siteId != null ? siteId : 0L);
        payloadMap.put("timestamp", LocalDateTime.now().toString());

        DashboardRealtimeEvent event = DashboardRealtimeEvent.builder()
                .eventType(DashboardEventType.CHARGER_STATUS)
                .companyId(companyId)
                .siteId(siteId)
                .chargerId(chargerId)
                .timestamp(LocalDateTime.now())
                .payload(payloadMap)
                .build();
        dashboardWebSocketHandler.sendToCompanyAndSuperAdmins(companyId, event);
    }

    public void publishHeartbeat(Long companyId, Long siteId, String chargerId) {
        DashboardRealtimeEvent event = DashboardRealtimeEvent.builder()
                .eventType(DashboardEventType.CHARGER_STATUS)
                .companyId(companyId)
                .siteId(siteId)
                .chargerId(chargerId)
                .timestamp(LocalDateTime.now())
                .payload(Map.of(
                        "eventType", "CHARGER_STATUS",
                        "subType", "HEARTBEAT",
                        "chargerId", chargerId,
                        "siteId", siteId != null ? siteId : 0L,
                        "timestamp", LocalDateTime.now().toString()
                ))
                .build();
        dashboardWebSocketHandler.sendToCompanyAndSuperAdmins(companyId, event);
    }

    public void publishStatusNotification(Long companyId, Long siteId, String chargerId, Integer connectorId, String status, String errorCode) {
        DashboardRealtimeEvent event = DashboardRealtimeEvent.builder()
                .eventType(DashboardEventType.CONNECTOR_STATUS)
                .companyId(companyId)
                .siteId(siteId)
                .chargerId(chargerId)
                .timestamp(LocalDateTime.now())
                .payload(Map.of(
                        "eventType", "CONNECTOR_STATUS",
                        "subType", "CONNECTOR_STATUS_CHANGED",
                        "chargerId", chargerId,
                        "connectorId", connectorId,
                        "connectorStatus", status,
                        "alertCode", errorCode != null ? errorCode : "",
                        "siteId", siteId != null ? siteId : 0L,
                        "timestamp", LocalDateTime.now().toString()
                ))
                .build();
        dashboardWebSocketHandler.sendToCompanyAndSuperAdmins(companyId, event);
    }

    public void publishTransactionStarted(Long companyId, Long siteId, String chargerId, Integer connectorId, Integer transactionId) {
        DashboardRealtimeEvent event = DashboardRealtimeEvent.builder()
                .eventType(DashboardEventType.TRANSACTION)
                .companyId(companyId)
                .siteId(siteId)
                .chargerId(chargerId)
                .transactionId(transactionId)
                .timestamp(LocalDateTime.now())
                .payload(Map.of(
                        "eventType", "TRANSACTION",
                        "subType", "TRANSACTION_STARTED",
                        "chargerId", chargerId,
                        "connectorId", connectorId,
                        "transactionId", transactionId,
                        "siteId", siteId != null ? siteId : 0L,
                        "timestamp", LocalDateTime.now().toString()
                ))
                .build();
        dashboardWebSocketHandler.sendToCompanyAndSuperAdmins(companyId, event);
    }

    public void publishTransactionStopped(Long companyId, Long siteId, String chargerId, Integer connectorId, Integer transactionId) {
        DashboardRealtimeEvent event = DashboardRealtimeEvent.builder()
                .eventType(DashboardEventType.TRANSACTION)
                .companyId(companyId)
                .siteId(siteId)
                .chargerId(chargerId)
                .transactionId(transactionId)
                .timestamp(LocalDateTime.now())
                .payload(Map.of(
                        "eventType", "TRANSACTION",
                        "subType", "TRANSACTION_STOPPED",
                        "chargerId", chargerId,
                        "connectorId", connectorId,
                        "transactionId", transactionId,
                        "siteId", siteId != null ? siteId : 0L,
                        "timestamp", LocalDateTime.now().toString()
                ))
                .build();
        dashboardWebSocketHandler.sendToCompanyAndSuperAdmins(companyId, event);
    }
}
