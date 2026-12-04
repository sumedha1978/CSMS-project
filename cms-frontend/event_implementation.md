# EVENTS_IMPLEMENTATION.md

## Overview

This document catalogs all Kafka events produced and consumed across the CMS microservices project. The project uses **Kafka** (`confluentinc/cp-kafka:7.6.0`) with **String serialization** for all messages. Spring Boot's `@KafkaListener` and `KafkaTemplate<String, String>` are used for messaging.

---

## Kafka Configuration

All services use the same Kafka bootstrap server configuration:

| Property | Value |
|----------|-------|
| `spring.kafka.bootstrap-servers` | `${KAFKA_BOOTSTRAP_SERVERS:localhost:9092}` |
| Serializer | `StringSerializer` (key & value) |
| Deserializer | `StringDeserializer` (key & value) |
| Consumer Group IDs | `cms-charging-group`, `cms-core-group`, `cms-gateway-group`, `cms-billing-analytics-group` |
| Auto Offset Reset | `earliest` |

---

## Event Topics Summary

| Topic Name | Producers | Consumers |
|-----------|-----------|-----------|
| `transaction-events` | cms-charging | cms-billing-analytics |
| `alert-events` | cms-charging | cms-billing-analytics |
| `ocpp-uplink` | cms-gateway | cms-core, cms-charging, cms-billing-analytics |
| `charger-connection-events` | cms-gateway | cms-core, cms-charging, cms-billing-analytics |
| `dashboard-realtime-events` | cms-charging, cms-billing-analytics | cms-gateway |
| `core-asset-events` | No producer found in codebase | cms-charging |

---

## Topic 1: `transaction-events`

**Producer:** cms-charging  
**Consumer:** cms-billing-analytics

### Producer Details

| Class | `TransactionEventProducer` |
|--------|----------------------------|
| Location | `cms-charging/src/main/java/com/cstech/cms/messaging/TransactionEventProducer.java` |
| Type | `@Service` |

| Method | Key | Data Sent |
|--------|-----|-----------|
| `publishStartedEvent(ChargingTransaction tx)` | `tx.getTransactionId()` | `{transactionId, chargerId, connectorId, companyId, siteId, idTag, status, startTime, endTime, totalEnergyWh}` |
| `publishCompletedEvent(ChargingTransaction tx)` | `tx.getTransactionId()` | Same structure; `status` = transaction state, `endTime` populated, `totalEnergyWh` calculated |
| `publishRawDashboardEvent(String key, String json)` | caller-supplied key | Raw JSON string passed through |

**Payload Structure:**

```json
{
  "transactionId": "Integer",
  "chargerId": "String (can be empty)",
  "connectorId": "Integer (default 0)",
  "companyId": "Long (default 0L)",
  "siteId": "Long (default 0L)",
  "idTag": "String (customer ID)",
  "status": "String (TransactionState name, e.g. ACTIVE, COMPLETED, STOPPED)",
  "startTime": "String (ISO-8601 LocalDateTime)",
  "endTime": "String (ISO-8601 LocalDateTime, empty for started events)",
  "totalEnergyWh": "Double (0.0 for started events)"
}
```

### Consumer Details

| Class | `TransactionEventConsumer` |
|--------|----------------------------|
| Location | `cms-billing-analytics/src/main/java/com/cstech/cms/messaging/TransactionEventConsumer.java` |
| Type | `@Service` |
| Group ID | `cms-billing-analytics-group` |

**Processing Logic:**
1. Deserializes JSON into fields
2. Finds or creates `ChargingTransaction` entity in analytics DB
3. Saves transaction with consumed energy in kWh
4. If state is `STOPPED` or `COMPLETED`:
   - Calls `billingService.generateBill(transactionId)`
   - Calls `kpiService.updateEnergyKpi(endTime, chargerId, energyKwh, companyId, siteId)`
5. Publishes site health updates via `analyticsWebSocketService.publishAllSiteHealthEvents(companyId, siteId)`

**Callers (producer triggers):** `TransactionService.java` at lines 139, 218, 281, 327, 348, 371, 676.

---

## Topic 2: `alert-events`

**Producer:** cms-charging  
**Consumer:** cms-billing-analytics

### Producer Details

| Class | `AlertEventProducer` |
|--------|----------------------|
| Location | `cms-charging/src/main/java/com/cstech/cms/messaging/AlertEventProducer.java` |
| Type | `@Service` |

| Method | Key | Data Sent |
|--------|-----|-----------|
| `publishAlert(AlertRequest request)` | `request.getChargerId()` | Serialized `AlertRequest` object as JSON |

**Payload Structure:** The `AlertRequest` is sent as-is. Fields:

```java
{
  "companyId": "Long",
  "chargerId": "String",
  "connectorId": "Integer",
  "transactionId": "Integer",
  "customerName": "String",
  "errorCode": "String (e.g. OverVoltage)",
  "message": "String (human-readable error message)",
  "type": "AlertType (TRANSACTION, CHARGER, CONNECTOR, METER, SECURITY)",
  "severity": "AlertSeverity (INFO, WARNING, CRITICAL)",
  "reason": "String (e.g. Power grid fluctuation)",
  "resolved": "Boolean",
  "resolvedAt": "LocalDateTime (optional)",
  "resolvedReason": "String (optional)",
  "createdAt": "LocalDateTime (optional)"
}
```

### Consumer Details

| Class | `AlertEventConsumer` |
|--------|----------------------|
| Location | `cms-billing-analytics/src/main/java/com/cstech/cms/messaging/AlertEventConsumer.java` |
| Type | `@Service` |
| Group ID | `cms-billing-analytics-group` |

**Processing Logic:**
1. Deserializes message into `AlertRequest`
2. Authenticates as `ROLE_SUPER_ADMIN`
3. Calls `alertService.raise(request)` to persist the alert
4. Publishes site health updates via `analyticsWebSocketService.publishAllSiteHealthEvents(charger.getCompanyId(), charger.getSiteId())`

**Callers (producer triggers):** `MeterValueService.java` at lines 304, 317, 330.

---

## Topic 3: `ocpp-uplink`

**Producer:** cms-gateway  
**Consumers:** cms-core, cms-charging, cms-billing-analytics

### Producer Details

| Class | `OcppMessageRouter` |
|--------|---------------------|
| Location | `cms-gateway/src/main/java/com/cstech/cms/ocpp/router/OcppMessageRouter.java` |
| Type | `@Component` |

| Method | Key | Data Sent |
|--------|-----|-----------|
| `publishUplinkEvent(chargerId, companyId, eventType, payload)` | `chargerId` | Wrapped OCPP payload |

**Triggered for OCPP actions:**
- `Heartbeat` → publishes as eventType `Heartbeat`
- `StatusNotification` → publishes as eventType `StatusNotification`
- `MeterValues` → publishes as eventType `MeterValues`

**Payload Structure:**

```json
{
  "chargerId": "String",
  "companyId": "Long (default 0L)",
  "eventType": "String (Heartbeat | StatusNotification | MeterValues)",
  "payload": "String (JSON string of the original OCPP payload)",
  "timestamp": "String (ISO-8601 Instant)"
}
```

### Consumer Details

#### Consumer A: cms-core `OcppUplinkEventConsumer`

| Class | `OcppUplinkEventConsumer` |
|--------|---------------------------|
| Location | `cms-core/src/main/java/com/cstech/cms/messaging/OcppUplinkEventConsumer.java` |
| Type | `@Service` |
| Group IDs | `cms-core-uplink-group` (ocpp-uplink), `cms-core-connection-group` (charger-connection-events) |

**Processing Logic:**
- **`StatusNotification`**: Parses `connectorId`, `status`, `errorCode`, `vendorErrorCode` → calls `connectorStatusService.update(ConnectorRequest)`
- **`Heartbeat`**: No action taken in cms-core (logged only)

#### Consumer B: cms-charging `OcppUplinkEventConsumer`

| Class | `OcppUplinkEventConsumer` |
|--------|---------------------------|
| Location | `cms-charging/src/main/java/com/cstech/cms/messaging/OcppUplinkEventConsumer.java` |
| Type | `@Service` |
| Group IDs | `cms-charging-uplink-group` (ocpp-uplink), `cms-charging-connection-group` (charger-connection-events) |

**Processing Logic:**
- **`StatusNotification`**: Handled by `ocpp-uplink` listener but skipped; only `MeterValues` is actively processed
- **`MeterValues`**: Deserializes into `MeterValuesRequest` → calls `meterValueService.saveMeterValues(dto)`
- **`Heartbeat`**: Skipped in cms-charging

#### Consumer C: cms-billing-analytics `TelemetryEventConsumer`

| Class | `TelemetryEventConsumer` |
|--------|--------------------------|
| Location | `cms-billing-analytics/src/main/java/com/cstech/cms/messaging/TelemetryEventConsumer.java` |
| Type | `@Service` |
| Group ID | `cms-billing-analytics-group` |

**Processing Logic:**
- **`StatusNotification`**: Updates `ConnectorStatus` entity (`status`, `errorCode`, `vendorErrorCode`), recalculates charger state, publishes site health events
- **`Heartbeat`**: If charger state is `OFFLINE`, sets to `AVAILABLE` and publishes site health events

---

## Topic 4: `charger-connection-events`

**Producer:** cms-gateway  
**Consumers:** cms-core, cms-charging, cms-billing-analytics

### Producer Details

| Class | `OcppWebSocketHandler` |
|--------|------------------------|
| Location | `cms-gateway/src/main/java/com/cstech/cms/ocpp/websocket/OcppWebSocketHandler.java` |
| Type | `@Component` |

| Method | Key | Data Sent |
|--------|-----|-----------|
| `publishConnectionEvent(chargerId, companyId, eventType, reason)` | `chargerId` | Connection lifecycle event |

**Triggered on:**
- WebSocket connect → `eventType = CONNECTED`, `reason = Normal`
- WebSocket disconnect / transport error → `eventType = DISCONNECTED`, `reason = WebSocketDisconnect` or `WebSocketTransportError`

**Payload Structure:**

```json
{
  "chargerId": "String",
  "companyId": "Long (default 0L)",
  "eventType": "String (CONNECTED | DISCONNECTED)",
  "reason": "String (Normal | WebSocketDisconnect | WebSocketTransportError)",
  "timestamp": "String (ISO-8601 Instant)"
}
```

### Consumer Details

#### Consumer A: cms-core `OcppUplinkEventConsumer`

| Class | `OcppUplinkEventConsumer` |
|--------|---------------------------|
| Group ID | `cms-core-connection-group` |

**Processing Logic:**
- **`CONNECTED`**: Calls `chargerService.updateHeartbeat(chargerId)` to mark charger ONLINE
- **`DISCONNECTED`**: Calls `chargerService.markOffline(chargerId)` to mark charger and connectors OFFLINE/UNAVAILABLE

#### Consumer B: cms-charging `OcppUplinkEventConsumer`

| Class | `OcppUplinkEventConsumer` |
|--------|---------------------------|
| Group ID | `cms-charging-connection-group` |

**Processing Logic:**
- **`CONNECTED`**: No action (logged only)
- **`DISCONNECTED`**: Finds all active transactions for the charger → calls `transactionService.forceStopWithEnergyRecovery(tx, stopReason)` to auto-stop transactions

#### Consumer C: cms-billing-analytics `TelemetryEventConsumer`

| Class | `TelemetryEventConsumer` |
|--------|--------------------------|
| Group ID | `cms-billing-analytics-group` |

**Processing Logic:**
- **`CONNECTED`**: Updates charger state to `AVAILABLE` in analytics DB
- **`DISCONNECTED`**: Updates charger state to `OFFLINE` in analytics DB
- Publishes site health events after state change

---

## Topic 5: `dashboard-realtime-events`

**Producers:** cms-charging, cms-billing-analytics  
**Consumer:** cms-gateway

### Producer Details

#### Producer A: cms-charging `TransactionEventProducer`

| Class | `TransactionEventProducer` |
|--------|----------------------------|
| Method | `publishRawDashboardEvent(String key, String json)` |
| Key | Caller-supplied |

This produces raw dashboard event JSON strings. The caller supplies the raw JSON.

#### Producer B: cms-billing-analytics `AnalyticsWebSocketService`

| Class | `AnalyticsWebSocketService` |
|--------|-----------------------------|
| Location | `cms-billing-analytics/src/main/java/com/cstech/cms/service/AnalyticsWebSocketService.java` |
| Method | `broadcastEvent(companyId, siteId, DashboardRealtimeEvent event)` |
| Key | `siteId` or `companyId` (fallback when siteId is null) |

**Event Types Produced:**

| Method | EventType | Payload Content |
|--------|-----------|-----------------|
| `publishSiteHealthUpdate` | `SITE_HEALTH_CHANGED` | `siteId, siteName, status, totalChargers, available, occupied, faulted, offline, uptimePercentage, occupancyPercentage, healthScore, timestamp` |
| `publishHealthCardsUpdate` | `DASHBOARD_KPI_CHANGED` | `HealthCardsResponse` object |
| `publishHealthOverviewUpdate` | `SITE_TELEMETRY_CHANGED` | `HealthOverviewResponse` object |
| `publishAlertsSummaryUpdate` | `ALERT_SUMMARY_CHANGED` | `List<SiteAlertsSummaryResponse>` |

**Payload Structure (DashboardRealtimeEvent):**

```json
{
  "eventType": "DashboardEventType enum (ALERT, TRANSACTION, CHARGER_STATUS, CONNECTOR_STATUS, DASHBOARD_KPI_CHANGED, ALERT_SUMMARY_CHANGED, METER_VALUES_CHANGED, DASHBOARD_SNAPSHOT, SITE_TELEMETRY_CHANGED, SITE_HEALTH_CHANGED, etc.)",
  "companyId": "Long",
  "siteId": "Long (optional)",
  "chargerId": "String (optional)",
  "transactionId": "Integer (optional)",
  "timestamp": "LocalDateTime (ISO-8601)",
  "payload": "Object (varies by eventType)"
}
```

### Consumer Details

| Class | `DashboardEventConsumer` |
|--------|---------------------------|
| Location | `cms-gateway/src/main/java/com/cstech/cms/messaging/DashboardEventConsumer.java` |
| Type | `@Service` |
| Group ID | `cms-gateway-group` |

**Processing Logic:**
1. Deserializes message into `DashboardRealtimeEvent`
2. Calls `dashboardWebSocketHandler.sendToCompanyAndSuperAdmins(event.getCompanyId(), event)` to broadcast to connected dashboard WebSocket clients

---

## Topic 6: `core-asset-events`

**Producers:** None found in current codebase  
**Consumer:** cms-charging

### Consumer Details

| Class | `AssetEventConsumer` |
|--------|----------------------|
| Location | `cms-cms-charging/src/main/java/com/cstech/cms/messaging/AssetEventConsumer.java` |
| Type | `@Service` |
| Group ID | `cms-charging-asset-group` |

**Expected Payload Structure (based on consumer):**

```json
{
  "action": "String (CREATED | UPDATED | DELETED)",
  "entityType": "String (CHARGER | SITE)",
  "data": {
    "id": "String or Long (entity ID)",
    "companyId": "Long",
    "siteId": "Long (optional)",
    "capacityKw": "Double (optional)",
    "siteName": "String (for SITE)"
  }
}
```

**Processing Logic:**
- **`CHARGER` + `DELETED`**: Calls `chargerRepository.deleteById(chargerId)`
- **`CHARGER` + other actions**: Saves/replicates charger entity (id, companyId, siteId, capacityKw)
- **`SITE` + `DELETED`**: Calls `siteRepository.deleteById(siteId)`
- **`SITE` + other actions**: Saves/replicates site entity (id, companyId, siteName)

**Note:** According to architecture docs (`architecture_evolution_report.md`), this topic is supposed to be produced by `cms-core` when Chargers or Sites are created/updated/deleted, but no producer implementation was found in the current codebase. This topic may be pending implementation or was removed.

---

## Non-Kafka Messaging

### Redis Pub/Sub (cms-core)

| Class | `MultiLevelCache` |
|--------|-------------------|
| Location | `cms-core/src/main/java/com/cstech/cms/service/cache/MultiLevelCache.java` |
| Type | Cache invalidation via Redis pub/sub |

| Method | Redis Topic | Data Sent |
|--------|------------|-----------|
| `publishEvent(CacheMessage message)` | `syncTopic` | `CacheMessage(name, scopedKey)` for cache invalidation across instances |

**Triggered on:** `put`, `putIfAbsent`, `evict`, `evictIfPresent`, `clear`, `invalidate`

---

## DashboardEventType Enum — Detailed Breakdown

The `DashboardEventType` enum defines all real-time dashboard event categories. These events are sent via **Kafka topic `dashboard-realtime-events`** (except for local WebSocket broadcasts within the same service). The enum is defined in `cms-billing-analytics/src/main/java/com/cstech/cms/dto/dashboard/DashboardEventType.java` and is consistent across all services.

```java
public enum DashboardEventType {
    ALERT,
    TRANSACTION,
    CHARGER_STATUS,
    CONNECTOR_STATUS,
    DASHBOARD_KPI_CHANGED,
    ALERT_SUMMARY_CHANGED,
    METER_VALUES_CHANGED,
    DASHBOARD_SNAPSHOT,
    SITE_TELEMETRY_CHANGED,
    SITE_HEALTH_CHANGED,
    TRANSACTION_KPI_CHANGED,
    SITE_HEALTH_RANKING_CHANGED,
    SITE_INFRASTRUCTURE_CHANGED,
    SITE_DETAIL_CHANGED,
    OCPP_LOG
}
```

---

### ALERT

**Event Type:** `ALERT`  
**Sub-Types:** `ALERT_RAISED`, `ALERT_RESOLVED`  
**Producers:**  
- cms-core `ConnectorStatusServiceImpl` — when a connector transitions to/from `Faulted` status (lines 93-105 in `ConnectorStatusServiceImpl.java`).  
- cms-charging `AlertEventProducer` — when `MeterValueService` detects an alert condition (lines 304, 317, 330 in `MeterValueService.java`).  

**Data Payload:**  
```json
{
  "eventType": "ALERT",
  "subType": "ALERT_RAISED | ALERT_RESOLVED",
  "chargerId": "String",
  "connectorId": "Integer (optional)",
  "alertCode": "String (OCPP error code)",
  "message": "String (human-readable description)",
  "alertSeverity": "String (INFO | WARNING | CRITICAL)",
  "companyId": "Long",
  "siteId": "Long",
  "timestamp": "String (ISO-8601)"
}
```

**Consumer Action:**  
- cms-billing-analytics `AlertEventConsumer` saves the alert to DB and publishes `ALERT_SUMMARY_CHANGED` via `AnalyticsWebSocketService.publishAllSiteHealthEvents()`.  
- cms-gateway `DashboardEventConsumer` forwards to dashboard WebSocket clients.

---

### TRANSACTION

**Event Type:** `TRANSACTION`  
**Sub-Types:** `TRANSACTION_STARTED`, `TRANSACTION_STOPPED`  
**Producer:** cms-gateway `DashboardRealtimeService`  
**Location:** `cms-gateway/src/main/java/com/cstech/cms/service/DashboardRealtimeService.java`  
**Triggered By:** `OcppMessageRouter.handleCall()` on OCPP `StartTransaction` and `StopTransaction` actions.

**Data Payload:**  
```json
{
  "eventType": "TRANSACTION",
  "subType": "TRANSACTION_STARTED | TRANSACTION_STOPPED",
  "chargerId": "String",
  "connectorId": "Integer",
  "transactionId": "Integer",
  "companyId": "Long",
  "siteId": "Long",
  "timestamp": "String (ISO-8601)"
}
```

**Consumer Action:**  
- cms-gateway `DashboardEventConsumer` forwards to dashboard WebSocket clients via `DashboardWebSocketHandler.sendToCompanyAndSuperAdmins()`.

---

### CHARGER_STATUS

**Event Type:** `CHARGER_STATUS`  
**Sub-Types:** `CHARGER_STATE_CHANGED`, `HEARTBEAT`, `CHARGER_OFFLINE`, `CHARGER_REBOOT`  
**Producers:**  
1. cms-core `ChargerStateService` — on state transitions (`updateFromChargePoint`, `transition`, `forceTransition`, `recalculateFromConnectors`).  
   **Location:** `cms-core/src/main/java/com/cstech/cms/service/ChargerStateService.java`  
   Uses `DashboardEventUtility.createChargerEvent()` with `DashboardEventSubType.CHARGER_STATE_CHANGED`.  

2. cms-gateway `DashboardRealtimeService` — on WebSocket connect (`CONNECTED` → `HEARTBEAT`) and disconnect (`DISCONNECTED` → `CHARGER_OFFLINE`).  
   **Location:** `cms-gateway/src/main/java/com/cstech/cms/service/DashboardRealtimeService.java`  

**Data Payload (cms-core):**  
```json
{
  "eventType": "CHARGER_STATUS",
  "subType": "CHARGER_STATE_CHANGED",
  "chargerId": "String",
  "chargerState": "String (ChargerState enum)",
  "timestamp": "String (ISO-8601)"
}
```

**Data Payload (cms-gateway):**  
```json
{
  "eventType": "CHARGER_STATUS",
  "subType": "HEARTBEAT | CHARGER_OFFLINE",
  "chargerId": "String",
  "chargePointState": "String (state from OCPP)",
  "siteId": "Long",
  "timestamp": "String (ISO-8601)"
}
```

**Consumer Action:**  
- cms-gateway `DashboardEventConsumer` forwards to dashboard WebSocket clients.

---

### CONNECTOR_STATUS

**Event Type:** `CONNECTOR_STATUS`  
**Sub-Types:** `CONNECTOR_STATUS_CHANGED`, `CONNECTOR_FAULT_DETECTED`, `CONNECTOR_FAULT_CLEARED`, `CONNECTOR_METER_TAMPER_DETECTED`  
**Producers:**  
1. cms-core `ConnectorStatusServiceImpl` — on connector status update (`update()` method, line 88-90) and reset (`resetAllConnectors()`, line 151-153).  
   **Location:** `cms-core/src/main/java/com/cstech/cms/service/impl/ConnectorStatusServiceImpl.java`  
   Uses `DashboardEventUtility.createConnectorEvent()` with `DashboardEventSubType.CONNECTOR_STATUS_CHANGED`.  

2. cms-gateway `DashboardRealtimeService` — on OCPP `StatusNotification` action.  
   **Location:** `cms-gateway/src/main/java/com/cstech/cms/service/DashboardRealtimeService.java`  
   Published locally to WebSocket (NOT via Kafka).

**Data Payload (cms-core):**  
```json
{
  "eventType": "CONNECTOR_STATUS",
  "subType": "CONNECTOR_STATUS_CHANGED",
  "chargerId": "String",
  "connectorId": "Integer",
  "connectorStatus": "String (ConnectorOperationalStatus enum)",
  "errorCode": "String (OCPP error code)",
  "siteId": "Long",
  "timestamp": "String (ISO-8601)"
}
```

**Data Payload (cms-gateway):**  
```json
{
  "eventType": "CONNECTOR_STATUS",
  "subType": "CONNECTOR_STATUS_CHANGED",
  "chargerId": "String",
  "connectorId": "Integer",
  "connectorStatus": "String (e.g. Available, Occupied, Faulted)",
  "alertCode": "String (error code or empty)",
  "siteId": "Long",
  "timestamp": "String (ISO-8601)"
}
```

**Consumer Action:**  
- cms-gateway `DashboardEventConsumer` forwards to dashboard WebSocket clients.

---

### DASHBOARD_KPI_CHANGED

**Event Type:** `DASHBOARD_KPI_CHANGED`  
**Producer:** cms-billing-analytics `AnalyticsWebSocketService`  
**Location:** `cms-billing-analytics/src/main/java/com/cstech/cms/service/AnalyticsWebSocketService.java`  
**Triggered By:** `publishHealthCardsUpdate()` (line 123-140), which is called from `publishAllSiteHealthEvents()`.

**Data Payload:**  
```json
{
  "eventType": "DASHBOARD_KPI_CHANGED",
  "companyId": "Long",
  "siteId": "Long",
  "timestamp": "String (ISO-8601)",
  "payload": "HealthCardsResponse object (contains health card metrics)"
}
```

**Payload Content (`HealthCardsResponse`):**  
Contains aggregated KPI metrics for a site over a time window (default 30 days), including:
- `siteId`, `siteName`
- `healthScore`, `status` (HEALTHY/WARNING/CRITICAL)
- `totalChargers`, `available`, `occupied`, `faulted`, `offline`
- `uptimePercentage`, `occupancyPercentage`
- `totalEnergyKwh`, `totalRevenue`
- `activeAlerts`, `resolvedAlerts`
- Additional KPIs: `totalTransactions`, `avgSessionDurationMinutes`, `peakDemandKw`

**Consumer Action:**  
- cms-gateway `DashboardEventConsumer` → `DashboardWebSocketHandler.sendToCompanyAndSuperAdmins()` → WebSocket clients.

---

### ALERT_SUMMARY_CHANGED

**Event Type:** `ALERT_SUMMARY_CHANGED`  
**Producer:** cms-billing-analytics `AnalyticsWebSocketService`  
**Location:** `cms-billing-analytics/src/main/java/com/cstech/cms/service/AnalyticsWebSocketService.java`  
**Triggered By:** `publishAlertsSummaryUpdate()` (line 161-178), called from `publishAllSiteHealthEvents()`.

**Data Payload:**  
```json
{
  "eventType": "ALERT_SUMMARY_CHANGED",
  "companyId": "Long",
  "timestamp": "String (ISO-8601)",
  "payload": "[SiteAlertsSummaryResponse, ...] (list of site alert summaries)"
}
```

**Payload Content (`List<SiteAlertsSummaryResponse>`):**  
Each item contains:
- `siteId`, `siteName`
- `totalAlerts`
- `criticalAlerts`
- `warningAlerts`
- `infoAlerts`
- `resolvedAlerts`
- `activeAlerts`

**Consumer Action:**  
- cms-gateway `DashboardEventConsumer` → `DashboardWebSocketHandler.sendToCompanyAndSuperAdmins()` → WebSocket clients.

---

### METER_VALUES_CHANGED

**Event Type:** `METER_VALUES_CHANGED`  
**Status:** Defined in enum but **not currently produced** in the codebase.  
**Expected Behavior:** Would be triggered when real-time meter values are received from a charger via OCPP `MeterValues`.  
**Expected Producer:** cms-gateway `OcppMessageRouter` (in the `MeterValues` case, line 334-340). Currently, the `MeterValues` case only publishes to `ocpp-uplink` topic, not to `dashboard-realtime-events` with this event type.  

---

### DASHBOARD_SNAPSHOT

**Event Type:** `DASHBOARD_SNAPSHOT`  
**Status:** Defined in enum but **not currently produced** in the codebase.  
**Expected Behavior:** Would contain a full snapshot of dashboard data for initial load or major state refresh.

---

### SITE_TELEMETRY_CHANGED

**Event Type:** `SITE_TELEMETRY_CHANGED`  
**Producer:** cms-billing-analytics `AnalyticsWebSocketService`  
**Location:** `cms-billing-analytics/src/main/java/com/cstech/cms/service/AnalyticsWebSocketService.java`  
**Triggered By:** `publishHealthOverviewUpdate()` (line 142-159), called from `publishAllSiteHealthEvents()`.

**Data Payload:**  
```json
{
  "eventType": "SITE_TELEMETRY_CHANGED",
  "companyId": "Long",
  "siteId": "Long",
  "timestamp": "String (ISO-8601)",
  "payload": "HealthOverviewResponse object (site telemetry overview)"
}
```

**Payload Content (`HealthOverviewResponse`):**  
Contains site-level telemetry aggregation over a time window (default 30 days):
- `siteId`, `siteName`
- `totalEnergyKwh`, `totalRevenue`
- `totalTransactions`, `avgSessionDurationMinutes`
- `peakDemandKw`, `currentDemandKw`
- `co2SavedKg`
- `uptimePercentage`, `occupancyPercentage`
- `totalChargers`, `available`, `occupied`, `faulted`, `offline`

**Consumer Action:**  
- cms-gateway `DashboardEventConsumer` → `DashboardWebSocketHandler.sendToCompanyAndSuperAdmins()` → WebSocket clients.

---

### SITE_OVERVIEW_CHANGED

**Event Type:** `SITE_OVERVIEW_CHANGED`  
**Producer:** cms-billing-analytics `AnalyticsWebSocketService`  
**Location:** `cms-billing-analytics/src/main/java/com/cstech/cms/service/AnalyticsWebSocketService.java`  
**Triggered By:** Called from `publishAllSiteHealthEvents()` (line 66), which fires on transaction state changes, charger connections/disconnections, OCPP uplink events, and alert events.

**Scope:** Company-wide (all sites). Tenant security is applied — only chargers belonging to the `companyId` are included. The `siteId` in the event is always `null` since this is a company-wide aggregate.

**Data Payload (identical to `GET /api/v1/sites/telemetry/overview` → `SiteOverviewResponse`):**
```json
{
  "eventType": "SITE_OVERVIEW_CHANGED",
  "companyId": "Long",
  "siteId": null,
  "timestamp": "String (ISO-8601)",
  "payload": {
    "totalSites": "Long (total active sites in the company)",
    "totalChargers": "Long (all chargers across all sites)",
    "availableNow": "Long (chargers in AVAILABLE state)",
    "occupied": "Long (chargers with active transactions)",
    "faulted": "Long (chargers in FAULTED or PARTIALLY_FAULTED)",
    "offline": "Long (chargers in OFFLINE state)",
    "energyKwh": "Double (total energy consumed across all sites)",
    "revenue": "BigDecimal (total revenue across all sites)"
  }
}
```

**Tenant Security:** `TenantContext.setCurrentTenant(companyId)` is set at publish time. `SiteTelemetryService.getOverview()` applies `TenantSecurityUtil.currentCompanyIdOrFail()` and scopes all DB queries (charger count, transaction counts, revenue) to the company. Super admins see company-wide data.

**Consumer Action:**  
- cms-gateway `DashboardEventConsumer` → `DashboardWebSocketHandler.sendToCompanyAndSuperAdmins()` → WebSocket clients (all sessions subscribed to `DASHBOARD` topic).

---

### SITE_HEALTH_CHANGED

**Event Type:** `SITE_HEALTH_CHANGED`  
**Producer:** cms-billing-analytics `AnalyticsWebSocketService`  
**Location:** `cms-billing-analytics/src/main/java/com/cstech/cms/service/AnalyticsWebSocketService.java`  
**Triggered By:** `publishSiteHealthUpdate()` (line 71-121), called from `publishAllSiteHealthEvents()`.

**Data Payload:**  
```json
{
  "eventType": "SITE_HEALTH_CHANGED",
  "companyId": "Long",
  "siteId": "Long",
  "timestamp": "String (ISO-8601)",
  "payload": {
    "siteId": "Long",
    "siteName": "String",
    "status": "String (HEALTHY | WARNING | CRITICAL)",
    "totalChargers": "Long",
    "available": "Long",
    "occupied": "Long",
    "faulted": "Long",
    "offline": "Long",
    "uptimePercentage": "Double",
    "occupancyPercentage": "Double",
    "healthScore": "Double",
    "timestamp": "String (ISO-8601)"
  }
}
```

**Consumer Action:**  
- cms-gateway `DashboardEventConsumer` → `DashboardWebSocketHandler.sendToCompanyAndSuperAdmins()` → WebSocket clients.

---

### TRANSACTION_KPI_CHANGED

**Event Type:** `TRANSACTION_KPI_CHANGED`  
**Producer:** cms-charging `TransactionService`  
**Location:** `cms-charging/src/main/java/com/cstech/cms/service/TransactionService.java`  
**Triggered By:** `publishKpiUpdateEvent()` (line 636-668), called after a transaction is started (`TransactionService.start()`, line 141).

**Data Payload:**  
```json
{
  "eventType": "TRANSACTION_KPI_CHANGED",
  "companyId": "Long",
  "siteId": "Long (null for company-wide event)",
  "timestamp": "String (ISO-8601)",
  "payload": "TransactionKpiResponse object"
}
```

**Payload Content (`TransactionKpiResponse`):**  
Contains transaction KPIs aggregated over a time window (default 30 days):
- `companyId`, `siteId` (null for company-wide)
- `totalTransactions`
- `activeTransactions`
- `avgSessionDurationMinutes`
- `totalEnergyKwh`
- `totalRevenue`
- `peakDemandKw`
- `co2SavedKg`
- `completionRatePercentage`

**Consumer Action:**  
- Published via `transactionEventProducer.publishRawDashboardEvent(key, json)` to Kafka topic `dashboard-realtime-events`.  
- cms-gateway `DashboardEventConsumer` → `DashboardWebSocketHandler.sendToCompanyAndSuperAdmins()` → WebSocket clients.

---

### SITE_HEALTH_RANKING_CHANGED

**Event Type:** `SITE_HEALTH_RANKING_CHANGED`  
**Status:** Defined in enum but **not currently produced** in the codebase.  
**Expected Behavior:** Would contain ranked list of sites by health score.

---

### SITE_INFRASTRUCTURE_CHANGED

**Event Type:** `SITE_INFRASTRUCTURE_CHANGED`  
**Status:** Defined in enum but **not currently produced** in the codebase.  
**Expected Behavior:** Would contain structural changes to site infrastructure (e.g. charger additions/removals).

---

### SITE_DETAIL_CHANGED

**Event Type:** `SITE_DETAIL_CHANGED`  
**Status:** Defined in enum but **not currently produced** in the codebase.  
**Expected Behavior:** Would contain metadata changes for a site (name, address, capacity, etc.).

---

### OCPP_LOG

**Event Type:** `OCPP_LOG`  
**Status:** Defined in enum but **not currently produced** in the codebase.  
**Expected Behavior:** Would contain OCPP message logs for audit and debugging.

---

## Event Flow Diagram

```
cms-gateway (OCPP WebSocket)
    ├── publishes to: ocpp-uplink
    │       ├── cms-core (StatusNotification, Heartbeat)
    │       ├── cms-charging (MeterValues)
    │       └── cms-billing-analytics (StatusNotification, Heartbeat)
    │
    └── publishes to: charger-connection-events
            ├── cms-core (CONNECTED/DISCONNECTED)
            ├── cms-charging (DISCONNECTED → auto-stop transactions)
            └── cms-billing-analytics (CONNECTED/DISCONNECTED)

cms-charging
    ├── publishes to: transaction-events
    │       └── cms-billing-analytics (started/completed → generate bill, update KPI)
    │
    └── publishes to: alert-events
            └── cms-billing-analytics (persist alert, update site health)

cms-billing-analytics
    └── publishes to: dashboard-realtime-events
            ├── SITE_HEALTH_CHANGED (site-specific infrastructure)
            ├── DASHBOARD_KPI_CHANGED (health cards KPIs)
            ├── SITE_TELEMETRY_CHANGED (healthy overview)
            ├── SITE_OVERVIEW_CHANGED (company-wide overview: totalSites, totalChargers, available, occupied, faulted, offline, energyKwh, revenue)
            └── ALERT_SUMMARY_CHANGED (site alerts summary)

cms-core (planned)
    └── publishes to: core-asset-events (CHARGER/SITE changes)
            └── cms-charging (replicate local cache) [NO PRODUCER FOUND]
```

---

## Special Processing Patterns

1. **System Authentication**: All consumers that modify data authenticate a `system@cstech.ai` user with `ROLE_SUPER_ADMIN` authority to bypass tenant security checks.
2. **TenantContext**: Most consumers set `TenantContext` with `companyId` before processing and clear it in `finally` blocks.
3. **Site Health Broadcasting**: Multiple consumers call `analyticsWebSocketService.publishAllSiteHealthEvents(companyId, siteId)` after state changes, which fans out up to 4 dashboard events.
4. **Redelivery / Idempotency**: Consumers use `findByTransactionId()` / `findById()` with `orElseGet()` to handle redelivery gracefully.

---

## Event Producers by Service

| Service | Kafka Producer | Redis Pub/Sub |
|---------|---------------|---------------|
| cms-charging | `TransactionEventProducer`, `AlertEventProducer` | No |
| cms-gateway | `OcppWebSocketHandler`, `OcppMessageRouter` | No |
| cms-billing-analytics | `AnalyticsWebSocketService` | No |
| cms-core | None (consumer only) | `MultiLevelCache` |

---

## Event Consumers by Service

| Service | Consumers |
|---------|-----------|
| cms-core | `OcppUplinkEventConsumer` (ocpp-uplink, charger-connection-events) |
| cms-charging | `TransactionEventConsumer` (transaction-events), `AlertEventConsumer` (alert-events), `OcppUplinkEventConsumer` (ocpp-uplink, charger-connection-events), `AssetEventConsumer` (core-asset-events) |
| cms-gateway | `DashboardEventConsumer` (dashboard-realtime-events) |
| cms-billing-analytics | `TransactionEventConsumer` (transaction-events), `AlertEventConsumer` (alert-events), `TelemetryEventConsumer` (ocpp-uplink, charger-connection-events) |
| cms-gateway | `DashboardEventConsumer` (dashboard-realtime-events) |

---

*Last updated: 2026-07-24*
 