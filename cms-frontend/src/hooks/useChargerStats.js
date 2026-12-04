import { useMemo } from 'react';
import { parseIST } from '../utils/dateUtils';

/**
 * Computes charger utilization stats from live charger data.
 * Priority-based, mutually exclusive classification:
 * 1) Offline  — disconnected
 * 2) Faulted  — connected but faulted
 * 3) Charging — connected, healthy, actively charging/preparing
 * 4) Available — everything else
 *
 * @param {Array} liveChargers - Merged charger array
 * @returns {{ available, charging, offline, faulted, online, percentage }}
 */
export function useUtilization(liveChargers) {
    return useMemo(() => {
        if (liveChargers.length === 0) {
            return { available: 0, charging: 0, offline: 0, faulted: 0, online: 0, percentage: 0 };
        }

        let offline = 0, faulted = 0, charging = 0, available = 0;
        liveChargers.forEach(c => {
            const connStatus = (c.connectionStatus ?? '').toUpperCase();
            const state = (c.state ?? '').toUpperCase();
            if (connStatus === 'OFFLINE') {
                offline++;
            } else if (state === 'FAULTED' || state === 'PARTIALLY_FAULTED') {
                faulted++;
            } else if (state === 'CHARGING' || state === 'PREPARING') {
                charging++;
            } else {
                available++;
            }
        });

        const online = liveChargers.filter(c => (c.connectionStatus ?? c.state) === 'ONLINE').length;
        const total = liveChargers.length;
        const percentage = Math.round(((charging + available) / total) * 100);

        return { available, charging, offline, faulted, online, percentage };
    }, [liveChargers]);
}

/**
 * Computes alert summary stats (critical count, warning count, recent alerts).
 *
 * @param {Array} liveAlerts - Merged alert array
 * @param {number} recentCount - Number of recent alerts to return (default: 3)
 * @returns {{ criticalCount, warningCount, recentAlerts }}
 */
export function useAlertStats(liveAlerts, recentCount = 3) {
    return useMemo(() => {
        const sorted = [...liveAlerts].sort(
            (a, b) => new Date(b.createdAt || b.timestamp) - new Date(a.createdAt || a.timestamp)
        );

        return {
            criticalCount: liveAlerts.filter(a => (a.severity || '').toUpperCase() === 'CRITICAL').length,
            warningCount: liveAlerts.filter(
                a => (a.severity || '').toUpperCase() === 'WARNING' || (a.severity || '').toUpperCase() === 'HIGH'
            ).length,
            recentAlerts: sorted.slice(0, recentCount),
        };
    }, [liveAlerts, recentCount]);
}

/**
 * Computes performance metrics from filtered transactions.
 *
 * @param {Array} filteredTransactions - Transactions already filtered by time range
 * @returns {{ totalEnergy, avgDuration, avgEnergy, sessionCount }}
 */
export function usePerformanceMetrics(filteredTransactions) {
    return useMemo(() => {
        const totalEnergy = filteredTransactions.reduce((s, t) => s + (t.energyConsumedKwh || 0), 0);
        const completed = filteredTransactions.filter(t => t.startTime && t.endTime);
        const avgDuration = completed.length > 0
            ? completed.reduce((s, t) => s + (parseIST(t.endTime) - parseIST(t.startTime)), 0) / completed.length / 60000
            : 0;
        const avgEnergy = completed.length > 0 ? totalEnergy / completed.length : 0;

        return { totalEnergy, avgDuration, avgEnergy, sessionCount: filteredTransactions.length };
    }, [filteredTransactions]);
}
