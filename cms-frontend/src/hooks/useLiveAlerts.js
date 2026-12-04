import { useMemo } from 'react';

/**
 * Merges REST-fetched alerts with live WebSocket alert updates.
 * Deduplicates by alert ID or chargerId+code composite key.
 *
 * @param {Array} alerts - Alerts from REST API
 * @param {Array} recentAlerts - Live alerts from WebSocket
 * @param {string|null} siteId - Optional siteId to filter WS alerts (used on SiteDetail)
 * @returns {Array} Deduplicated alert list with newest first
 */
export function useLiveAlerts(alerts, recentAlerts, siteId = null) {
    return useMemo(() => {
        let filteredRecent = recentAlerts || [];

        // If siteId is provided, only include WS alerts for that site
        if (siteId && filteredRecent.length > 0) {
            filteredRecent = filteredRecent.filter(a => String(a.siteId) === String(siteId));
        }

        if (filteredRecent.length === 0) return alerts;

        const map = new Map();
        [...filteredRecent, ...(alerts || [])].forEach(a => {
            const key = a.id || `${a.chargerId}-${a.code}`;
            if (!map.has(key)) map.set(key, a);
        });
        return Array.from(map.values());
    }, [alerts, recentAlerts, siteId]);

}
