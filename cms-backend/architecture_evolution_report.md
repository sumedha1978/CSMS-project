# CMS Architecture Evolution Report: Monolith to Microservices

This document provides a detailed comparison between the historical monolithic CMS (Charging Management System) and the newly implemented decoupled microservices architecture, highlighting schema distributions, interface contracts, data replication strategies, and operational impacts.

---

## 1. Architectural Blueprint Comparison

### Monolithic Architecture (Pre-Migration)
In the monolithic application, all business domains lived in a single codebase, ran as a single process, and shared a single database instance.

```mermaid
graph TD
    Charger[EV Charger] -- OCPP over WS --> MonolithApp[CMS Monolith Application]
    MonolithApp -- Local Java Calls --> CoreService[Core Asset Logic]
    MonolithApp -- Local Java Calls --> ChargingService[OCPP Transaction Logic]
    MonolithApp -- Local Java Calls --> BillingService[Tariff & Invoicing Logic]
    
    MonolithApp -- JDBC Connections --> SharedDB[Single Shared database: cms_monolith]
    
    subgraph SharedDB [Shared Database Tables]
        company
        users
        customers
        charger
        connector
        charging_transaction
        billing_records
        rfid_tag
        alerts
        tariff
        meter_value
    end
```

### Microservices Architecture (Post-Migration)
The system is divided into five specialized microservices and one shared library (`cms-common`), communicating over a hybrid protocol structure.

```mermaid
graph TD
    Charger[EV Charger] -- ws://host:8080/ws/ocpp/* --> APIGW[cms-api-gateway :8080]
    APIGW -- WebSocket Proxy --> GW[cms-gateway :8089]
    APIGW -- REST API Routing --> Core[cms-core :8087 / gRPC :9090]
    APIGW -- REST API Routing --> Chg[cms-charging :8088 / gRPC :9091]
    APIGW -- REST API Routing --> Bill[cms-billing-analytics :8090]

    %% gRPC Communication
    GW -- gRPC verifyChargerConnection --> Core
    GW -- gRPC processStart/StopTx --> Chg
    Chg -- gRPC authorizeRfid --> Core

    %% HTTP REST Inter-service
    Chg -- REST getSchedulesBySite --> Bill
    Bill -- REST getCustomerDetails --> Core

    %% Kafka Events
    GW -- ocpp-uplink & connection-events --> Kafka[Apache Kafka :9092]
    Chg -- transaction-events & alert-events --> Kafka

    %% DB Connections
    GW --> DB_GW[(cms_gateway DB)]
    Core --> DB_Core[(cms_core DB)]
    Chg --> DB_Chg[(cms_charging DB)]
    Bill --> DB_Bill[(cms_billing_analytics DB)]
    
    %% Kafka Consumption
    Kafka -.-> Chg
    Kafka -.-> Core
    Kafka -.-> Bill
```

---

## 2. Database Topology & Migration

The single monolithic database has been partitioned into four isolated databases to enforce domain boundaries and eliminate shared-database bottlenecks.

| Monolith Table | Microservice Target | Database Name | Relational Impact & Local Replication |
| :--- | :--- | :--- | :--- |
| `company`, `users`, `customers`, `rfid_tag`, `site`, `vehicle` | **`cms-core`** | `cms_core` | **Authoritative Master Data**: Maintained as the source of truth. Accessed by other services via gRPC/REST or replicated via Kafka. |
| `charger`, `connector` | **`cms-core`** | `cms_core` | **Master Asset Data**: Site/charger metadata exists here. Other databases maintain local replica caches. |
| `ocpp_command`, `ocpp_message_log` | **`cms-gateway`** | `cms_gateway` | **Transient Gateway State**: Holds WS connection states and logs. Kept separate to prevent high-volume logs from slowing business database. |
| `charging_transaction`, `meter_value` | **`cms-charging`** | `cms_charging` | **High-Frequency Telemetry**: Telemetry storage decoupled from Core to support massive write volumes. |
| `billing_records`, `alert`, `tariff`, `tariff_schedule` | **`cms-billing-analytics`** | `cms_billing_analytics` | **Financial & KPI Data**: Aggregated financial transactions and analytical metrics decoupled to run heavy reporting queries. |

```mermaid
graph TD
    subgraph Monolith [Monolithic Database: cms_monolith]
        T_company[company]
        T_users[users]
        T_customers[customers]
        T_rfid[rfid_tag]
        T_site[site]
        T_vehicle[vehicle]
        T_charger[charger]
        T_conn[connector]
        T_cmd[ocpp_command]
        T_msg[ocpp_message_log]
        T_tx[charging_transaction]
        T_meter[meter_value]
        T_bill[billing_records]
        T_alert[alert]
        T_tariff[tariff]
        T_sched[tariff_schedule]
    end

    subgraph Core [cms-core service]
        DB_core[(cms_core DB)]
    end
    subgraph Gateway [cms-gateway service]
        DB_gw[(cms_gateway DB)]
    end
    subgraph Charging [cms-charging service]
        DB_chg[(cms_charging DB)]
    end
    subgraph Billing [cms-billing-analytics service]
        DB_bill[(cms_billing_analytics DB)]
    end

    Monolith -- Split & Distribute Tables --> DB_core & DB_gw & DB_chg & DB_bill

    %% Mappings
    T_company & T_users & T_customers & T_rfid & T_site & T_vehicle & T_charger & T_conn -.-> DB_core
    T_cmd & T_msg -.-> DB_gw
    T_tx & T_meter -.-> DB_chg
    T_bill & T_alert & T_tariff & T_sched -.-> DB_bill
```

### Data Replication (Eventual Consistency)
To avoid synchronous database queries to `cms-core` during transaction processing:
1. **Asset Replication**: When a Charger or Site is created/updated/deleted in `cms-core`, it publishes an event to the `core-asset-events` topic.
2. **Local Caching**: `cms-charging` listens to this topic (via [AssetEventConsumer.java](file:///C:/Users/13212/Desktop/CMS_MICROSERVICES/cms-charging/src/main/java/com/cstech/cms/messaging/AssetEventConsumer.java)) and maintains a local replica of `charger` and `site` tables in `cms_charging` database.
3. **Decoupled Validation**: During charging transaction start/stop, `cms-charging` validates metadata against its *local* database tables instead of making blocking network calls.

---

## 3. Communication Patterns & API Update

| Interaction Type | Monolith Strategy | Microservice Strategy | Technical Rationale |
| :--- | :--- | :--- | :--- |
| **Charger Auth & WS Handshake** | WebSocket handler read DB directly. | Gateway intercepts connection, calls `cms-core` gRPC (`verifyChargerConnection`). | gRPC provides sub-millisecond response times, securing WebSocket handshakes without direct database access. |
| **Transaction Start/Stop** | Local Java method calls within same thread. | Gateway receives OCPP message, forwards synchronously via gRPC to `cms-charging` (`processStartTransaction`). | Ensures transaction states are verified and assigned unique IDs blocking-style to prevent double-charging or sequence gaps. |
| **Meter Value Storage** | Direct SQL writes to Timescale DB. | Gateway receives packet, publishes to Kafka (`ocpp-uplink`). `cms-charging` consumes asynchronously. | Prevents high-frequency charger telemetry writes from blocking the WebSocket gateway thread pool. |
| **Billing Generation** | Direct method call inside StopTransaction block. | `cms-charging` publishes to `transaction-events` topic upon transaction completion. | Asynchronous billing decoupling ensures chargers get immediate success responses without waiting for billing engines to apply tariffs. |

```mermaid
graph TD
    subgraph MonolithFlows [Monolith Architecture Flows]
        style MonolithFlows fill:#f9f9f9,stroke:#333,stroke-width:1px
        M_WS[WebSocket Conn] -->|1. Direct DB Query| M_DB[(Shared DB)]
        M_Tx[Start/Stop Transaction] -->|2. Local Call| M_Chg[Charging Service]
        M_Chg -->|3. Direct Write| M_DB
        M_Meter[Meter Values] -->|4. Direct Write| M_DB
        M_Stop[Stop Tx] -->|5. Local Call| M_Bill[Billing Service]
        M_Bill -->|6. Direct Write| M_DB
    end

    subgraph MicroserviceFlows [Microservice Architecture Flows]
        style MicroserviceFlows fill:#eef,stroke:#33f,stroke-width:1px
        MS_WS[WebSocket Conn] -->|1. WS Request| MS_APIGW[cms-api-gateway]
        MS_APIGW -->|2. WS Proxy| MS_GW[cms-gateway]
        MS_GW -->|3. gRPC Auth| MS_Core[cms-core]
        MS_Core -->|4. Read| DB_Core[(cms_core DB)]

        MS_Tx[Start/Stop Tx] -->|5. OCPP Request| MS_APIGW
        MS_APIGW -->|6. WS Proxy| MS_GW
        MS_GW -->|7. gRPC Process| MS_Chg[cms-charging]
        MS_Chg -->|8. Write Tx| DB_Chg[(cms_charging DB)]

        MS_Meter[Meter Values] -->|9. OCPP Request| MS_APIGW
        MS_APIGW -->|10. WS Proxy| MS_GW
        MS_GW -->|11. Publish ocpp-uplink| MS_Kafka[Apache Kafka]
        MS_Kafka -->|12. Consume & Save| MS_Chg

        MS_Chg -->|13. Publish transaction-events| MS_Kafka
        MS_Kafka -->|14. Consume & Invoice| MS_Bill[cms-billing-analytics]
    end
```

### Protobuf/gRPC Interface Contract Sample (`cms-common`)
gRPC contracts are centralized in `cms-common` and compiled to stubs for services:

```protobuf
// charger_auth.proto
service ChargerAuthService {
    rpc VerifyChargerConnection (VerifyChargerRequest) returns (VerifyChargerResponse);
    rpc AuthorizeRfid (AuthorizeRfidRequest) returns (AuthorizeRfidResponse);
}

// charging.proto
service ChargingGrpcService {
    rpc ProcessBootNotification (BootRequest) returns (BootResponse);
    rpc ProcessStartTransaction (StartTxRequest) returns (StartTxResponse);
    rpc ProcessStopTransaction (StopTxRequest) returns (StopTxResponse);
}
```

---

## 4. Multi-Level Caching Architecture

To support high throughput and eliminate repetitive database reads, `cms-core` utilizes a 2-level cache:
1. **L1 Cache (Local)**: Caffeine Cache local to each microservice instance (read latency `~1ms`).
2. **L2 Cache (Distributed)**: Redis cluster shared across replicas (read latency `~5-10ms`).

### Cache Synchronization Flow (Invalidation)
When an admin updates a charger or site configuration:
* The local Caffeine L1 cache is evicted on the handling instance.
* The shared Redis L2 cache is evicted.
* An eviction message is published on the Redis Pub/Sub channel `cms-cache-sync`.
* All other instances listen to this channel and evict their local L1 caches automatically, preventing stale reads.

---

## 5. Resiliency & Performance Assessment

### Positive Resiliency Updates
1. **Fault Isolation**: If the billing and analytics engine (`cms-billing-analytics`) encounters an out-of-memory error during a heavy report generation, the core charging engine (`cms-charging`) and charger gateway (`cms-gateway`) remain fully functional. Physical chargers can still connect and start/stop charging.
2. **IOPS Isolation**: Telemetry data ingestion (MeterValues) represents 90% of write traffic. In the monolith, this choked the database connection pool. In the microservices, telemetry writes hit `cms_charging` and are buffered by Kafka, leaving `cms_core` highly responsive for UI admins.
3. **Independent Scaling**: The `cms-gateway` can be scaled horizontally to terminate tens of thousands of WebSocket connections without scaling database-heavy services like Core or Billing.

### Operational Trade-Offs (Eventual Consistency)
1. **Data Sync Latency**: Assets modified in Core may take a few milliseconds to reflect in the Charging database. If an RFID is registered in Core, a charger starting a transaction immediately might experience a temporary validation delay.
2. **Key Microservice Status & Integrity**:
   * **Asynchronous Invoicing**: Resolved. `cms-billing-analytics` consumes completed transaction events from the `transaction-events` Kafka topic asynchronously to generate billing records.
   * **REST Dependencies**: `cms-billing-analytics` queries `cms-core` synchronously via REST client (`GET /api/customers/*`) to compile customer metadata for final invoicing.
