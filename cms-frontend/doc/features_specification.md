# CSTech Charging Management System (CSMS) — Feature & Functionality Specification

This document details the functional specifications, page layouts, telemetry parameters, and user capabilities for each section of the CSMS dashboard.

---

## 1. Site Overview Dashboard (`/sites`)
The landing portal for charge point operators to monitor the status, health, and energy usage across all charging locations.

### What is Displayed
*   **System Status Header**: Displays connection statuses, refresh controls, and a new site addition button.
*   **KPI Summary Metrics (SiteOverviewStateCards)**:
    *   *Total Sites*: Active managed physical locations.
    *   *Total Chargers*: Aggregate number of charging units across the network.
    *   *Energy Used (kWh)*: Total energy consumed across all locations.
    *   *Uptime (%)*: System-wide availability score.
*   **Geographic Map Widget (MapSiteOverview)**: Leaflet-based interactive map displaying site locations colored by their real-time state. Clicking a site pin opens a summary card showing energy draw and charger counts.
*   **Infrastructure Health and Telemetry Table (SiteInfrastructureTable)**:
    *   Lists all sites with columns: Site Name, Connected Chargers, Energy Flow (kW), Occupancy Rate (%), Status, and Health Score.
    *   Features dynamic filtering, page-size selection, and a text search bar.
*   **Energy Analytics (EnergyForecastCard)**:
    *   Supports dual display: **Historical Trend** (previous energy usage) and **Energy Forecast** (forward-looking ML-driven power predictions).
    *   Displays metrics like *Peak Consumption Day* and *Total Energy Consumption*.
*   **Site Health & Severity Alerts**:
    *   *Site Health Ranking*: Top sites ordered by health score.
    *   *Critical Alerts Card*: Live log of high-severity alerts.

### User Capabilities & Actions
*   **Date Range Filters**: Select a custom Start Date and End Date at the top-right to filter all telemetry, infrastructure lists, and energy forecast/trend data on the page.
*   **Add New Site**: Wizard dialog to create a new site by entering Name, Code, Type, Operator name, Address details, Timezone, Currency, and coordinates (Latitude/Longitude).
*   **Real-time WebSocket Sync**: If no date filter is active, the page operates in "Live Mode" and merges incoming WebSockets data to dynamically update site health, energy values, and charger counts without page reloads.

---

## 2. Site Detail Page (`/sites/:siteId`)
A deep-dive view into a specific location's performance, physical configuration, and connected assets.

### What is Displayed
*   **Header Overview**: Displays site status, active health score, and a quick "Edit Site" command button.
*   **Location & Info Panels (SiteLocation & SiteInformation)**: Coordinates, operational address, contact personnel details, assigned timezone, and active tariff rules.
*   **Granular KPIs (SiteDetailKPICards)**: Focuses on site-specific uptime, current occupancy, energy usage, and accumulated billing metrics.
*   **Analytics Charts (SiteDetailAnalytics)**: Displays hourly load curves, historical utilization rates, and active alert distributions.
*   **Integrated Charger Inventory (ChargerTable)**: Custom list of all physical chargers installed at the site, showing connector states, energy transfer (kWh), and connector type.
*   **Recent Transactions & Site Alarms**: Real-time side lists tracking recent charging events and active fault alerts at this specific location.

### User Capabilities & Actions
*   **Edit Site Details**: A dialog to modify address details, timezone, contact info, and coordinates.
*   **Time Period Filters**: Toggle between Today, 7 Days, 15 Days, and 30 Days to query historical stats, transactions, and site utilization metrics.
*   **Direct Asset Controls**: Users can click actions in the charger table to send OCPP reset codes, lock/unlock connectors, or start/stop a charging transaction remotely.
*   **Export Site Logs**: Ability to download a CSV export of all charger statuses and billing invoices for the selected site.

---

## 3. Charger Management (`/chargers`)
The operational console for provisioning, monitoring, and controlling physical EV charging stations.

### What is Displayed
*   **Asset Performance Cards**: Aggregate grid showing Online vs. Offline units, Charging/Active count, Available slots, and Faulted units.
*   **Charger List Grid (ChargerTable)**:
    *   Columns: Charger ID, Site Name, Model/Vendor, Connection Status (Online/Offline), Connectors (Status and Type), Current Power Draw (kW), and Charger Health Score.
*   **Multi-Param Filtering Panel**:
    *   Search bar matching Charger ID, Vendor, Model, or Location.
    *   Status filter dropdown (Online, Offline, Charging, Available, Faulted).
    *   Site health filters (All, Healthy, Warning, Critical).
    *   Vendor dropdown listing all active hardware vendors.

### User Capabilities & Actions
*   **Onboard Charger**: Open a wizard to register a new station. Details include Site, Charger ID, Vendor, Model, Connector configuration, Max Power capacity, Serial Number, and OCPP Version.
*   **Remote Operations (OCPP Commands)**:
    *   *Remote Start/Stop*: Force start or stop a charging transaction for a specific connector.
    *   *Soft/Hard Reset*: Remotely restart the charger's controller board.
    *   *Unlock Connector*: Force open a stuck cable lock on a specific port.
*   **Inspect Stream**: Quick action shortcut to navigate directly to the OCPP Log Stream filtered for that specific charger.
*   **Export Assets**: Click "Export CSV" to download a tabular log of all chargers matching the current filters.

---

## 4. OCPP Log Stream (`/ocpp-stream`)
The diagnostic log engine for engineers and support teams to audit communication traffic between chargers and the CSMS.

### What is Displayed
*   **Charger Navigator**: Dropdown to switch between active chargers.
*   **OCPP Message Feed**: Structured grid displaying log details:
    *   *Direction*: Incoming request (from Charger to Server) or Outgoing response (from Server to Charger).
    *   *Message Type*: OCPP action keys (e.g., `BootNotification`, `Heartbeat`, `StatusNotification`, `MeterValues`, `StartTransaction`, `StopTransaction`).
    *   *Payload Details*: Condensed preview of the transaction details or error codes.
    *   *Timestamps*: Precise UTC/IST transaction log times.
*   **Raw Payload Console**: Expandable code block for each message displaying the formatted raw JSON request/response payloads.
*   **MeterValues Detail View**: Clicking on a `MeterValues` log expands an inline telemetry sub-table visualizing the charge parameters: Time, Power (kW), Voltage (V), Current (A), State of Charge (SoC %), and Total Energy Delivered (Wh).

### User Capabilities & Actions
*   **Telemetry Filters**: Select specific message types (e.g. check only `MeterValues` and `StatusNotification` logs) or input a custom start/end date range to investigate diagnostic histories.
*   **Audit Export**: Download a detailed CSV export of raw OCPP traffic, including JSON payloads and timestamps, for secondary database audits.

---

## 5. Transactions Dashboard (`/billing`)
Tracks all charging session events across the network for bookkeeping and audit trails.

### What is Displayed
*   **Transaction Table**: 
    *   Columns: Transaction ID, Customer Name, Charger ID, Start Time, Stop Time, Total Energy (kWh), Duration (minutes), Billed Amount, and Status (Completed, In Progress, Stopped).
*   **Summary Indicators**: Top indicators calculating Total Sessions, Total Energy Discharged, Average Session Duration, and Completed Transactions.

### User Capabilities & Actions
*   **Search & Filters**: Search transactions by Customer name or Charger ID. Filter lists by status or custom date ranges.
*   **Remote Termination**: Force stop an active transaction that is stuck in progress.

---

## 6. Revenue & Billing (`/revenue`)
The financial reporting portal for invoicing, tariff tracking, and revenue generation.

### What is Displayed
*   **Revenue Analytics (BillingStatsCards)**:
    *   *Total Revenue*: Network revenue earned over the selected period.
    *   *Total Energy Billed*: Cumulative kWh of paid charging sessions.
    *   *Average Session Revenue*: Average dollar value per charging event.
    *   *Top Customer*: Top-paying user details.
*   **Revenue Trend Chart**: Line chart displaying daily revenue generation curves.
*   **Billing Ledger (BillingTable)**:
    *   Columns: Invoice ID, Session ID, Customer Name, Billed Date, Energy Used, Tariff Type, Status (Paid, Pending, Overdue), and Total Amount.

### User Capabilities & Actions
*   **Download Invoice**: Quick action link to export a professional PDF billing statement for any customer session.
*   **Export Ledger**: Export the billing history to a CSV file.
*   **Date & Status Filters**: Filter invoices by status (Paid, Unpaid, Pending) and custom start/end dates.

---

## 7. Alerts & Alarms (`/alerts`)
The network monitoring and fault response system.

### What is Displayed
*   **Alarm Severity Metrics**: Total Active Alarms, Critical Count, Warning Count, Resolved Count, and affected Chargers.
*   **Alert List Grouped by Sites (AlertSiteSection)**:
    *   Segments alerts under each site. Shows Charger ID, Alert Code (e.g., `HighTemperature`, `GroundFailure`), Severity (Critical, Warning), Billed Time, and Description.

### User Capabilities & Actions
*   **Resolve Alarm**: Click "Resolve" on any active alarm, input the resolution notes (e.g. "Technician dispatched, reset successful"), and submit. This updates the database and clears the alert.
*   **Real-time Alarm Stream**: Integrates WebSockets to pop up critical alerts as toast notifications instantly when a charger experiences a fault.

---

## 8. Customer Management (`/customers`)
Tracks RFID, mobile app users, and customer accounts.

### What is Displayed
*   **Customer Grid**: Lists customer profiles showing Name, Contact Info, Total Sessions, Wallet Balance, Status (Active, Suspended), and Registration Date.
*   **Customer Detail Drawer (CustomerDetailDrawer)**:
    *   Slides out from the right on customer click.
    *   Shows detailed profile statistics, accumulated sessions, wallet ledger, and historical invoice rows.

### User Capabilities & Actions
*   **Suspension Control**: Toggle customer status between Active and Suspended.
*   **Search**: Query customers by Name, Email, or Phone Number.
*   **Billing Audits**: Export invoices and billing ledgers directly from the customer's detail drawer.

---

## 9. Real-Time Telemetry & Monitoring System
This represents the background system powered by WebSockets that drives the dashboard's responsiveness.

### Capabilities & Operations
*   **Active Socket Connection**: Establishes a persistent bi-directional connection to the CSMS gateway.
*   **Dynamic Telemetry Merge**:
    *   *Uptime & Health*: Automatically updates individual charger health scores and status tags (e.g. changes status immediately if charger sends `StatusNotification`).
    *   *Live Session Events*: When a charging session starts, transaction counts increment, and site power draws update dynamically in the UI.
    *   *WebSocket Alerts*: Automatically routes critical fault codes to the top header bell and sounds/toasts active alerts instantly.
