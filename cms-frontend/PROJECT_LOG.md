# Project Task & Decision Ledger (`PROJECT_LOG.md`)

This ledger tracks daily user directives, architectural decisions, UI theme/padding alignment standards, and API parameter conventions to prevent regressions and simplify merge conflict resolution.

---

## 2026-08-17

### 1. WebSocket Architecture Merge & Dynamic Pricing Integration (`dynamic-pricing-ui` → `websocket-implementation`)

**Scope & Strategy:** Merged WebSocket telemetry patching and dynamic pricing feature suite from `dynamic-pricing-ui` into `websocket-implementation`. Replaced HTTP polling (`setInterval`) with event-driven STOMP WebSocket topic updates.

**Key Technical Changes:**
1. **`HealthAnalyticsService.js`**: Fixed API parameter construction in `getHealthOverview`, `getTopIssues`, and `getUtilizationHeatmap`. Previously, when `options` object `{ startDate, endDate }` was passed as 2nd parameter without `siteId` inside it, `params.siteId` was omitted, causing `/api/analytics/health-overview` to execute without `siteId`. Added `params.siteId = siteId` fallback across all service calls.
2. **`useSiteHealthAnalytics.js`**: Added multi-layer fallbacks for `currentScore` (`overviewData?.healthScore ?? latestSnapshot?.healthScore ?? dailyAvgHealth ?? avgUptime`), ensuring the health score gauge displays real metrics even if health overview API is missing data.
3. **`src/contexts/WebSocketContext.jsx`**: Added `'healthScore'` and `'status'` to the preserved non-zero patch array during `SITE_TELEMETRY_CHANGED` events.
4. **`HealthOverviewCard.jsx`**: Dynamically mapped `gauge.pieData` slice colors to ensure Recharts renders exact score arc colors (green/amber/red).
5. **`SiteHealthAnalytics.jsx` & `SiteAnalyticsDashboard.jsx`**: Completely removed `triggerRestSync` REST refetch effects that previously fired background HTTP GET requests whenever WebSocket events arrived. Real-time updates now run strictly via React state STOMP overlays (`wsSiteTelemetry`, `wsSiteHealth`, `wsAlertSummary`, `wsChargers`) with 0 background HTTP REST polling.
3. **`src/components/features/ocpp/useOcppLogs.js`**: Removed `setInterval` HTTP polling timer in favor of STOMP WebSocket log streaming (`recentOcppLogs`).
3. **`src/services/dynamicPricingService.js`**: Ported complete Dynamic Pricing REST & WebSocket integration service.
4. **`src/components/features/dynamicPricing/*`**: Ported complete Dynamic Pricing UI component suite (`PricingDashboard`, `PricingAnalytics`, `PlansList`, `TimeSlotsManager`, `SurgeRulesEngine`, `CampaignsManager`, `ScopeAssignments`, `PricingSimulator`, `AuditLogsView`).
5. **`src/App.jsx` & `src/config/constants.js`**: Added lazy `/dynamic-pricing/*` route and dynamic pricing navigation items in sidebar.

**Verification:**
- ✅ `npm run build`: 13,135 modules transformed, 0 errors.
- ✅ `npm run test:run`: 25/25 test suites passed (317/317 unit tests).
- ✅ `git commit`: Committed as `d3ae327`.

---

### 2. Merge Conflict Resolution (`uat-microservices` → `websocket-implementation`)

**Scope & Strategy:** Resolved 10 unmerged files between `uat-microservices` and `websocket-implementation`. Preserved live WebSocket overlays, status string normalization (`'GOOD'`, `'EXCELLENT'`), race condition protection via `fetchVersionRef`, and standardized `downloadCsvBlob()` utility while integrating explicit `startDate` & `endDate` date-range filtering.

**Key File Decisions:**
1. **`package.json` & `package-lock.json`**: Retained `"remark-gfm": "^4.0.1"` for ChatBot markdown rendering and `"ws": "^8.21.3"`.
2. **`AppLayout.jsx`**: Preserved topbar `SiteSelector` condition hiding dropdown on `/analytics` and `/billing-intelligence`.
3. **`useSiteHealthAnalytics.js`**: Updated signature to accept `(siteId, startDateOrRange, endDateParam)` supporting both explicit dates and relative range strings. Retained cached site info and `refetchGaugeAndTrend`.
4. **`SiteAnalyticsDashboard.jsx`**: Integrated `startDate` and `endDate` date pickers with `currentRangeInDays` calculation and `fetchVersionRef` stale API response guard.
5. **`SiteHealthAnalytics.jsx`**: Integrated date range pickers, preserved status normalization (`'GOOD'`, `'EXCELLENT'` → `'Healthy'`), live offline/faulted issues prepending, and `refetchGaugeAndTrend` on REST sync.
6. **`AlertsBySite.jsx`**: Supported parent pre-merged `data` and `range`/`startDate`/`endDate` props with `wsAlertSummary` overlays.
7. **`SiteHealthDistribution.jsx`**: Supported `siteId`, `startDate`, `endDate`, and `range` props with `mergeCompanyKPI` overlays for live mode.
8. **`TransactionAnalyticsCharts.jsx`**: Retained modular container architecture (`TransactionEnergyConsumptionCard`, `TransactionStatusDistributionCard`) while passing date range props.
9. **`TransactionsDashboard.jsx`**: Retained `SiteSelector` in topbar, site-scoped WebSocket overlays (`wsSiteTransactionKPI`), ISO date formatting, and standardized `downloadCsvBlob()`.

**Verification:**
- ✅ `npm run build`: 13,133 modules transformed, clean production build in 27.87s.
- ✅ `npm run test:run`: 16/16 test suites passed (316/316 unit tests).
- ✅ `git commit`: Successfully committed merge resolution as `229ca02`.

---

## 2026-08-12

### 1. Site Health Analytics — WebSocket Data Mismatch Investigation & Fixes

**Investigation scope:** Full-page audit of all 8 components on Site Health Analytics against 9,478 recorded WebSocket frames. Identified 4 confirmed bugs.

**BUG 1 (High) — Gauge status label mismatch — FIXED**
- Backend sends `'GOOD'` and `'EXCELLENT'` via `SITE_TELEMETRY_CHANGED` (36% of frames). `liveGauge` memo only handled `'HEALTHY'` — both fell through to Critical red.
- **Fix:** Normalize `['HEALTHY', 'GOOD', 'EXCELLENT']` → `'Healthy'` before color computation. `SiteHealthAnalytics.jsx` L107–112.

**BUG 2 (Medium) — RecommendationsDialog passed stale REST gauge — FIXED**
- Dialog prop was `gauge={gauge}` (raw REST) instead of `gauge={effectiveGauge}` (WS-enhanced). Bullet dot color and "excellent" banner threshold were stale.
- **Fix:** `gauge={effectiveGauge}`. `SiteHealthAnalytics.jsx` L400.

**BUG 3 (Medium) — Live issues wholesale replaced REST issues — FIXED**
- `liveIssues ?? issues` replaced the entire detailed backend top-issues list when any charger went offline/faulted in live mode.
- **Fix:** Prepend merge `[...liveIssues, ...issues].slice(0, 10)`. `SiteHealthAnalytics.jsx` L169–171.

**BUG 4 (Low) — triggerRestSync missing gauge + dualLine refetch — FIXED**
- Gauge and Revenue vs Health chart were never re-fetched on WS events; completely stale in 7D/15D/30D ranges.
- **Fix:** New `refetchGaugeAndTrend` callback in `useSiteHealthAnalytics.js` (L819–885); wired into `triggerRestSync` effect in `SiteHealthAnalytics.jsx` L72, L189–195.

**Build:** ✅ `npm run build` — 12,833 modules, 0 errors.

---

### 2. Revenue Intelligence — WebSocket Not Connected (Root Cause + Fix)

**Root Cause Investigation:**
- `scripts/websocket-data.json` is generated by `scripts/capture-websocket.js`, which opens THREE WebSocket connections: `/ws/dashboard`, `/ws/analytics`, `/ws/billing-intelligence`. This is a **dev recording tool** only.
- The production React app (`WebSocketContext.jsx`) only ever opened ONE socket: `VITE_WS_URL` = `/ws/dashboard`.
- All 4 billing intelligence event types (`BILLING_SUMMARY_UPDATED`, `SITE_REVENUE_SHARE_UPDATED`, `HIERARCHY_TREE_UPDATED`, `HIERARCHY_DETAILS_UPDATED`) arrive exclusively from `/ws/billing-intelligence`. The client never connected to it → `wsRevenueSummary`, `wsSiteRevenueShare`, `wsHierarchyTree`, `wsHierarchyDetails` were permanently `null`.

**Fix — Added second WebSocket connection for `/ws/billing-intelligence`:**
- `.env`: Added `VITE_WS_BILLING_URL=ws://172.25.10.247:18080/ws/billing-intelligence`
- `src/config/api.config.js`: Exposed `billingWebsocketUrl` from env.
- `WebSocketContext.jsx`:
  - Extracted `extractPayload` and `dispatchParsed` as shared `useCallback` helpers (eliminates duplication across both sockets).
  - Added `billingSocketRef`, `billingReconnectTimeoutRef`, `billingReconnectAttemptsRef` refs.
  - Added `connectBilling()` callback: opens `/ws/billing-intelligence`, routes all incoming frames through the same `dispatchParsed → handleMessage` pipeline. Includes same exponential-backoff auto-reconnect pattern as the dashboard socket.
  - Mount effect now calls both `connect()` and `connectBilling()`. Unmount cleanup closes both.
  - `disconnect()` now closes both sockets and clears both reconnect timers.
  - Added `billingConnectionStatus` to context value for debugging.

**Build:** ✅ `npm run build` — 0 errors, built in 27.11s.

---

### 3. Revenue Intelligence — Global Page: Remove Site Selector & Company-Wide WS Gate

**Problem:**
- The global `SiteSelector` in the top nav bar was still visible on `/billing-intelligence`, causing user confusion (showed "Delhi EV Center" while page data was actually company-wide).
- The `/ws/billing-intelligence` backend emits frames **scoped to a specific site** (with `siteId` in the payload envelope). These were overwriting the company-wide REST summary data with single-site data, causing `Total Sites: 1`, single performer, 100% location share, etc.

**User Directive:** Remove the site selector from the top nav on this page. Show global/company-wide data only — top performer, lowest performer, and full hierarchy across all sites.

**Fix — 5 files changed:**

1. **`AppLayout.jsx`** (L528): Added `!location.pathname.startsWith("/billing-intelligence")` to the `SiteSelector` render condition. Same pattern already used for `/analytics`.

2. **`BillingIntelligence.jsx`** (L53–58): `effectiveSummary` memo now checks `isCompanyWide = !wsRevenueSummary?.siteId`. Only applies WS overlay when the backend pushes a company-wide (no-siteId) frame. Site-scoped WS frames fall back to REST data.

3. **`RevenueShareCard.jsx`** (L34–39): Same `isCompanyWide` gate on `effectiveShareData` memo.

4. **`HierarchyTree.jsx`** (L73–79): Same `isCompanyWide` gate on `effectiveTree` memo.

5. **`RevenueTable.jsx`** (L129–146): Same `isCompanyWide` gate on `effectiveApiRows` memo.

**Design Decision:** When backend eventually sends company-wide pushes (no `siteId`), all 4 WS overlays will automatically activate. No further code changes required.


## 2026-07-21


### 1. UI Theme & Padding Alignment (`uat-microservices`)
- **Padding Restoration**: Restored container padding and responsive layout guidelines from `uat-microservices` branch across `AppLayout.jsx`, `SiteOverview.jsx`, `SiteHealthAnalytics.jsx`, and `TransactionsDashboard.jsx`.
- **Branch Merge Resolution**: Resolved `uat-microservices` merge conflicts in `websocket-implementation`, preserving WebSocket live data overlays while setting REST pagination defaults (`size=6`) and responsive sparkline fallbacks.

---

## 2026-07-22

### 1. Site Health Analytics Math & Animation
- **Center Donut Percentage Math**: Fixed `SiteHealthDistribution.jsx` center display to calculate Healthy Sites ratio: $\frac{\text{Healthy Sites}}{\text{Total Sites}} \times 100$.
- **Recharts Stuttering Fix**: Disabled `isAnimationActive={false}` on live WebSocket streaming charts to prevent chart entry animation resets on every incoming message.
- **Top Issues Footer**: Restored MUI `TablePagination` (`Rows per page`, range `1-3 of X`) matching `uat-microservices`.

### 2. Theme & Padding Synchronization (`uat-microservices`)
- **Theme Tokens**: Restored slate color tokens, card borders, scrollbars, and button overrides in `src/theme.js`.
- **Topbar & Layout**: Restored layout container styling (`#f8fafc` background) in `AppLayout.jsx`.
- **Per-Page Padding Standards**:
  - Main Dashboard: `p: 3` (`gap: 3`)
  - Site Overview: `p: { xs: 2, md: 3 }` (`gap: 2`)
  - Site Health Analytics: `p: { xs: 1, sm: 2, md: 2 }` (`gap: 2`)
  - Site Detail Analytics: `p: { xs: 1.5, sm: 2.5, md: 3 }` (`gap: 2, mb: 3`)
  - Transactions Dashboard: `p: 3` (`gap: 2`)
  - Chargers & Billing: `p: 3` (`gap: 2.5`)

### 3. All Sites Performance Table Search
- **Debounced REST API Search**: Added 500ms debounced search sending `keyword` directly to `POST /api/v1/sites/telemetry/infrastructure`.
- **Component-Scoped Reloading**: Isolated search loading to `tableLoading` state so typing in the search box reloads only the `AllSitesPerformance` table, leaving the rest of the dashboard static.

### 4. Utilization Heatmap Y-Axis
- **Label Padding**: Increased `yaxis.labels.minWidth` (70px) and `grid.padding.left` (30px) in `UtilizationHeatmapCard.jsx` to prevent Y-axis time label truncation (`12 AM`, `4 AM`, `8 AM`, `12 PM`, `4 PM`, `8 PM`).

---

## 2026-07-23

### 1. Topbar Navigation
- **SiteSelector Removal**: Excluded `SiteSelector` dropdown from topbar when navigating to `/analytics` or `/analytics/site/:siteId` in `AppLayout.jsx`.

### 2. KPI Cards Percentage Change Integration
- **Health Cards API Integration**: Consumed `uptimeChange`, `utilizationChange`, `revenueChange`, and `energyChange` from `/api/analytics/health-cards` response in `useSiteHealthAnalytics.js`.
- **Dynamic Change Indicators**: Updated `KPICards.jsx` to render direction arrows (`↑` / `↓`) and percentages from API data, with `getRangeText(range)` formatting labels as `vs Last 15 Days`.

### 3. Hourly Health Score Trend for Today Filter
- **24-Hour Hourly Grouping**: Updated `groupSnapshotsByDate` and `processBilling` in `useSiteHealthAnalytics.js` so that when `Today` / `1D` (`days <= 1`) is selected, snapshot telemetry is grouped by hour of the day (24 hours: `12 AM` to `11 PM`) instead of averaging all daily snapshots into 1 single date point.
- **Chart Formatting**: Updated `HealthTrendChart.jsx` and `RevenueVsHealthChart.jsx` to render hourly timelines for `Today` with interval spacing and clear "Hourly health rating for Today" titles.

---

## 2026-07-24

### 1. WebSocket Engine Upgrade & 3-Tier Envelope Unwrapping
- **3-Tier Payload Unwrapping**: Updated `socket.onmessage` in `WebSocketContext.jsx` to unwrap 3-tier nested message envelopes (`parsed.payload` + `parsed.payload.payload`), preserving outer header metadata (`eventType`, `siteId`, `chargerId`) while flattening inner event properties into `handleMessage(payloadData)`.
- **Inner Array Preservation**: Added `innerArray` property detection so array payloads (such as `ALERT_SUMMARY_CHANGED`) preserve array iteration methods without turning into numeric object keys.
- **Coverage for All 8 Event Types**:
  - `SITE_HEALTH_CHANGED`: Updates live per-site health scores (`wsSiteHealth[siteId]`).
  - `ALERT_SUMMARY_CHANGED`: Iterates array payload and updates per-site active/critical alert counts (`wsAlertSummary[siteId]`).
  - `SITE_TELEMETRY_CHANGED`: Updates per-site telemetry (`wsSiteTelemetry[siteId]`).
  - `DASHBOARD_KPI_CHANGED`: Updates live company-wide KPI summary (`wsDashboardKPI`).
  - `TRANSACTION_KPI_CHANGED`: Updates live transaction metrics (`wsTransactionKPI`).
  - `CHARGER_STATUS` / `CONNECTOR_STATUS` / `TRANSACTION`: Extracts nested `subType`, `chargerState`, `connectorStatus`, `connectorId`.
- **Context Export & Component Integration**: Exported `wsDashboardKPI`, `wsTransactionKPI`, `wsSiteTelemetry`, `wsSiteHealth`, `wsAlertSummary` in `WebSocketContext.Provider`. Integrated states into `SiteAnalyticsStateCards.jsx`, `SiteHealthAnalytics.jsx`, and `TransactionsDashboard.jsx`.

### 2. Event-Driven Sync & Robust WebSocket Overrides for Site Health Analytics
- **Event-Driven REST Sync (`triggerRestSync`)**: Subscribed `useSiteHealthAnalytics.js` and `SiteAnalyticsDashboard.jsx` to `triggerRestSync` counter from `useGlobalWebSocket()`. Whenever transactions, alerts, or telemetry update on the backend, the analytics pages automatically re-fetch REST data.
- **Robust Key Resolver (`getWsValue`)**: Added `getWsValue` helper in `SiteHealthAnalytics.jsx` to seamlessly match numerical site IDs (`3`) and string site IDs (`"3"`), ensuring live gauge, alert summary, utilization, and live issues update instantly without type mismatch.

### 3. Site Health Analytics — Flickering & Wrong Data Fixes
- **Root Cause #1+2 (Skeleton Flash)**: `useSiteHealthAnalytics.js` had a `triggerRestSync → fetchData()` useEffect that called the full 10-API fetch and set `loading: true` on every WebSocket event (heartbeats, telemetry, KPIs = ~1,300+ events/session). **Fix**: Removed `triggerRestSync` and `useGlobalWebSocket` from the hook entirely. REST sync is now handled at the component layer with lightweight partial re-fetchers (`refetchAlertsAndIssues`, `refetchBillingAndEnergy`) that never trigger loading skeleton.
- **Root Cause #3 (False 100% Health Gauge)**: `HEARTBEAT` inner payload has no `chargerState` field, so charger `state` stayed `null`. `liveGauge` counted null-state chargers as available (faulted=0, offline=0 → 100% score). **Fix**: Default HEARTBEAT to `state = 'AVAILABLE'` in `WebSocketContext.jsx` and filter out `state === null` chargers in `liveGauge` calculation, returning `null` (fall back to REST gauge) if no known-state chargers yet.
- **Root Cause #4 (Wrong Site Data Flash)**: `activeSiteId = selectedSiteId || urlSiteId` used stale context value on first render if navigation was in progress. **Fix**: Flipped to `urlSiteId || selectedSiteId` — URL param is now the authoritative source.

---

## 2026-07-27

### 1. WebSocket Site Health Object Normalization
- **State Shape Preservation**: Fixed `DASHBOARD_SNAPSHOT`, `SITE_HEALTH_RANKING_CHANGED`, and `SITE_INFRASTRUCTURE_CHANGED` handlers in `WebSocketContext.jsx` to preserve `{ siteId, healthScore, status }` object structure in `wsSiteHealth` rather than overwriting objects with primitive health score numbers.
- **Import Cleanup**: Removed unused `chargerService` import in `WebSocketContext.jsx`.

### 2. OCPP Log Stream JSON Array Payload DTO Fix
- **Jackson Deserialization Exception**: Fixed Spring Boot backend `OcppMessageLogFilterRequest` deserialization crash when `messageType` was passed as a single string (`"BootNotification"`). Updated `payload.messageType` and `payload.messageTypes` in `useOcppLogs.js` to format array payloads (`["BootNotification"]`).

### 3. Site Health Analytics Load Time & Hourly Formatting
- **Redundant Bill Fetch Removal**: Removed heavy `fetchBillingForSite` call (`GET /api/billing/site/:id/all`) from `useSiteHealthAnalytics.js`. Total revenue is now read directly from pre-aggregated `health-cards` response.
- **Hourly Range Datapoints (`days=0`)**: Updated `RevenueVsHealthScore.jsx`, `RevenueVsHealthChart.jsx`, and `useSiteHealthAnalytics.js` to send `days: 0` explicitly for Today filter to receive 24-hour hourly datapoints from `/api/analytics/health-vs-revenue`.
- **Hourly X-Axis Labels**: Formatted `RevenueVsHealthChart.jsx` X-axis ticks as 12-hour AM/PM labels (`12 AM`, `1 AM`, `2 AM` ... `11 PM`) with `interval={0}` and `-45` degree diagonal orientation. Fixed negative bottom margin (`bottom: 0`) that was clipping the X-axis out of card bounds.
- **Utilization Heatmap `days=0` Fix**: Updated `transformHeatmapData` in `useSiteHealthAnalytics.js` to set `effectiveDays = Math.max(1, days)`, preventing `days - 1` from becoming `-1` and rendering an empty 0-column matrix.

---

## 2026-07-28

### 1. `useEffect` & Component Re-render Audit
- **Unused `setMounted` 100ms Timers**: Removed dummy `mounted` state and 100ms `setTimeout` `useEffect` hooks in `SiteHealthGauge.jsx`, `ChargerUtilization.jsx`, and `EnergyConsumptionAreaChart.jsx` that caused delayed extra re-renders.
- **Duplicate API Call Loop**: Consolidated `fetchData` in `SiteAnalyticsDashboard.jsx` to include `debouncedSearch` in callback dependencies, eliminating parallel search `useEffect` duplicate API calls on filter change.

### 2. Loading Screen UX Improvement
- **Removed Double Loading Screens**: Removed 80vh full-screen `CircularProgress` indicator from `SiteAnalyticsDashboard.jsx` and updated deferred component `Suspense` fallbacks to smooth `<Skeleton>` cards.
- **Non-blocking Route Transitions**: Updated lazy-route `PageLoader` in `App.jsx` from full-screen `CircularProgress` to a top slim `<LinearProgress>` bar to prevent disruptive full-screen spinners on navigation.

### 3. All Sites Performance Direct WebSocket Field Consumption
- **Zero Frontend Calculation Load**: Updated `AllSitesPerformance.jsx` to directly consume pre-computed fields (`healthScore`, `uptimePercentage`, `occupancyPercentage`, `status`, `activeCount`) from `wsSiteHealth` & `wsAlertSummary` WebSocket payloads (as reference in `scripts/websocket-data.json`), eliminating client-side loop calculations.

---

## 2026-08-03

### 1. Multi-Endpoint & 13-Payload WebSocket Analysis
- **Exhaustive Log Audit**: Audited `scripts/websocket-data.json` and updated `Downloads/websocket-data.json` (12,640 records across 4 endpoints: `/ws/dashboard`, `/ws/analytics`, `/ws/billing-intelligence`, `/ws/tree`).
- **Explicit `eventType` Support**: Added explicit handler support in `WebSocketContext.jsx` for backend payload tags: `DASHBOARD_KPI_CHANGED`, `COMPANY_KPI_CHANGED`, `COMPANY_HEALTH_CHANGED`, `COMPANY_TELEMETRY_CHANGED`, `SITE_OVERVIEW_CHANGED`, `SITE_TELEMETRY_CHANGED`, `SITE_HEALTH_CHANGED`, `TRANSACTION_KPI_CHANGED`, `ALERT_SUMMARY_CHANGED`, `REVENUE_SUMMARY`, `SITE_REVENUE_SHARE`, `HIERARCHY_TREE`, `HIERARCHY_DETAILS`.
- **Smart Key-Signature Detector Fallback**: Implemented fallback detector in `WebSocketContext.jsx` (`if (!eventType)`) for un-typed raw JSON telemetry objects, preventing dropped frames.

### 2. Live Alerts Dashboard WebSocket Overlay
- **`AlertsDashboard.jsx` Live Overlay**: Wired `wsAlertSummary` state into `AlertsDashboard.jsx` via `mergedStats` memoized state. Critical, Warning, and Active alert KPI cards now update in real-time on `ALERT_SUMMARY_CHANGED` WebSocket events without waiting for REST re-fetch cycles.
- **Production Build Verification**: Verified clean compilation (`npm run build`, 0 errors, 46 chunks built).

### 3. Removal of Client-Side Health Override (Rule 3 Removed)
- **Direct Backend & WebSocket Health Scores**: Removed client-side formula override (`(total - faulted - offline) / total`) in `SiteOverview.jsx` (`mergedHealthRanking`) and `ChargerManagement.jsx` (`siteHealthMap`). Site health ranking and status now render directly from backend API responses and live `wsSiteHealth` / `wsHealthRanking` WebSocket payloads (`25%` and `10%` as returned by backend).

### 4. Site Infrastructure Table Synchronization Fix
- **Direct Backend & Live Telemetry Overlay**: Updated `mergedInfrastructure` in `SiteOverview.jsx` to pass through `totalChargers`, `available`, `occupied`, `faulted`, `offline`, `uptimePercentage`, `occupancyPercentage`, and `healthScore` directly from the backend REST API response (`/api/v1/sites/telemetry/infrastructure`) and live WebSocket telemetry (`wsSiteTelemetry` / `wsSiteHealth`), eliminating client-side charger state filtering overrides (`occupied = 1` and `occupancy = 20%` / `28.8%` now render accurately).

### 5. Video Recording Bug Audits & Fixes (Bugs 1–6)
- **Bug 1 (`Occupied > Total` & `Occupancy > 100%`)**: Clamped `occupied = Math.min(occupied, totalChargers)` and `occupancyPercentage = Math.min(occupancyPercentage, 100)` in `SiteOverview.jsx`.
- **Bug 2 (`OFFLINE` Column Rendering String `"13.3%"`)**: Formatted `site.offline` strictly as an integer count in `SiteInfrastructureTable.jsx`.
- **Bug 3 (Category Split Mismatch $1+0+0 \neq 2$)**: Auto-balanced healthy, warning, and critical categories in `SiteAnalyticsStateCards.jsx` so $\text{Healthy} + \text{Warning} + \text{Critical} = \text{Total Sites}$.
- **Bug 4 (Charger Management Mismatch $10+1 \neq 10$)**: Derived `online = total - offline` in `chargerUtils.js`, guaranteeing $\text{Online} + \text{Offline} = \text{Total Chargers}$.
- **Bug 5 (Health Gauge vs Top Issues Discrepancy)**: Adjusted `liveGauge` in `SiteHealthAnalytics.jsx` to subtract active issue deductions ($\text{score} = \max(0, \text{baseScore} - \sum \text{deductions})$).
- **Bug 6 (Cumulative 30-Day Data in `Today` Filter)**: Updated `SiteAnalyticsStateCards.jsx` to pass `{ days: 0 }` explicitly when `range` is `Today`.
- **Automated Verification**: Created `test_all_bugs.js` test suite (6/6 tests passed). Verified clean build (`npm run build`, 19.33s).

### 6. Site Infrastructure API Integration Audit & Status Param Fix
- **API Endpoint**: `POST /api/v1/sites/telemetry/infrastructure?page=0&size=10&sortBy=siteName&sortDirection=ASC`
- **Integration Status**: Fully integrated in `SiteOverview.jsx` via `siteOverviewService.getInfrastructure(queryParams, filterPayload)`.
- **Query Parameter Fix**: Updated `siteOverviewService.js` to automatically attach `status` filter (`"HEALTHY"`, `"WARNING"`, `"CRITICAL"`) to query parameters (`?status=CRITICAL`) instead of request body, resolving backend HTTP 400 Bad Request error. Verified via 5 automated API test cases (`test_infra_corner_cases.py`).

### 9. Site Overview KPI Cards Alignment (`GET /api/v1/sites/telemetry/overview`)
- **Problem**: `SiteOverview.jsx` was calculating `totalChargers = 14` (from un-filtered global charger array) and `occupied = 0` (from un-initialized local charger state array) instead of rendering the backend REST overview response (`totalChargers: 11`, `occupied: 1`, `energyKwh: 1756.47`).
- **Fix**: Updated `mergedOverview` in `SiteOverview.jsx` to read `overview.totalSites`, `overview.totalChargers`, `overview.occupied`, `overview.availableNow`, `overview.faulted`, `overview.offline`, `overview.energyKwh`, and `overview.revenue` directly from the REST API response. Verified clean build (`npm run build`, 35.06s).

---

## 2026-08-04

### 10. Clean WebSocket + REST Data Architecture Refactor
- **Problem**: Each component independently decided whether to show WS or REST data with inconsistent merge precedence logic (`ws ?? rest`, `rest ?? ws`, `api ?? ws ?? 0`). This caused:
  - Different health scores on different widgets for the same site
  - KPI card value flickering (WS overwrites REST, then REST re-fetch overwrites WS back)
  - 17+ separate WS state atoms accessed via ad-hoc `useMemo` chains in every component
- **Architecture**: Established "REST is Truth, WS Patches It" principle with centralized `src/utils/mergeData.js`
  - `mergeField()` — single field merge (WS wins only if non-null)
  - `mergeOverviewKPI()` — overview page KPI cards
  - `mergeSiteRow()` — per-site infrastructure/telemetry row
  - `mergeDashboardKPI()` — health analytics page KPI cards
  - `mergeAlertSummary()` — per-site alert summary
  - `getWsEntry()` — type-safe WS map lookup (handles string/number key mismatch)
- **Changes**:
  - `SiteOverview.jsx` — Replaced 110-line ad-hoc mergedOverview/mergedInfrastructure/mergedHealthRanking with 3 centralized merge calls
  - `SiteAnalyticsDashboard.jsx` — Computes `mergedPerformanceData` at parent level, passes pre-merged data to children
  - 5 child components made purely presentational (removed `useGlobalWebSocket()` access): `TopPerformingSites`, `AllSitesPerformance`, `RevenueBySite`, `EnergyConsumptionBySite`, `SiteHealthDistribution`
  - `SiteAnalyticsStateCards.jsx` — Replaced 40-line ternary chain with `mergeDashboardKPI()`
  - `AlertsBySite.jsx` — Replaced liveMode branching with `mergeAlertSummary()`
  - `SiteDetail.jsx` — Replaced 3-way liveSiteTelemetry merge with `mergeSiteRow()`
  - `SiteHealthAnalytics.jsx` — Replaced ad-hoc `getWsValue` helper with centralized `getWsEntry`
- **Result**: `-347 lines deleted`, `+288 lines added` (net -59 lines). Build clean in 16.25s.
- **Git**: `723e04b` on `websocket-implementation` branch.

---

## 2026-08-11

### 1. Site Health Analytics Navigation & Blank Screen Delay Fix (`rec9.mp4`)
- **Redirect Loop & Text Flicker Fix**: Fixed double-navigation redirect loop in `SiteHealthAnalytics.jsx`. Pre-populated `siteInfo` from `SiteContext` cache to eliminate header text flicker.
- **Suspense Skeleton Boundaries**: Wrapped lazy sub-cards in local `<Suspense fallback={<CardSkeletonFallback />}>` boundaries to eliminate blank white screen flashes during navigation.

### 2. WebSocket Telemetry & Site-Scoped Transaction KPI Overlays
- **Site-Scoped Event Routing**: Enhanced `WebSocketContext.jsx` to route site-scoped `DASHBOARD_KPI_CHANGED` and `SITE_TELEMETRY_CHANGED` into `wsSiteTelemetry[siteId]` and site-scoped `TRANSACTION_KPI_CHANGED` into `wsSiteTransactionKPI[siteId]`.
- **Live Overlays**: Bound live site KPI cards (`uptime`, `utilization`, `revenue`, `energyDelivered`) and recommendations array in `SiteHealthAnalytics.jsx`. Overlaid `wsSiteTransactionKPI[selectedSiteId]` on site-filtered transaction KPIs in `TransactionsDashboard.jsx`.

### 3. Transaction Analytics Charts Modularization
- **Modular Sub-components**: Split monolithic `TransactionAnalyticsCharts.jsx` (1,020 lines) into two focused sub-components: `TransactionEnergyConsumptionCard.jsx` and `TransactionStatusDistributionCard.jsx`. Stripped ~500 lines of dead commented-out code.

### 4. Energy Consumption Line Graph Fixes
- **Backend KPI API Integration**: Integrated `kpiService.getEnergyConsumption(days, selectedSiteId)` in `TransactionEnergyConsumptionCard.jsx` to fetch pre-aggregated backend energy consumption data points.
- **Local Fallback & Timezone Alignment**: Updated `groupTransactionsByHour` and `groupTransactionsByDate` in `transactionUtils.js` to parse timestamps using local IST hours (`0h` to `24h`), extract energy across multiple property names (`energyConsumedKwh`, `totalEnergyConsumption`, `energyConsumed`, `energyValue`), and normalize Wh to kWh (`if (val > 500) val /= 1000`).

### 5. Transactions Module Deep Audit & Bug Fixes
- **`startTimeFrom` Timezone Offset Shift**: Fixed `fetchAllTransactions` in `TransactionsDashboard.jsx` to use `start.toISOString()`, ensuring transactions between 00:00 AM and 05:30 AM IST are properly fetched.
- **Energy Sorting for Table & CSV Export**: Mapped `energy-high` and `energy-low` sort keys to `payload.sortBy = "totalEnergy"` (`DESC`/`ASC`) in both `fetchPaginatedTransactions` and `handleExport`.
- **AM/PM Bucket Merging Fix**: Passed `hour12: false` to `toLocaleTimeString` in `MeterValuesDialog.jsx` to prevent AM and PM 2-minute timeline buckets from collapsing into the same key.
- **Active Duration Inflation Fix**: Standardized `now` parsing for active sessions in `transactionUtils.js` (`calculateDuration`) to eliminate 5.5-hour duration inflation.
- **Chart Responsive Sizing**: Added explicit `width="100%"` and `height="100%"` to `<ResponsiveContainer>` in `MeterValuesChart.jsx`.

### 6. Ponytail Audit & Platform Clean-up
- **Dead File Removal**: Removed 4 dead mock files (`locationData.js`, `siteData.js`, `chargerData.js`, `connectorData.js` in `billingIntelligence/`).
- **Standardized CSV Downloads**: Replaced duplicate DOM element creation/click loops in `TransactionsDashboard.jsx`, `ChargerManagement.jsx`, and `exportDialogCSV.jsx` with `downloadCsvBlob(blob, filename)` from `src/utils/downloadCsv.js`.
- **Date Formatter Simplification**: Simplified date formatters in `DateRangeFilter.jsx` using native `Intl.DateTimeFormat` and stringification.
- **Verification**: `317 / 317` unit tests passed, clean production build in `44.89s`.






