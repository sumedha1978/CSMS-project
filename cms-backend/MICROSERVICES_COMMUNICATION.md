# CMS Microservices Communication Documentation

This document describes the communication architecture, protocol specifications, data flows, and event-driven patterns between the CMS (Charging Management System) microservices.

---

## 1. System Components & Topology

The monolithic CMS has been refactored into a decentralized microservices architecture composed of five executable services and one shared library:

| Microservice | Port (HTTP/WS) | gRPC Port | Primary Database | Key Responsibilities |
| :--- | :--- | :--- | :--- | :--- |
| **`cms-api-gateway`** | `8080` | N/A | None | API Gateway routing (Spring Cloud Gateway). Routes all public HTTP APIs and charger WebSocket connections to downstream microservices. |
| **`cms-gateway`** | `8089` | N/A | `cms_gateway` (PostgreSQL) | WebSocket termination for physical chargers, raw OCPP message routing, authentication gatekeeper, connection-state events. |
| **`cms-core`** | `8087` | `9090` | `cms_core` (PostgreSQL) | Authoritative source of business entities (Companies, Sites, Chargers, RFID Tags, Users, Vehicles). Exposes gRPC security APIs. |
| **`cms-charging`** | `8088` | `9091` | `cms_charging` (PostgreSQL) | Core charging session state machine, OCPP transaction lifecycle processing (Start/Stop), local asset replication. |
| **`cms-billing-analytics`** | `8090` | N/A | `cms_billing_analytics` (PostgreSQL) | Tariff calculations, invoice generation, alerts history, KPIs, and operational analytics. |
| **`cms-common`** | N/A | N/A | N/A | Shared library containing `.proto` files, compiled gRPC stubs, and common DTO definitions. |

---

## 2. High-Level Communication Architecture

The system utilizes a hybrid communication model:
1. **API Routing Gateway**: `cms-api-gateway` acts as the single entry point, routing client REST calls and physical charger WebSocket connections to the correct service instances.
2. **gRPC (Synchronous)**: Used for low-latency, blocking requests (e.g., authentication, transaction validation, boot notification routing) where immediate, consistent responses are required.
3. **Apache Kafka (Asynchronous)**: Used for event-driven, non-blocking telemetry (e.g., meter values, connection status updates, transaction completed events, charger faults) to ensure gateway responsiveness.
4. **HTTP REST (Synchronous)**: Used for user-facing API requests, admin actions, and inter-service client queries (e.g., Billing fetching customer details from Core).
5. **Redis Pub/Sub (Asynchronous Invalidation)**: Channel (`cms-cache-sync`) used to invalidate local Caffeine L1 caches when L2 Redis caches are updated.


```mermaid
graph TD
    %% Define components
    Charger[EV Charger]
    Client[REST / Web Client]
    ApiGateway[cms-api-gateway :8080]
    Gateway[cms-gateway :8089]
    Core[cms-core :8087 / grpc :9090]
    Charging[cms-charging :8088 / grpc :9091]
    Billing[cms-billing-analytics :8090]
    Kafka[Apache Kafka :9092]
    Redis[Redis Cache :6379]

    %% Client / Physical layer connections
    Charger -- ws://host:8080/ws/ocpp/* --> ApiGateway
    Client -- http://host:8080/api/* --> ApiGateway
    ApiGateway -- WS proxy --> Gateway
    ApiGateway -- HTTP proxy --> Core
    ApiGateway -- HTTP proxy --> Charging
    ApiGateway -- HTTP proxy --> Billing

    %% Synchronous gRPC Communication
    Gateway -- gRPC ChargerAuthService --> Core
    Gateway -- gRPC ChargingGrpcService --> Charging
    Charging -- gRPC ChargerAuthService --> Core

    %% Synchronous HTTP REST Communication
    Billing -- REST Customer API --> Core

    %% Asynchronous Kafka Event flows
    Gateway -- Publish connection & ocpp uplink --> Kafka
    Kafka -- Consume connection & uplink events --> Core
    Kafka -- Consume connection & uplink events --> Charging
    Charging -- Publish completed tx & alerts --> Kafka
    Kafka -- Consume completed tx & alerts --> Billing

    %% Cache Synchronization
    Core -. Redis Pub/Sub Cache Sync .-> Redis
    Gateway -. Redis Pub/Sub Cache Sync .-> Redis
```

---

## 3. gRPC Contract Specifications (`cms-common`)

All gRPC interfaces are defined in the [cms-common](file:///C:/Users/13212/Desktop/CMS/cms-common) module and compiled into Java stubs.

### A. Charger Authentication Service
- **Proto File**: [charger_auth.proto](file:///C:/Users/13212/Desktop/CMS/cms-common/src/main/proto/charger_auth.proto)
- **Service Implementation**: [ChargerAuthServiceImpl.java](file:///C:/Users/13212/Desktop/CMS/cms-core/src/main/java/com/cstech/cms/grpc/ChargerAuthServiceImpl.java) on `cms-core`
- **Clients**: [OcppAuthInterceptor.java](file:///C:/Users/13212/Desktop/CMS/cms-gateway/src/main/java/com/cstech/cms/ocpp/websocket/OcppAuthInterceptor.java) on `cms-gateway`, [ChargingGrpcServiceImpl.java](file:///C:/Users/13212/Desktop/CMS/cms-charging/src/main/java/com/cstech/cms/grpc/ChargingGrpcServiceImpl.java) on `cms-charging`

```protobuf
service ChargerAuthService {
    // Validates WebSocket connection handshake tokens
    rpc VerifyChargerConnection (VerifyChargerRequest) returns (VerifyChargerResponse);
    // Verifies RFID tags against company bounds and status
    rpc AuthorizeRfid (AuthorizeRfidRequest) returns (AuthorizeRfidResponse);
}
```

* **VerifyChargerRequest**: `chargerId` (String), `authToken` (String)
* **VerifyChargerResponse**: `allowed` (Boolean), `companyId` (Int64), `status` (String - `ACCEPTED`, `UNAUTHORIZED`, `NOT_FOUND`)
* **AuthorizeRfidRequest**: `idTag` (String), `companyId` (Int64)
* **AuthorizeRfidResponse**: `status` (String - `Accepted`, `Blocked`, `Invalid`, `Expired`), `customerId` (Int64)

---

### B. Charging Operations Service
- **Proto File**: [charging.proto](file:///C:/Users/13212/Desktop/CMS/cms-common/src/main/proto/charging.proto)
- **Service Implementation**: [ChargingGrpcServiceImpl.java](file:///C:/Users/13212/Desktop/CMS/cms-charging/src/main/java/com/cstech/cms/grpc/ChargingGrpcServiceImpl.java) on `cms-charging`
- **Client**: [OcppMessageRouter.java](file:///C:/Users/13212/Desktop/CMS/cms-gateway/src/main/java/com/cstech/cms/ocpp/router/OcppMessageRouter.java) on `cms-gateway`

```protobuf
service ChargingGrpcService {
    // Validates BootNotification requests from new chargers
    rpc ProcessBootNotification (BootRequest) returns (BootResponse);
    // Registers a transaction start request
    rpc ProcessStartTransaction (StartTxRequest) returns (StartTxResponse);
    // Registers a transaction stop request
    rpc ProcessStopTransaction (StopTxRequest) returns (StopTxResponse);
}
```

* **BootRequest**: `chargerId` (String), `chargePointVendor` (String), `chargePointModel` (String), `firmwareVersion` (String), `chargePointSerialNumber` (String), `iccid` (String)
* **BootResponse**: `status` (String - `Accepted`, `Rejected`), `interval` (Int64), `currentTime` (String)
* **StartTxRequest**: `chargerId` (String), `connectorId` (Int32), `idTag` (String), `meterStart` (Int32), `timestamp` (String)
* **StartTxResponse**: `status` (String), `transactionId` (Int32)
* **StopTxRequest**: `chargerId` (String), `transactionId` (Int32), `meterStop` (Int32), `timestamp` (String), `reason` (String)
* **StopTxResponse**: `status` (String)

---

## 4. Kafka Event Broker Architecture

Kafka enables asynchronous decoupling of metrics, telemetry logs, and downstream side effects.

### A. Topics Inventory

| Topic Name | Key | Event Content | Producer | Consumer |
| :--- | :--- | :--- | :--- | :--- |
| **`charger-connection-events`** | `chargerId` | WebSocket connection state changes (`CONNECTED`, `DISCONNECTED`). | `cms-gateway` | `cms-core` (updates connectivity), `cms-charging` (disconnect cleanups), `cms-billing-analytics` (health/uptime metrics) |
| **`ocpp-uplink`** | `chargerId` | Forwarded non-blocking OCPP telemetry (`Heartbeat`, `StatusNotification`, `MeterValues`). | `cms-gateway` | `cms-core` (last heartbeat/connector status), `cms-charging` (transaction meter values sync), `cms-billing-analytics` (load analytics) |
| **`core-asset-events`** | `assetId` | Creation, update, or deletion of Chargers and Sites. | `cms-core` (Decoupled logs) | `cms-charging` (local DB cache replication listener) |
| **`transaction-events`** | `transactionId` | Lifecycle details of stopped/completed charging transactions. | `cms-charging` | `cms-billing-analytics` |
| **`alert-events`** | `chargerId` | Alerts raised due to faults or threshold violations. | `cms-charging` | `cms-billing-analytics` |

---

### B. Event Schema Payloads

#### 1. `charger-connection-events`
Published by [OcppWebSocketHandler.java](file:///C:/Users/13212/Desktop/CMS/cms-gateway/src/main/java/com/cstech/cms/ocpp/websocket/OcppWebSocketHandler.java#L123-L138):
```json
{
  "chargerId": "CP_001",
  "companyId": 12,
  "eventType": "CONNECTED", 
  "reason": "Normal",
  "timestamp": "2026-06-26T09:30:00.123Z"
}
```

#### 2. `ocpp-uplink`
Published by [OcppMessageRouter.java](file:///C:/Users/13212/Desktop/CMS/cms-gateway/src/main/java/com/cstech/cms/ocpp/router/OcppMessageRouter.java#L284-L298):
```json
{
  "chargerId": "CP_001",
  "companyId": 12,
  "eventType": "MeterValues",
  "payload": "{\"connectorId\":1,\"transactionId\":4022,\"meterValue\":[...]}",
  "timestamp": "2026-06-26T09:30:15.000Z"
}
```

#### 3. `core-asset-events`
Consumed by [AssetEventConsumer.java](file:///C:/Users/13212/Desktop/CMS/cms-charging/src/main/java/com/cstech/cms/messaging/AssetEventConsumer.java) to replicate metadata:
```json
{
  "action": "CREATE",
  "entityType": "CHARGER",
  "data": {
    "id": "CP_001",
    "companyId": 12,
    "siteId": 45,
    "capacityKw": 22.0
  }
}
```

#### 4. `transaction-events`
Published by [TransactionEventProducer.java](file:///C:/Users/13212/Desktop/CMS/cms-charging/src/main/java/com/cstech/cms/messaging/TransactionEventProducer.java):
```json
{
  "transactionId": 4022,
  "chargerId": "CP_001",
  "connectorId": 1,
  "companyId": 12,
  "siteId": 45,
  "idTag": "RFID_9988",
  "status": "COMPLETED",
  "startTime": "2026-06-26T08:00:00Z",
  "endTime": "2026-06-26T09:30:00Z",
  "totalEnergyWh": 33000.0
}
```

#### 5. `alert-events`
Published by [AlertEventProducer.java](file:///C:/Users/13212/Desktop/CMS/cms-charging/src/main/java/com/cstech/cms/messaging/AlertEventProducer.java):
```json
{
  "chargerId": "CP_001",
  "connectorId": 1,
  "transactionId": 4022,
  "type": "CONNECTOR_FAULTED",
  "severity": "CRITICAL",
  "message": "Connector 1 reported error code: OverCurrentFailure",
  "timestamp": "2026-06-26T09:20:10Z"
}
```

---

## 5. Sequence Walkthroughs

### A. Handshake and BootNotification Lifecycle

```mermaid
sequenceDiagram
    autonumber
    participant Charger as EV Charger
    participant API as cms-api-gateway
    participant GW as cms-gateway
    participant Core as cms-core (gRPC)
    participant Chg as cms-charging (gRPC)
    participant Kafka as Kafka

    %% Handshake Verification
    Charger->>API: WS request (/ws/ocpp/CP_001?token=xyz)
    API->>GW: Route /ws/ocpp/** to port :8089
    Note over GW: Intercepts beforeHandshake()
    GW->>Core: verifyChargerConnection(VerifyChargerRequest{CP_001, token: xyz})
    Core->>Core: Validate token in DB
    Core-->>GW: VerifyChargerResponse(Allowed: true, companyId: 12)
    GW-->>API: Handshake Approved
    API-->>Charger: WebSocket established
    GW->>Kafka: Publish "CONNECTED" to charger-connection-events

    %% BootNotification Route
    Charger->>API: OCPP CALL [2, "msg-01", "BootNotification", {...}]
    API->>GW: Forward WS Frame
    GW->>Chg: processBootNotification(BootRequest)
    Note over Chg: Check local cache DB
    Chg-->>GW: BootResponse(Accepted, interval: 60)
    GW-->>API: Forward Response
    API-->>Charger: OCPP RESULT [3, "msg-01", {"status": "Accepted", ...}]
```

### B. Authorization & StartTransaction Flow

```mermaid
sequenceDiagram
    autonumber
    participant Charger as EV Charger
    participant API as cms-api-gateway
    participant GW as cms-gateway
    participant Core as cms-core (gRPC)
    participant Chg as cms-charging (gRPC)

    %% Authorize RFID
    Charger->>API: OCPP CALL [2, "msg-02", "Authorize", {"idTag": "RFID_99"}]
    API->>GW: Forward WS Frame
    GW->>Core: authorizeRfid(AuthorizeRfidRequest{RFID_99, companyId: 12})
    Core->>Core: Validate RFID active status & expiration
    Core-->>GW: AuthorizeRfidResponse(Status: "Accepted", customerId: 440)
    GW-->>API: Forward Response
    API-->>Charger: OCPP RESULT [3, "msg-02", {"idTagInfo": {"status": "Accepted"}}]

    %% Start Transaction
    Charger->>API: OCPP CALL [2, "msg-03", "StartTransaction", {"connectorId": 1, "idTag": "RFID_99"}]
    API->>GW: Forward WS Frame
    GW->>Chg: processStartTransaction(StartTxRequest)
    
    %% Secondary verification from downstream charging service to core (direct gRPC)
    Chg->>Core: authorizeRfid(AuthorizeRfidRequest{RFID_99, companyId: 12})
    Core-->>Chg: AuthorizeRfidResponse(Status: "Accepted", customerId: 440)
    
    Chg->>Chg: Start transaction state machine (Save to DB, TxId: 4022)
    Chg-->>GW: StartTxResponse(Status: "Accepted", transactionId: 4022)
    GW-->>API: Forward Response
    API-->>Charger: OCPP RESULT [3, "msg-03", {"transactionId": 4022, ...}]
```

### C. StopTransaction, Billing, and Alerts Flow

```mermaid
sequenceDiagram
    autonumber
    participant Charger as EV Charger
    participant API as cms-api-gateway
    participant GW as cms-gateway
    participant Chg as cms-charging (gRPC)
    participant Kafka as Kafka
    participant Bill as cms-billing-analytics
    participant Core as cms-core (REST)

    Charger->>API: OCPP CALL [2, "msg-04", "StopTransaction", {"transactionId": 4022, "meterStop": 33000}]
    API->>GW: Forward WS Frame
    GW->>Chg: processStopTransaction(StopTxRequest)
    Chg->>Chg: Update transaction state in DB (STOPPED/COMPLETED)
    Chg->>Kafka: Publish completed event to transaction-events
    Chg-->>GW: StopTxResponse(Status: "Accepted")
    GW-->>API: Forward Response
    API-->>Charger: OCPP RESULT [3, "msg-04", {}]

    %% Billing processing Kafka event
    Note over Bill: Listens to transaction-events (Kafka)
    Bill->>Bill: trigger invoice generation for Tx: 4022
    Bill->>Core: GET /api/customers/440 (Fetch customer names/metadata)
    Core-->>Bill: CustomerResponse (John Doe, email, etc.)
    Bill->>Bill: Apply tariff models & write invoice record
```

---

## 6. Multi-Level Cache Synchronization Flow

To achieve sub-millisecond response times for frequent queries, `cms-core` and other services implement a 2-level caching architecture configured in [CacheConfig.java](file:///C:/Users/13212/Desktop/CMS/cms-core/src/main/java/com/cstech/cms/config/CacheConfig.java):

1. **L1 Cache (Local)**: Fast in-memory Caffeine Cache local to each container instance (hits take `~1ms`).
2. **L2 Cache (Distributed)**: Redis cluster shared across all instances (hits take `~5-10ms`).

### Invalidation Sync Flow:
To prevent stale reads in the local L1 caches across replica containers, Redis Pub/Sub broadcasts eviction messages.

```mermaid
sequenceDiagram
    autonumber
    participant API as Admin Client
    participant Core1 as cms-core (Replica 1)
    participant Redis as Redis (L2 Cache & Pub/Sub)
    participant Core2 as cms-core (Replica 2)

    API->>Core1: UPDATE /api/chargers/CP_001 (Change status)
    Core1->>Core1: Save to DB
    Core1->>Core1: Invalidate local Caffeine L1 cache
    Core1->>Redis: Invalidate Redis L2 cache
    Core1->>Redis: Publish CacheMessage("charger_cache", "CP_001") to topic 'cms-cache-sync'
    Redis-->>Core2: Deliver sync message to listener adapter
    Core2->>Core2: evict "CP_001" from local Caffeine L1 cache
    Note over Core2: Local cache is now clean. Next read will query Redis or Database.
```
