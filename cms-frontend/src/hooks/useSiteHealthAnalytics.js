import { useState, useEffect, useCallback, useRef } from 'react';
import siteService from '../services/sites/siteService';
import siteOverviewService from '../services/sites/siteOverviewService';
import transactionService from '../services/transactions/transactionService';
import healthAnalyticsService from '../services/HealthAnalytics/HealthAnalyticsService';
import { useSiteContext } from '../contexts/SiteContext';

/**
 * Parse range string ("7D", "15D", "30D", "1D", "Today") to number of days.
 */
function parseDays(range) {
    if (range === 0 || range === '0') return 0;
    if (!range) return 30;
    if (typeof range === 'number') return range;
    if (typeof range === 'string') {
        const str = range.trim().toUpperCase();
        if (str === 'TODAY' || str === '1D' || str === '0' || str === '0D') return 0;
        const match = str.match(/^(\d+)D$/i);
        return match ? parseInt(match[1], 10) : 30;
    }
    return 30;
}

/**
 * Get the gauge color/label based on health score.
 */
function getHealthStatus(score) {
    if (score >= 80) return { color: '#22c55e', label: 'Healthy' };
    if (score >= 50) return { color: '#f59e0b', label: 'Warning' };
    return { color: '#EF4444', label: 'Critical' };
}

/**
 * Format a date string as "Jun 10" or "6 AM" display label.
 */
function formatDateLabel(dateStr, isHourly = false) {
    if (!dateStr) return '';
    const str = String(dateStr);
    if (isHourly || str.includes(':') || (str.includes('T') && str.length > 10)) {
        const d = new Date(dateStr);
        if (!isNaN(d)) {
            const h = d.getHours();
            return h === 0 ? '12 AM' : h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`;
        }
    }
    const d = new Date(dateStr);
    if (isNaN(d)) return str;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}


/**
 * Group health-trend snapshots by date → compute daily or hourly averages.
 * For Today (days <= 1), groups by 24 hours of the day.
 */
function groupSnapshotsByDate(snapshots, days = 30, endDateStr = null) {
    if (days <= 1) {
        // Group by 24 Hours of the day for Today filter
        const byHour = {};
        for (const snap of snapshots) {
            if (!snap.snapshotTime) continue;
            const d = new Date(snap.snapshotTime);
            if (isNaN(d)) continue;
            const h = d.getHours();
            if (!byHour[h]) byHour[h] = [];
            byHour[h].push(snap);
        }

        const result = [];
        for (let h = 0; h < 24; h++) {
            const snaps = byHour[h] || [];
            let avgHealth = 0;
            let avgUptime = 0;
            let avgOccupancy = 0;
            let lastSnap = null;

            if (snaps.length > 0) {
                avgHealth = snaps.reduce((s, x) => s + (x.healthScore || 0), 0) / snaps.length;
                avgUptime = snaps.reduce((s, x) => s + (x.uptimePercentage || 0), 0) / snaps.length;
                avgOccupancy = snaps.reduce((s, x) => s + (x.occupancyPercentage || 0), 0) / snaps.length;
                lastSnap = snaps[snaps.length - 1];
            }

            const hourLabel = h === 0 ? '12 AM' : h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`;

            result.push({
                dateKey: `hour-${h}`,
                date: hourLabel,
                avgHealth: Math.round(avgHealth * 10) / 10,
                avgUptime: Math.round(avgUptime * 10) / 10,
                avgOccupancy: Math.round(avgOccupancy * 10) / 10,
                offlineChargers: lastSnap?.offlineChargers || 0,
                faultedChargers: lastSnap?.faultedChargers || 0,
            });
        }
        return result;
    }

    const byDate = {};
    for (const snap of snapshots) {
        const dateKey = snap.snapshotTime?.substring(0, 10); // "2026-06-03"
        if (!dateKey) continue;
        if (!byDate[dateKey]) byDate[dateKey] = [];
        byDate[dateKey].push(snap);
    }

    let endDate = endDateStr ? new Date(endDateStr) : new Date();
    // Normalize to midnight UTC to avoid timezone issues during subtraction
    endDate = new Date(Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()));

    const result = [];
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(endDate);
        d.setUTCDate(d.getUTCDate() - i);
        const dateKey = d.toISOString().substring(0, 10);
        
        const snaps = byDate[dateKey] || [];
        let avgHealth = 0;
        let avgUptime = 0;
        let avgOccupancy = 0;
        let lastSnap = null;

        if (snaps.length > 0) {
            avgHealth = snaps.reduce((s, x) => s + (x.healthScore || 0), 0) / snaps.length;
            avgUptime = snaps.reduce((s, x) => s + (x.uptimePercentage || 0), 0) / snaps.length;
            avgOccupancy = snaps.reduce((s, x) => s + (x.occupancyPercentage || 0), 0) / snaps.length;
            lastSnap = snaps[snaps.length - 1];
        }

        result.push({
            dateKey,
            date: formatDateLabel(dateKey),
            avgHealth: Math.round(avgHealth * 10) / 10,
            avgUptime: Math.round(avgUptime * 10) / 10,
            avgOccupancy: Math.round(avgOccupancy * 10) / 10,
            offlineChargers: lastSnap?.offlineChargers || 0,
            faultedChargers: lastSnap?.faultedChargers || 0,
        });
    }

    return result;
}

/**
 * Build a utilization heatmap (6 time-slots × 7 day-of-week) from snapshots.
 */
function buildHeatmap(snapshots) {
    // 6 rows (time slots) × 7 cols (Mon-Sun), each cell = { sum, count }
    const grid = Array.from({ length: 6 }, () =>
        Array.from({ length: 7 }, () => ({ sum: 0, count: 0 }))
    );

    for (const snap of snapshots) {
        if (!snap.snapshotTime) continue;
        const d = new Date(snap.snapshotTime);
        if (isNaN(d)) continue;

    const hour = d.getUTCHours();
    const dayOfWeek = d.getUTCDay(); 
    const col = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const row = Math.floor(hour / 4);

    const occupancy = snap.occupancyPercentage ?? 0;
    grid[row][col].sum += occupancy;
    grid[row][col].count += 1;
  }

  return grid.map((row) =>
    row.map((cell) => {
      if (cell.count === 0) return 0;
      return Math.round((cell.sum / cell.count / 100) * 100) / 100;
    }),
  );
}

/**
 * Format raw heatmap matrix from GET /api/analytics/utilization-heatmap into
 * 6 rows × N date columns.
 */
function transformHeatmapData(apiData, days = 30, endDateStr = null) {
    const rawMatrix = apiData?.heatmap || apiData?.matrix;
    const rawDates = apiData?.dates || apiData?.labels;

    if (Array.isArray(rawMatrix) && rawMatrix.length === 6 && Array.isArray(rawDates)) {
        return {
            dates: rawDates.map(d => formatDateLabel(d)),
            matrix: rawMatrix.map(row =>
                row.map(val => Math.round((val / 100) * 100) / 100)
            )
        };
    }

    const effectiveDays = Math.max(1, days);
    let endDate = endDateStr ? new Date(endDateStr) : new Date();
    endDate = new Date(Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()));

    const dates = [];
    const dateColMap = {};
    for (let i = effectiveDays - 1; i >= 0; i--) {
        const d = new Date(endDate);
        d.setUTCDate(d.getUTCDate() - i);
        const dateStr = d.toISOString().substring(0, 10);
        dateColMap[dateStr] = dates.length;
        dates.push(dateStr);
    }

    const grid = Array.from({ length: 6 }, () =>
        Array.from({ length: dates.length }, () => ({ sum: 0, count: 0 }))
    );

    if (Array.isArray(apiData)) {
        apiData.forEach(item => {
            const dateStr = item.date || item.snapshotTime?.substring(0, 10);
            if (!dateStr) return;

            const col = dateColMap[dateStr];
            if (col === undefined) return;

            const hour = item.hour ?? 0;
            const row = Math.floor(hour / 4);
            if (row < 0 || row >= 6) return;

            grid[row][col].sum += item.utilization ?? 0;
            grid[row][col].count += 1;
        });
    }

    const formattedHeatmap = grid.map(row =>
        row.map(cell => {
            if (cell.count === 0) return 0;
            const avg = cell.sum / cell.count;
            return Math.round((avg / 100) * 100) / 100;
        })
    );

    return {
        dates: dates.map(d => formatDateLabel(d)),
        matrix: formattedHeatmap
    };
}

/**
 * Filter billing records by date range and compute totals.
 * For Today (days <= 1), groups by 24 hours of the day.
 */
function processBilling(bills, days, endDateStr = null) {
    if (days <= 1) {
        const byHour = {};
        for (const bill of bills) {
            if (!bill.billedAt) continue;
            const d = new Date(bill.billedAt);
            if (isNaN(d)) continue;
            const h = d.getHours();
            if (!byHour[h]) byHour[h] = 0;
            byHour[h] += bill.totalAmount || 0;
        }
        const totalRevenue = bills.reduce((s, b) => s + (b.totalAmount || 0), 0);
        const dailyRevenue = [];
        for (let h = 0; h < 24; h++) {
            const hourLabel = h === 0 ? '12 AM' : h === 12 ? '12 PM' : h > 12 ? `${h - 12} PM` : `${h} AM`;
            dailyRevenue.push({
                dateKey: `hour-${h}`,
                date: hourLabel,
                revenue: Math.round((byHour[h] || 0) * 100) / 100,
            });
        }
        return { totalRevenue: Math.round(totalRevenue * 100) / 100, dailyRevenue };
    }

    let endDate = endDateStr ? new Date(endDateStr) : new Date();
    endDate = new Date(Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()));

    const cutoff = new Date(endDate);
    cutoff.setUTCDate(cutoff.getUTCDate() - days + 1);
    const endBoundary = new Date(endDate.getTime() + 86400000); // include full last day

    const filtered = bills.filter(b => {
        const billedAt = new Date(b.billedAt);
        return !isNaN(billedAt) && billedAt >= cutoff && billedAt < endBoundary;
    });

    const totalRevenue = filtered.reduce((s, b) => s + (b.totalAmount || 0), 0);

    // Group by date for sparkline and dual-line chart
    const byDate = {};
    for (const bill of filtered) {
        const dateKey = bill.billedAt?.substring(0, 10);
        if (!dateKey) continue;
        if (!byDate[dateKey]) byDate[dateKey] = 0;
        byDate[dateKey] += bill.totalAmount || 0;
    }

    const dailyRevenue = [];
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(endDate);
        d.setUTCDate(d.getUTCDate() - i);
        const dateKey = d.toISOString().substring(0, 10);
        
        dailyRevenue.push({
            dateKey,
            date: formatDateLabel(dateKey),
            revenue: Math.round((byDate[dateKey] || 0) * 100) / 100,
        });
    }

    return { totalRevenue: Math.round(totalRevenue * 100) / 100, dailyRevenue };
}

/**
 * Build the dynamic issues list from alerts, health data, and billing.
 */
function buildIssues(alerts, latestSnapshot, avgOccupancy, unpaidCount) {
    const issues = [];

    // Count critical alerts
    const criticalAlerts = Array.isArray(alerts)
        ? alerts.filter(a => a.severity === 'CRITICAL').length
        : 0;
    const warningAlerts = Array.isArray(alerts)
        ? alerts.filter(a => a.severity === 'WARNING').length
        : 0;

    if (criticalAlerts > 0) {
        issues.push({
            name: 'High Critical Alerts',
            desc: `${criticalAlerts} critical alert${criticalAlerts > 1 ? 's' : ''} active`,
            badge: 'Critical',
            badgeColor: '#fee2e2',
            textColor: '#ef4444',
            impact: `-${Math.min(criticalAlerts * 5, 25)} pts`,
            iconType: 'critical',
            iconColor: '#ef4444',
            iconBg: '#fef2f2',
        });
    }

    // Offline chargers from latest health snapshot
    const offlineCount = latestSnapshot?.offlineChargers || 0;
    if (offlineCount > 0) {
        issues.push({
            name: 'Offline Chargers',
            desc: `${offlineCount} charger${offlineCount > 1 ? 's' : ''} disconnected`,
            badge: 'Critical',
            badgeColor: '#fee2e2',
            textColor: '#ef4444',
            impact: `-${Math.min(offlineCount * 4, 20)} pts`,
            iconType: 'offline',
            iconColor: '#ef4444',
            iconBg: '#fef2f2',
        });
    }

    // Low utilization
    if (avgOccupancy < 25) {
        issues.push({
            name: 'Low Utilization',
            desc: `Average utilization at ${avgOccupancy.toFixed(1)}%`,
            badge: 'Warning',
            badgeColor: '#fef3c7',
            textColor: '#d97706',
            impact: '-15 pts',
            iconType: 'warning',
            iconColor: '#d97706',
            iconBg: '#fffbeb',
        });
    }

    // Warning alerts
    if (warningAlerts > 0) {
        issues.push({
            name: 'Warning Alerts',
            desc: `${warningAlerts} warning alert${warningAlerts > 1 ? 's' : ''} active`,
            badge: 'Warning',
            badgeColor: '#fef3c7',
            textColor: '#d97706',
            impact: `-${Math.min(warningAlerts * 2, 10)} pts`,
            iconType: 'warning',
            iconColor: '#d97706',
            iconBg: '#fffbeb',
        });
    }

    // Unpaid/delayed billing
    if (unpaidCount > 0) {
        issues.push({
            name: 'Payment Delays',
            desc: `${unpaidCount} unpaid invoice${unpaidCount > 1 ? 's' : ''}`,
            badge: 'Info',
            badgeColor: '#e0f2fe',
            textColor: '#0369a1',
            impact: `-${Math.min(unpaidCount, 8)} pts`,
            iconType: 'info',
            iconColor: '#0284c7',
            iconBg: '#f0f9ff',
        });
    }

    // If no issues found, add a healthy status
    if (issues.length === 0) {
        issues.push({
            name: 'All Systems Normal',
            desc: 'No issues detected for this site',
            badge: 'Healthy',
            badgeColor: '#dcfce7',
            textColor: '#166534',
            impact: '0 pts',
            iconType: 'info',
            iconColor: '#22c55e',
            iconBg: '#f0fdf4',
        });
    }

    return issues;
}

/**
 * Fetch billing records scoped to a specific siteId.
 */
async function fetchBillingForSite(siteId) {
    try {
        const bills = await transactionService.getBillsBySiteId(siteId);
        return Array.isArray(bills) ? bills : [];
    } catch (e) {
        console.error("Error fetching site billing:", e);
        return [];
    }
}

/**
 * Custom hook for Site Health Analytics page.
 * Orchestrates 5 concurrent API calls and transforms the data.
 *
 * @param {string|number} siteId - The site ID from route params
 * @param {string} startDate - Start date boundary 
 * @param {string} endDate - End date boundary 
 * @returns {{ siteInfo, kpi, healthTrend, gauge, heatmap, issues, dualLine, alertSummary, loading, error }}
 */
export default function useSiteHealthAnalytics(siteId, startDateOrRange = '30D', endDateParam = null) {
    const { sites } = useSiteContext();
    const cachedSite = sites?.find(s => String(s.id) === String(siteId) || String(s.siteId) === String(siteId));

    const startDate = typeof startDateOrRange === 'object' ? startDateOrRange.startDate : (endDateParam ? startDateOrRange : null);
    const endDate = typeof startDateOrRange === 'object' ? startDateOrRange.endDate : endDateParam;
    const dateRange = startDate && endDate ? { startDate, endDate } : startDateOrRange;

    const [data, setData] = useState({
        siteInfo: {
            name: cachedSite?.siteName || (siteId ? `Site ${siteId}` : ''),
            location: cachedSite?.address ? `${cachedSite.address.city || ''}, ${cachedSite.address.state || ''}`.replace(/^, |, $/g, '') : ''
        },
        kpi: {
            uptime: { value: 0, sparkline: [] },
            utilization: { value: 0, sparkline: [] },
            revenue: { value: 0, sparkline: [] },
            energy: { value: 0, sparkline: [] },
        },
        healthTrend: [],
        gauge: { score: 0, color: '#f1f5f9', label: 'N/A' },
        heatmap: { dates: [], matrix: [] },
        issues: [],
        dualLine: [],
        alertSummary: { critical: 0, warning: 0, total: 0 },
        recommendations: [],
        loading: true,
        error: null,
    });

    const abortRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (!siteId) return;

    if (abortRef.current) abortRef.current.aborted = true;
    const thisRequest = { aborted: false };
    abortRef.current = thisRequest;

        setData(prev => ({ ...prev, loading: true, error: null }));

        let options = {};
        let days = 30;

        if (startDate && endDate) {
            options = { startDate, endDate };
            // Compute approximate days for local processing (billing cutoff, arrays)
            const ms = new Date(endDate) - new Date(startDate);
            days = Math.max(1, Math.round(ms / (1000 * 60 * 60 * 24)) + 1);
        } else {
            days = parseDays(startDateOrRange);
            options = { days };
        }

        try {
            // Remove heavy fetchBillingForSite (health-cards endpoint already returns pre-aggregated totalRevenue)
            const [
                siteResult,
                healthResult,
                energyResult,
                alertsResult,
                overviewResult,
                topIssuesResult,
                heatmapResult,
                healthCardsResult,
                healthVsRevenueResult,
            ] = await Promise.allSettled([
                siteService.getSiteById(null, siteId),
                siteOverviewService.getHealthTrend(siteId, options),
                siteOverviewService.getEnergyTrend(siteId, options),
                siteOverviewService.getActiveAlertsBySite(siteId),
                healthAnalyticsService.getHealthOverview(siteId, options),
                healthAnalyticsService.getTopIssues(siteId, options, 0, 10),
                healthAnalyticsService.getUtilizationHeatmap(siteId, options, 'Asia/Kolkata'),
                healthAnalyticsService.getHealthAnalyticsCards({ ...options, siteId }),
                healthAnalyticsService.getHealthvsRevenue({ ...options, days: days <= 1 ? 0 : options.days, siteId }),
            ]);

      if (thisRequest.aborted) return;

      const site = siteResult.status === "fulfilled" ? siteResult.value : null;
       const healthCardsData =
         healthCardsResult.status === "fulfilled"
           ? healthCardsResult.value.data || healthCardsResult.value 
           : null;
      const healthSnapshots =
        healthResult.status === "fulfilled"
          ? Array.isArray(healthResult.value)
            ? healthResult.value
            : []
          : [];
      const energyRecords =
        energyResult.status === "fulfilled"
          ? Array.isArray(energyResult.value)
            ? energyResult.value
            : Array.isArray(energyResult.value?.data)
              ? energyResult.value.data
              : []
          : [];
      const alerts =
        alertsResult.status === "fulfilled"
          ? Array.isArray(alertsResult.value)
            ? alertsResult.value
            : []
           : [];
       const overviewData =
        overviewResult.status === "fulfilled"
          ? overviewResult.value?.data || overviewResult.value
          : null;
          
      if (overviewResult.status === "rejected") {
        console.error("[useSiteHealthAnalytics] overviewResult rejected:", overviewResult.reason);
      }
      
      const topIssuesData =
        topIssuesResult.status === "fulfilled"
          ? topIssuesResult.value?.data?.content || topIssuesResult.value?.content
          : null;
      const heatmapData =
        heatmapResult.status === "fulfilled" 
          ? heatmapResult.value?.data || heatmapResult.value 
          : null;

            // ── Transform: Site Info ──
            const siteInfo = {
                name: site?.siteName || `Site ${siteId}`,
                location: site?.address
                    ? `${site.address.city || ''}, ${site.address.state || ''}`.replace(/^, |, $/g, '')
                    : '',
            };

            const endDateStr = options.endDate || null;

            // ── Transform: Daily grouped health data ──
            const dailyHealth = groupSnapshotsByDate(healthSnapshots, days, endDateStr);

            const heatmap = transformHeatmapData(heatmapData, days, endDateStr);

            // ── Transform: KPIs ──
            const avgUptime = dailyHealth.length > 0
                ? dailyHealth.reduce((s, d) => s + d.avgUptime, 0) / dailyHealth.length
                : 0;
            const avgUtilization = dailyHealth.length > 0
                ? dailyHealth.reduce((s, d) => s + d.avgOccupancy, 0) / dailyHealth.length
                : 0;

            const totalEnergy = energyRecords.reduce((s, r) => s + (Number(r.energyValue ?? r.energy ?? r.totalEnergy ?? r.kwh ?? r.energyConsumption ?? 0) || 0), 0);
            const energySparkline = energyRecords.map(r => Number(r.energyValue ?? r.energy ?? r.totalEnergy ?? r.kwh ?? r.energyConsumption ?? 0) || 0);

             const healthVsRevenueRaw =
                 healthVsRevenueResult.status === "fulfilled"
                   ? healthVsRevenueResult.value
                   : null;

             const healthVsRevenueData = Array.isArray(healthVsRevenueRaw)
                 ? healthVsRevenueRaw
                 : Array.isArray(healthVsRevenueRaw?.data)
                   ? healthVsRevenueRaw.data
                   : [];

             const siteRevenue = healthVsRevenueData.reduce((s, r) => s + (Number(r.revenue ?? r.totalRevenue ?? r.amount ?? 0) || 0), 0);
             const revenueSparkline = healthVsRevenueData.map(r => Number(r.revenue ?? r.totalRevenue ?? r.amount ?? 0) || 0);

            // Favor exact pre-aggregated numbers and changes from backend healthCardsData API
            const uptimeVal = healthCardsData?.averageUptime ?? healthCardsData?.uptime ?? avgUptime;
            const utilVal = healthCardsData?.utilization ?? avgUtilization;
            const revVal = healthCardsData?.totalRevenue ?? siteRevenue;
            const engVal = healthCardsData?.energyDelivered ?? healthCardsData?.totalEnergyConsumption ?? totalEnergy;

            let dualLine = [];
            if (days <= 1) {
                // Pre-populate 25 hourly buckets (0h to 24h) for Today filter
                const byHourRevenue = {};
                const byHourHealth = {};
                if (Array.isArray(healthVsRevenueData)) {
                    for (const item of healthVsRevenueData) {
                        const rawDate = item.timestamp || item.date || item.snapshotTime;
                        if (!rawDate) continue;
                        const d = new Date(rawDate);
                        if (isNaN(d.getTime())) continue;
                        const h = d.getHours();
                        if (!byHourRevenue[h]) byHourRevenue[h] = [];
                        if (!byHourHealth[h]) byHourHealth[h] = [];
                        if (item.revenue !== undefined && item.revenue !== null) {
                            byHourRevenue[h].push(Number(item.revenue) || 0);
                        }
                        if (item.healthScore !== undefined || item.score !== undefined) {
                            byHourHealth[h].push(Number(item.healthScore ?? item.score ?? 0));
                        }
                    }
                }

                dualLine = Array.from({ length: 25 }, (_, h) => {
                    const revs = byHourRevenue[h] || [];
                    const healths = byHourHealth[h] || [];
                    const matchingDaily = dailyHealth.find(d => d.dateKey === `hour-${h}`);

                    const revVal = revs.length > 0 ? revs.reduce((a, b) => a + b, 0) / revs.length : 0;
                    const healthVal = healths.length > 0 
                        ? healths.reduce((a, b) => a + b, 0) / healths.length 
                        : (matchingDaily?.avgHealth ?? 0);

                    return {
                        date: `${h}h`,
                        dateKey: `hour-${h}`,
                        health: Math.round(healthVal * 10) / 10,
                        revenue: Math.round(revVal * 100) / 100,
                    };
                });
            } else if (Array.isArray(healthVsRevenueData) && healthVsRevenueData.length > 0) {
                dualLine = healthVsRevenueData.map(item => {
                    const rawDate = item.timestamp || item.date || item.snapshotTime;
                    return {
                        date: formatDateLabel(rawDate, false),
                        dateKey: rawDate,
                        health: Math.round((item.healthScore ?? item.score ?? 0) * 10) / 10,
                        revenue: Math.round((item.revenue ?? 0) * 100) / 100,
                        status: item.status,
                    };
                });
            } else {
                dualLine = dailyHealth.map(d => ({
                    date: d.date,
                    dateKey: d.dateKey,
                    health: d.avgHealth,
                    revenue: 0,
                }));
            }

            const finalRevSparkline = (Array.isArray(healthCardsData?.revenueSparkline) && healthCardsData.revenueSparkline.length > 0)
                ? healthCardsData.revenueSparkline
                : (days <= 1 || revenueSparkline.length <= 1)
                  ? dualLine.map(d => d.revenue)
                  : revenueSparkline;

            const finalEngSparkline = (Array.isArray(healthCardsData?.energySparkline) && healthCardsData.energySparkline.length > 0)
                ? healthCardsData.energySparkline
                : (days <= 1 || energySparkline.length <= 1)
                  ? dailyHealth.map(() => 0)
                  : energySparkline;

            // ── Transform: Health Trend Chart ──
            const healthTrend = dailyHealth.map(d => ({
                date: d.date,
                score: d.avgHealth,
            }));

            // ── Transform: Gauge ──
            const latestSnapshot = healthSnapshots.length > 0
                ? healthSnapshots[healthSnapshots.length - 1]
                : null;
            const dailyAvgHealth = dailyHealth.length > 0
                ? Math.round(dailyHealth.reduce((s, d) => s + (d.avgHealth || 0), 0) / dailyHealth.length)
                : 0;
            const rawScore = overviewData?.healthScore ?? latestSnapshot?.healthScore ?? (dailyAvgHealth > 0 ? dailyAvgHealth : Math.round(avgUptime));
            const currentScore = Math.max(0, Math.min(100, rawScore));
            const scoreLabel = overviewData?.status ?? getHealthStatus(currentScore).label;
            const statusColor = getHealthStatus(currentScore).color;
            const gauge = {
                score: Math.round(currentScore),
                color: statusColor,
                label: scoreLabel,
                pieData: [
                    { value: Math.round(currentScore), color: statusColor },
                    { value: 100 - Math.round(currentScore), color: '#f1f5f9' },
                ],
            };

            // ── Transform: Alert Summary ──
            const criticalCount = overviewData?.criticalAlerts ?? alerts.filter(a => a.severity === 'CRITICAL').length;
            const warningCount = overviewData?.warningAlerts ?? alerts.filter(a => a.severity === 'WARNING').length;
            const alertSummary = {
                critical: criticalCount,
                warning: warningCount,
                total: overviewData?.totalAlerts ?? alerts.length,
            };

            // ── Transform: Issues List ──
            let issues = [];
            if (Array.isArray(topIssuesData) && topIssuesData.length > 0) {
                issues = topIssuesData.map(item => {
                    const issueName = item.cause || item.errorCode || "Unknown Issue";
                    const isCritical = String(item.severity).toUpperCase() === 'CRITICAL';
                    const iconBg = isCritical ? '#fef2f2' : '#fffbeb';
                    const iconColor = isCritical ? '#ef4444' : '#d97706';
                    const badgeColor = isCritical ? '#fee2e2' : '#fef3c7';
                    const textColor = isCritical ? '#ef4444' : '#d97706';

                    return {
                        name: issueName,
                        desc: `${item.affectedChargersCount || 0} charger${item.affectedChargersCount !== 1 ? 's' : ''} affected (${item.affectedChargersPercentage?.toFixed(1) ?? '0.0'}%)`,
                        badge: item.severity || (isCritical ? 'Critical' : 'Warning'),
                        badgeColor,
                        textColor,
                        impact: `${item.healthImpact ?? 0} pts`,
                        iconType: isCritical ? 'critical' : 'warning',
                        iconColor,
                        iconBg,
                        trend: null
                    };
                });
            } else {
                issues = buildIssues(alerts, latestSnapshot, avgUtilization, 0);
            }

            const kpi = {
                uptime: {
                    value: uptimeVal,
                    change: healthCardsData?.uptimeChange,
                    sparkline: dailyHealth.map(d => d.avgUptime),
                },
                utilization: {
                    value: utilVal,
                    change: healthCardsData?.utilizationChange,
                    sparkline: dailyHealth.map(d => d.avgOccupancy),
                },
                revenue: {
                    value: Math.round(revVal * 100) / 100,
                    change: healthCardsData?.revenueChange,
                    sparkline: finalRevSparkline,
                },
                energy: {
                    value: Math.round(engVal * 100) / 100,
                    change: healthCardsData?.energyChange,
                    sparkline: finalEngSparkline,
                },
            };

      setData({
        siteInfo,
        kpi,
        healthTrend,
        gauge,
        heatmap,
        issues,
        dualLine,
        alertSummary,
        recommendations: overviewData?.recommendations || [],
        loading: false,
        error: null,
      });
    } catch (err) {
      if (!thisRequest.aborted) {
        console.error("[useSiteHealthAnalytics] Error:", err);
        setData((prev) => ({
          ...prev,
          loading: false,
          error: err?.message || "Failed to load site health analytics",
        }));
      }
    }
   }, [siteId, startDate, endDate]);

    // ─── Granular Re-fetchers (selective REST sync) ─────────────────────
    // These only call the 1-2 APIs whose data actually changed, then
    // surgically merge into existing state without touching other fields.

    const refetchBillingAndEnergy = useCallback(async () => {
        if (!siteId) return;
        try {
              let options = {};
              if (startDate && endDate) {
                  options = { startDate, endDate };
              } else {
                  options = { days: 30 };
              }

             const [healthCardsResult, energyResult] = await Promise.allSettled([
                // Use health-cards (not raw bills) — it returns the already-filtered totalRevenue
                // avoiding fluctuation from in-flight transactions changing the raw bill sum
                healthAnalyticsService.getHealthAnalyticsCards({ ...options, siteId }),
                siteOverviewService.getEnergyTrend(siteId, options),
            ]);

            const healthCardsData = healthCardsResult.status === 'fulfilled' ? healthCardsResult.value?.data : null;
            const energyRecords = energyResult.status === 'fulfilled'
                ? (Array.isArray(energyResult.value) ? energyResult.value : []) : [];

            const totalEnergy = energyRecords.reduce((s, r) => s + (r.energyValue || 0), 0);
            const energySparkline = energyRecords.map(r => r.energyValue || 0);

            setData(prev => ({
                ...prev,
                kpi: {
                    ...prev.kpi,
                    revenue: {
                        // Preserve existing .change so the % badge doesn't flash away
                        ...prev.kpi?.revenue,
                        value: healthCardsData?.totalRevenue != null
                            ? Math.round(healthCardsData.totalRevenue * 100) / 100
                            : prev.kpi?.revenue?.value ?? 0,
                        // Only update sparkline if we have new data
                        ...(healthCardsData?.totalRevenue != null ? {} : {}),
                    },
                    energy: {
                        ...prev.kpi?.energy,
                        value: Math.round(totalEnergy * 100) / 100,
                        sparkline: energySparkline,
                    },
                },
            }));
         } catch (err) {
             console.error('[useSiteHealthAnalytics] refetchBillingAndEnergy error:', err);
         }
     }, [siteId, startDate, endDate]);


    const refetchAlertsAndIssues = useCallback(async () => {
        if (!siteId) return;
        try {
             let options = {};
             if (startDate && endDate) {
                 options = { startDate, endDate };
             } else {
                 options = { days: 30 };
             }

            const [alertsResult, topIssuesResult] = await Promise.allSettled([
                siteOverviewService.getActiveAlertsBySite(siteId),
                healthAnalyticsService.getTopIssues(siteId, options, 0, 10),
            ]);

            const alerts = alertsResult.status === 'fulfilled'
                ? (Array.isArray(alertsResult.value) ? alertsResult.value : []) : [];
            const topIssuesData = topIssuesResult.status === 'fulfilled'
                ? topIssuesResult.value?.data?.content : null;

            // Rebuild alert summary
            const criticalCount = alerts.filter(a => a.severity === 'CRITICAL').length;
            const warningCount = alerts.filter(a => a.severity === 'WARNING').length;
            const alertSummary = { critical: criticalCount, warning: warningCount, total: alerts.length };

            // Rebuild issues list
            let issues = [];
            if (Array.isArray(topIssuesData) && topIssuesData.length > 0) {
                issues = topIssuesData.map(item => {
                    const issueName = item.cause || item.errorCode || "Unknown Issue";
                    const isCritical = String(item.severity).toUpperCase() === 'CRITICAL';
                    return {
                        name: issueName,
                        desc: `${item.affectedChargersCount || 0} charger${item.affectedChargersCount !== 1 ? 's' : ''} affected (${item.affectedChargersPercentage?.toFixed(1) ?? '0.0'}%)`,
                        badge: item.severity || (isCritical ? 'Critical' : 'Warning'),
                        badgeColor: isCritical ? '#fee2e2' : '#fef3c7',
                        textColor: isCritical ? '#ef4444' : '#d97706',
                        impact: `${item.healthImpact ?? 0} pts`,
                        iconType: isCritical ? 'critical' : 'warning',
                        iconColor: isCritical ? '#ef4444' : '#d97706',
                        iconBg: isCritical ? '#fef2f2' : '#fffbeb',
                        trend: null,
                    };
                });
            }

            setData(prev => ({
                ...prev,
                alertSummary,
                ...(issues.length > 0 ? { issues } : {}),
            }));
         } catch (err) {
             console.error('[useSiteHealthAnalytics] refetchAlertsAndIssues error:', err);
         }
     }, [siteId, startDate, endDate]);

    // ─── Gauge + DualLine Re-fetcher ────────────────────────────────────────────
    // Re-fetches health-overview (gauge score/status/recommendations) and
    // health-vs-revenue (dualLine chart) on REST sync. Keeps gauge up-to-date
    // in non-live ranges (7D/15D/30D) where direct WS overlay is disabled.
    const refetchGaugeAndTrend = useCallback(async () => {
        if (!siteId) return;
        try {
            let options = {};
            if (typeof dateRange === 'object' && dateRange.startDate && dateRange.endDate) {
                options = { startDate: dateRange.startDate, endDate: dateRange.endDate };
            } else {
                options = { days: parseDays(dateRange) };
            }
            const days = options.days ?? parseDays(dateRange);

            const [overviewResult, healthVsRevenueResult] = await Promise.allSettled([
                healthAnalyticsService.getHealthOverview(siteId, options),
                healthAnalyticsService.getHealthvsRevenue({ ...options, days: days <= 1 ? 0 : options.days, siteId }),
            ]);

            const overviewData = overviewResult.status === 'fulfilled' ? overviewResult.value?.data : null;
            const healthVsRevenueData = healthVsRevenueResult.status === 'fulfilled' ? healthVsRevenueResult.value?.data : null;

            if (!overviewData && !healthVsRevenueData) return;

            setData(prev => {
                const currentScore = overviewData?.healthScore ?? prev.gauge?.score ?? 0;
                const scoreLabel = overviewData?.status ?? getHealthStatus(currentScore).label;
                const statusColor = getHealthStatus(currentScore).color;

                let dualLine = prev.dualLine;
                if (Array.isArray(healthVsRevenueData) && healthVsRevenueData.length > 0) {
                    dualLine = healthVsRevenueData.map(item => {
                        const rawDate = item.timestamp || item.date || item.snapshotTime;
                        return {
                            date: formatDateLabel(rawDate, days <= 1),
                            dateKey: rawDate,
                            health: Math.round((item.healthScore ?? 0) * 10) / 10,
                            revenue: Math.round((item.revenue ?? 0) * 100) / 100,
                            status: item.status,
                        };
                    });
                }

                return {
                    ...prev,
                    gauge: {
                        score: Math.round(currentScore),
                        color: statusColor,
                        label: scoreLabel,
                        pieData: [
                            { value: Math.round(currentScore), color: statusColor },
                            { value: 100 - Math.round(currentScore), color: '#f1f5f9' },
                        ],
                    },
                    dualLine,
                    recommendations: overviewData?.recommendations || prev.recommendations,
                };
            });
        } catch (err) {
            console.error('[useSiteHealthAnalytics] refetchGaugeAndTrend error:', err);
        }
    }, [siteId, dateRange]);

    useEffect(() => {
        fetchData();
        return () => {
            if (abortRef.current) abortRef.current.aborted = true;
        };
    }, [fetchData]);

    return { ...data, refetch: fetchData, refetchBillingAndEnergy, refetchAlertsAndIssues, refetchGaugeAndTrend };
}
