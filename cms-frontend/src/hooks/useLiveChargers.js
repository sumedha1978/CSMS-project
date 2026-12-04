import { useMemo } from 'react';

/**
 * Merges REST-fetched chargers with live WebSocket state.
 * Only applies WS updates that arrived after the REST fetch to avoid stale overwrites.
 *
 * @param {Array} chargers - Chargers from REST API
 * @param {Object} wsChargers - Live charger state map from WebSocket { chargerId: { state, connectionStatus, ... } }
 * @param {number} restFetchedAt - Timestamp (ms) when the REST data was fetched
 * @returns {Array} Chargers with live state merged in
 */
export function useLiveChargers(chargers, wsChargers, liveConnectors = []) {
    return useMemo(() => {
        const wsMap = wsChargers || {};
        return chargers.map(c => {
            const wsState = wsMap[c.chargerId];
            const connectionStatus = wsState ? (wsState.connectionStatus || c.connectionStatus) : c.connectionStatus;
            
            // Recalculate state based on liveConnectors
            const chargerConnectors = liveConnectors.filter(conn => conn.chargerId === c.chargerId);
            let state = c.state;
            if (connectionStatus === 'OFFLINE') {
                state = 'OFFLINE';
            } else if (chargerConnectors.length > 0) {
                const total = chargerConnectors.length;
                const faulted = chargerConnectors.filter(conn => (conn.status || '').toUpperCase() === 'FAULTED').length;
                const charging = chargerConnectors.filter(conn => {
                    const s = (conn.status || '').toUpperCase();
                    return s === 'CHARGING' || s === 'SUSPENDEDEV' || s === 'SUSPENDEDEVSE' || s === 'PREPARING';
                }).length;
                const unavailable = chargerConnectors.filter(conn => (conn.status || '').toUpperCase() === 'UNAVAILABLE').length;

                if (faulted === total) state = 'FAULTED';
                else if (faulted > 0) state = 'PARTIALLY_FAULTED';
                else if (charging > 0) state = 'CHARGING';
                else if (unavailable === total) state = 'UNAVAILABLE';
                else state = 'AVAILABLE';
            } else if (wsState) {
                state = wsState.state || c.state;
            }

            return {
                ...c,
                state,
                connectionStatus,
                lastHeartbeat: wsState ? (wsState.lastUpdated || c.lastHeartbeat) : c.lastHeartbeat,
            };
        });
    }, [chargers, wsChargers, liveConnectors]);
}

/**
 * Merges REST-fetched connectors with live WebSocket connector updates.
 * Returns a flat array suitable for passing to ChargerTable.
 *
 * @param {Array} connectors - Connectors from REST API
 * @param {Object} wsChargers - Live charger state map from WebSocket (contains nested `connectors` per charger)
 * @returns {Array} Flat connector array with live state merged
 */
export function useLiveConnectors(connectors, wsChargers) {
    return useMemo(() => {
        const map = {};

        // 1. Base from REST API (source of truth on page load)
        connectors.forEach(conn => {
            if (!map[conn.chargerId]) map[conn.chargerId] = [];
            map[conn.chargerId].push({ ...conn });
        });

        // 2. Overlay WebSocket connector updates
        const wsMap = wsChargers || {};
        Object.keys(wsMap).forEach(chargerId => {
            const wsState = wsMap[chargerId];
            const isOffline = wsState.connectionStatus === 'OFFLINE';

            if (!map[chargerId]) map[chargerId] = [];

            // If the charger is offline, force all existing connectors to Unavailable
            if (isOffline) {
                map[chargerId].forEach(conn => {
                    conn.status = 'Unavailable';
                });
            }

            if (!wsState.connectors || Object.keys(wsState.connectors).length === 0) return;

            Object.entries(wsState.connectors).forEach(([connId, wsConn]) => {
                const existingConn = map[chargerId].find(c => String(c.connectorId) === String(connId));
                const targetStatus = isOffline ? 'Unavailable' : wsConn.status;
                if (existingConn) {
                    if (targetStatus) existingConn.status = targetStatus;
                    if (wsConn.hasOwnProperty('errorCode')) existingConn.errorCode = wsConn.errorCode;
                    if (wsConn.hasOwnProperty('vendorErrorCode')) existingConn.vendorErrorCode = wsConn.vendorErrorCode;
                    if (wsConn.timestamp) existingConn.lastStatusUpdate = wsConn.timestamp;
                } else if (targetStatus) {
                    map[chargerId].push({
                        chargerId,
                        connectorId: Number(connId),
                        status: targetStatus,
                        errorCode: wsConn.errorCode || null,
                        vendorErrorCode: wsConn.vendorErrorCode || null,
                        lastStatusUpdate: wsConn.timestamp,
                    });
                }
            });
        });

        return Object.values(map).flat();
    }, [connectors, wsChargers]);
}
