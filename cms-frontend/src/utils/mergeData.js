/**
 * Centralized Merge Utilities for REST + WebSocket Data
 * 
 * DESIGN PRINCIPLE: "REST is Truth, WS Patches It"
 * - REST API data is always the baseline truth.
 * - WS data only patches specific fields on top of the REST baseline.
 * - A field from WS wins ONLY if it is explicitly defined (not null/undefined).
 * - All pages use these same functions — no per-component merge logic.
 */

/**
 * Merge a single field: WS value wins only if explicitly defined.
 * @param {*} restValue - Value from REST API
 * @param {*} wsValue   - Value from WebSocket event
 * @returns {*} The resolved value
 */
export function mergeField(restValue, wsValue) {
  if (wsValue !== null && wsValue !== undefined) return wsValue;
  return restValue;
}

/**
 * Merge overview KPI object (Site Overview page top cards).
 * REST source: GET /api/v1/sites/telemetry/overview
 * WS source:   SITE_OVERVIEW_CHANGED / DASHBOARD_KPI_CHANGED
 * 
 * @param {Object} rest - REST API overview response
 * @param {Object} ws   - WebSocket overview/KPI payload
 * @returns {Object} Merged overview with all fields
 */
export function mergeOverviewKPI(rest = {}, ws = {}) {
  // If REST has no data yet, return WS as-is (initial load)
  if (!rest || Object.keys(rest).length === 0) return ws || {};

  return {
    totalSites: rest.totalSites ?? ws.totalSites,
    totalChargers: rest.totalChargers ?? ws.totalChargers,
    availableNow: mergeField(rest.availableNow, ws.availableNow),
    occupied: mergeField(rest.occupied, ws.occupied),
    faulted: mergeField(rest.faulted, ws.faulted),
    offline: mergeField(rest.offline, ws.offline),
    // REST revenue & energy are authoritative for date ranges
    energyKwh: rest.energyKwh,
    revenue: rest.revenue,
  };
}

/**
 * Merge a single infrastructure/telemetry site row with WS health + telemetry patches.
 * Used by: SiteOverview infrastructure table, AllSitesPerformance, TopPerformingSites,
 *          RevenueBySite, EnergyConsumptionBySite, SiteDetail.
 * 
 * @param {Object} restSite       - Single row from REST infrastructure/telemetry API
 * @param {Object} wsSiteHealth   - SITE_HEALTH_CHANGED payload for this siteId (or null)
 * @param {Object} wsSiteTelemetry - SITE_TELEMETRY_CHANGED payload for this siteId (or null)
 * @returns {Object} Merged site row
 */
export function mergeSiteRow(restSite = {}, wsSiteHealth = null, wsSiteTelemetry = null) {
  // Combine both WS sources into one patch object (health takes priority over telemetry)
  const ws = {};
  if (wsSiteTelemetry && typeof wsSiteTelemetry === 'object') Object.assign(ws, wsSiteTelemetry);
  if (wsSiteHealth && typeof wsSiteHealth === 'object') Object.assign(ws, wsSiteHealth);

  return {
    ...restSite,
    // Live Infrastructure & Health Telemetry (100% Preserved Real-Time WS Patches)
    healthScore: mergeField(restSite.healthScore, ws.healthScore),
    status: mergeField(restSite.status, ws.status),
    uptimePercentage: mergeField(restSite.uptimePercentage, ws.uptimePercentage),
    occupancyPercentage: mergeField(restSite.occupancyPercentage, ws.occupancyPercentage),
    totalChargers: mergeField(restSite.totalChargers, ws.totalChargers),
    available: mergeField(restSite.available, ws.available),
    occupied: mergeField(restSite.occupied, ws.occupied),
    faulted: mergeField(restSite.faulted, ws.faulted),
    offline: mergeField(restSite.offline, ws.offline),

    // Date-Range Filtered Period Aggregations (Authoritative REST Baseline)
    revenue: restSite.revenue,
    energyConsumed: restSite.energyConsumed,
    alertCount: restSite.alertCount,
    totalAlerts: restSite.alertCount ?? restSite.totalAlerts,
    criticalAlerts: restSite.criticalAlerts,
    warningAlerts: restSite.warningAlerts,
  };
}

/**
 * Look up a WS state object by siteId, handling both number and string keys.
 * @param {Object} wsMap - WebSocket state map keyed by siteId
 * @param {string|number} siteId - The site ID to look up
 * @returns {Object|null} The WS entry or null
 */
export function getWsEntry(wsMap, siteId) {
  if (!wsMap || siteId === undefined || siteId === null) return null;
  return wsMap[siteId] ?? wsMap[String(siteId)] ?? wsMap[Number(siteId)] ?? null;
}

/**
 * Merge dashboard KPI cards (Site Health Analytics page).
 * REST source: GET /api/v1/sites/telemetry/health-analytics/cards
 * WS source:   DASHBOARD_KPI_CHANGED / COMPANY_KPI_CHANGED
 * 
 * @param {Object} rest - REST API cards response (already extracted from response.data)
 * @param {Object} ws   - wsDashboardKPI from WebSocketContext
 * @returns {Object} Merged KPI with all fields
 */
export function mergeDashboardKPI(rest = {}, ws = null) {
  if (!rest || Object.keys(rest).length === 0) return ws || {};
  if (!ws) return rest;

  return {
    totalSites: mergeField(rest.totalSites, ws.totalSites),
    healthySites: mergeField(rest.healthySites, ws.healthySites),
    warningSites: mergeField(rest.warningSites, ws.warningSites),
    criticalSites: mergeField(rest.criticalSites, ws.criticalSites),
    averageUptime: mergeField(rest.averageUptime, ws.averageUptime ?? ws.uptime),
    // REST totalRevenue is authoritative for date-filtered analytics
    totalRevenue: rest.totalRevenue,
  };
}

/**
 * Merge company KPI cards (Company-wide network analytics).
 * REST source: GET /api/v1/sites/telemetry/health-analytics/cards
 * WS source:   COMPANY_KPI_CHANGED from WebSocketContext
 * 
 * @param {Object} rest - REST API cards response
 * @param {Object} ws   - wsCompanyKPI from WebSocketContext
 * @returns {Object} Merged KPI with all fields
 */
export function mergeCompanyKPI(rest = {}, ws = null) {
  if (!rest || Object.keys(rest).length === 0) return ws || {};
  if (!ws) return rest;

  return {
    totalSites: mergeField(rest.totalSites, ws.totalSites),
    healthySites: mergeField(rest.healthySites, ws.healthySites),
    warningSites: mergeField(rest.warningSites, ws.warningSites),
    criticalSites: mergeField(rest.criticalSites, ws.criticalSites),
    averageUptime: mergeField(rest.averageUptime, ws.averageUptime ?? ws.uptime),
    totalRevenue: rest.totalRevenue,
  };
}

/**
 * Merge an alert summary for a site.
 * REST source: GET /api/v1/sites/telemetry/health-analytics/alerts-summary
 * WS source:   ALERT_SUMMARY_CHANGED payload keyed by siteId
 * 
 * @param {Object} restAlert - REST alert summary for a site { siteName, criticalCount, warningCount, activeCount }
 * @param {Object} wsAlert   - WS alert summary for same siteId (or null)
 * @returns {Object} Merged alert summary
 */
export function mergeAlertSummary(restAlert = {}, wsAlert = null) {
  if (!wsAlert) return restAlert;

  return {
    ...restAlert,
    criticalCount: mergeField(restAlert.criticalCount, wsAlert.criticalCount),
    warningCount: mergeField(restAlert.warningCount, wsAlert.warningCount),
    activeCount: mergeField(restAlert.activeCount, wsAlert.activeCount),
  };
}
