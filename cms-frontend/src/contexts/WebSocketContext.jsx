import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import config from '../config/api.config';
import { getStorageValue } from '../utils/storage';
import transactionService from '../services/transactions/transactionService';
import { useSiteContext } from './SiteContext';

const isDev = import.meta.env.DEV;
const log = (...args) => isDev && console.log(...args);
const logError = (...args) => isDev && console.error(...args);

const RECONNECT_INTERVAL_BASE = 2000;
const MAX_RECONNECT_INTERVAL = 30000;
const MAX_RECONNECT_ATTEMPTS = 5;

export const ConnectionStatus = {
    CONNECTING: 'CONNECTING',
    OPEN: 'OPEN',
    CLOSING: 'CLOSING',
    CLOSED: 'CLOSED',
    ERROR: 'ERROR',
};

const defaultWebSocketContext = {
    connectionStatus: ConnectionStatus.CLOSED,
    recentTransactions: [],
    recentAlerts: [],
    triggerRestSync: 0,
    wsChargers: {},
    wsOverview: null,
    wsSiteTelemetry: {},
    wsSiteTransactionKPI: {},
    wsDashboardKPI: null,
    wsAlertSummary: {},
    wsSiteHealth: {},
    wsHealthRanking: null,
    wsCompanyKPI: null,
    wsCompanyHealth: null,
    wsInfrastructure: null,
    wsTransactionKPI: null,
    recentOcppLogs: [],
    wsMeterValues: {},
    wsRevenueSummary: null,
    wsSiteRevenueShare: null,
    wsHierarchyTree: null,
    wsHierarchyDetails: null,
    error: null,
    gaveUp: false,
    reconnect: () => {},
    disconnect: () => {}
};

const WebSocketContext = createContext(defaultWebSocketContext);

export const WebSocketProvider = ({ children }) => {
    const { selectedSiteId } = useSiteContext();
    const selectedSiteIdRef = useRef(selectedSiteId);

    useEffect(() => {
        selectedSiteIdRef.current = selectedSiteId;
    }, [selectedSiteId]);

    const [connectionStatus, setConnectionStatus] = useState(ConnectionStatus.CLOSED);
    const [billingConnectionStatus, setBillingConnectionStatus] = useState(ConnectionStatus.CLOSED);
    const [wsChargers, setWsChargers] = useState({});
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [recentAlerts, setRecentAlerts] = useState([]);
    const [wsSiteHealth, setWsSiteHealth] = useState({});
    const [triggerRestSync, setTriggerRestSync] = useState(0);

    const [error, setError] = useState(null);
    const [gaveUp, setGaveUp] = useState(false);

    // Telemetry and OCPP log states
    const [wsOverview, setWsOverview] = useState({});
    const [wsDashboardKPI, setWsDashboardKPI] = useState(null);
    const [wsCompanyKPI, setWsCompanyKPI] = useState(null);
    const [wsTransactionKPI, setWsTransactionKPI] = useState(null);
    const [wsSiteTelemetry, setWsSiteTelemetry] = useState({});
    const [wsSiteTransactionKPI, setWsSiteTransactionKPI] = useState({});
    const [wsCompanyHealth, setWsCompanyHealth] = useState(null);
    const [wsInfrastructure, setWsInfrastructure] = useState([]);
    const [wsHealthRanking, setWsHealthRanking] = useState([]);
    const [recentOcppLogs, setRecentOcppLogs] = useState([]);
    const [wsMeterValues, setWsMeterValues] = useState({});
    const [wsAlertSummary, setWsAlertSummary] = useState({});
    const [wsRevenueSummary, setWsRevenueSummary] = useState(null);
    const [wsSiteRevenueShare, setWsSiteRevenueShare] = useState(null);
    const [wsHierarchyTree, setWsHierarchyTree] = useState(null);
    const [wsHierarchyDetails, setWsHierarchyDetails] = useState(null);

    // Main dashboard socket
    const socketRef = useRef(null);
    const reconnectTimeoutRef = useRef(null);
    const reconnectAttemptsRef = useRef(0);
    const isUnmountedRef = useRef(false);
    const rawWsEventsRef = useRef([]);

    // Billing intelligence socket
    const billingSocketRef = useRef(null);
    const billingReconnectTimeoutRef = useRef(null);
    const billingReconnectAttemptsRef = useRef(0);

    useEffect(() => {
        window.downloadWsLogs = () => {
            const events = rawWsEventsRef.current;
            const blob = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `websocket_events_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
            a.click();
            URL.revokeObjectURL(url);
            console.log(`[WS] Exported ${events.length} captured WebSocket events to file.`);
        };
    }, []);

    // handleMessage dependency array
    const handleMessage = useCallback((data) => {
        if (!data || typeof data !== 'object') return;

        const section = data.section || '';
        const eventName = data.eventName || '';
        const eventType = data.eventType || eventName || data.type || data.event || section || (data.messageType ? 'OCPP_LOG' : null);
        const subType = data.subType || data.action || section || '';
        const chargerId = data.chargerId || data.charger_id || data.chargePointId;
        const connectorId = data.connectorId || data.connector_id;
        const transactionId = data.transactionId || data.transaction_id;
        const siteId = data.siteId || data.site_id;
        const {
            chargerState, connectorStatus, timestamp, alertSeverity,
            alertCode, message, customerId, customerName,
            siteName, companyId, userId, userName,
            vendorErrorCode, innerArray
        } = data;

        log('[WS] handleMessage - Received:', eventType, subType || '', 'siteId:', siteId, 'chargerId:', chargerId || 'N/A');

        // 1. Charger and Connector Status Updates
        if (chargerId && (eventType === 'CHARGER_STATUS' || eventType === 'CONNECTOR_STATUS' || eventType === 'TRANSACTION')) {
            setWsChargers((prevChargers) => {
                const newChargers = { ...prevChargers };
                const currentCharger = newChargers[chargerId] || {
                    chargerId,
                    state: null,
                    connectors: {},
                    transactionId: null,
                    lastUpdated: Date.now(),
                };

                const updatedCharger = {
                    ...currentCharger,
                    connectors: { ...currentCharger.connectors },
                    clientReceivedAt: Date.now(),
                };
                if (siteId) updatedCharger.siteId = siteId;

                switch (subType) {
                    case 'HEARTBEAT':
                    case 'CHARGER_STATE_CHANGED':
                        if (chargerState) updatedCharger.state = chargerState;
                        else if (!updatedCharger.state) updatedCharger.state = 'AVAILABLE';
                        updatedCharger.connectionStatus = 'ONLINE';
                        break;
                    case 'CHARGER_OFFLINE':
                        updatedCharger.state = 'OFFLINE';
                        updatedCharger.connectionStatus = 'OFFLINE';
                        break;
                    case 'CONNECTOR_STATUS_CHANGED':
                        if (connectorId) {
                            updatedCharger.connectors[connectorId] = {
                                status: connectorStatus,
                                errorCode: alertCode || null,
                                vendorErrorCode: vendorErrorCode || null,
                                timestamp: timestamp,
                                clientReceivedAt: Date.now(),
                            };
                        }
                        if (chargerState) updatedCharger.state = chargerState;
                        break;
                    case 'TRANSACTION_STARTED':
                        if (transactionId) updatedCharger.transactionId = transactionId;
                        if (chargerState) updatedCharger.state = chargerState;
                        if (connectorId) {
                            updatedCharger.connectors[connectorId] = { status: 'Charging', timestamp: timestamp, clientReceivedAt: Date.now() };
                        }
                        break;
                    case 'TRANSACTION_STOPPED':
                        if (connectorId && updatedCharger.connectors[connectorId]) {
                            updatedCharger.connectors[connectorId] = { status: 'Available', timestamp: timestamp, clientReceivedAt: Date.now() };
                        }
                        updatedCharger.transactionId = null;
                        if (chargerState) updatedCharger.state = chargerState;
                        break;
                    default:
                        if (chargerState) updatedCharger.state = chargerState;
                }

                // Recalculate overall state based on connector statuses in real-time
                const recalculateChargerState = (charger) => {
                    if (charger.connectionStatus === 'OFFLINE') {
                        return 'OFFLINE';
                    }
                    const connectorsList = Object.values(charger.connectors || {});
                    if (connectorsList.length === 0) {
                        return charger.state || 'AVAILABLE';
                    }

                    const total = connectorsList.length;
                    const faulted = connectorsList.filter(c => c.status?.toUpperCase() === 'FAULTED').length;
                    const charging = connectorsList.filter(c => {
                        const s = c.status?.toUpperCase();
                        return s === 'CHARGING' || s === 'SUSPENDEDEV' || s === 'SUSPENDEDEVSE' || s === 'PREPARING';
                    }).length;
                    const unavailable = connectorsList.filter(c => c.status?.toUpperCase() === 'UNAVAILABLE').length;

                    if (faulted === total) return 'FAULTED';
                    if (faulted > 0) return 'PARTIALLY_FAULTED';
                    if (charging > 0) return 'CHARGING';
                    if (unavailable === total) return 'UNAVAILABLE';
                    return 'AVAILABLE';
                };

                updatedCharger.state = recalculateChargerState(updatedCharger);
                updatedCharger.lastUpdated = timestamp || Date.now();
                newChargers[chargerId] = updatedCharger;
                return newChargers;
            });
        }

        // 2. Transactions
        if (eventType === 'TRANSACTION') {
            const newTransaction = {
                id: transactionId || `ws-${Date.now()}`,
                transactionId,
                chargerId,
                connectorId,
                siteId,
                companyId,
                userId,
                userName,
                customerId,
                customerName,
                status: subType === 'TRANSACTION_STARTED' ? 'Active' : 'Completed',
                startTime: subType === 'TRANSACTION_STARTED' ? timestamp : null,
                stopTime: subType === 'TRANSACTION_STOPPED' ? timestamp : null,
                timestamp: timestamp || new Date().toISOString()
            };

            setRecentTransactions(prev => [newTransaction, ...prev].slice(0, 50));
            setTriggerRestSync(prev => prev + 1);
        }

        // 3. Alerts
        if (eventType === 'ALERT') {
            const alertId = data.alertId || data.id || payloadData?.id;
            const cId = chargerId || payloadData?.chargerId;
            const codeVal = alertCode || payloadData?.code;

            if (subType === 'ALERT_RAISED') {
                const newAlert = {
                    id: alertId || `ws-${Date.now()}`,
                    chargerId: cId,
                    connectorId,
                    siteId,
                    companyId,
                    code: codeVal,
                    severity: alertSeverity,
                    message: message || `Alert Code ${codeVal} triggered`,
                    timestamp: timestamp || new Date().toISOString(),
                    status: 'Active'
                };

                setRecentAlerts(prev => [newAlert, ...prev].slice(0, 50));

                const currentSiteId = selectedSiteIdRef.current;
                const shouldToast = !currentSiteId || currentSiteId === 'ALL' || String(siteId) === String(currentSiteId);
                if (shouldToast) {
                    const severityLower = alertSeverity?.toLowerCase();
                    if (severityLower === 'critical') {
                        toast.error(`CRITICAL FAULT: ${cId || 'Charger'} - ${codeVal || 'Alert'}`, { duration: 6000 });
                    } else if (severityLower === 'high') {
                        toast(`⚠️ HIGH ALERT: ${cId || 'Charger'} - ${codeVal || 'Alert'}`, { duration: 5000, icon: '⚠️' });
                    }
                }
            } else if (subType === 'ALERT_RESOLVED') {
                setRecentAlerts(prev => prev.filter(a =>
                    !(a.id === alertId || (a.chargerId === cId && a.code === codeVal))
                ));
            }
        }

        // 3b. Charger & Connector Status updates
        if (eventType === 'CHARGER_STATUS') {
            const cId = chargerId || data.payload?.chargerId;
            const sId = siteId || data.payload?.siteId;
            const sub = subType || data.payload?.subType;
            if (cId) {
                setWsChargers(prev => {
                    const existing = prev[cId] || {};
                    const isOffline = sub === 'CHARGER_OFFLINE';
                    return {
                        ...prev,
                        [cId]: {
                            ...existing,
                            chargerId: cId,
                            siteId: sId || existing.siteId,
                            connectionStatus: isOffline ? 'OFFLINE' : 'ONLINE',
                            state: isOffline ? 'OFFLINE' : (existing.state || 'AVAILABLE'),
                            lastUpdated: timestamp || data.payload?.timestamp || new Date().toISOString(),
                            connectors: existing.connectors || {}
                        }
                    };
                });
            }
        }

        if (eventType === 'CONNECTOR_STATUS') {
            const cId = chargerId || data.payload?.chargerId;
            const connId = connectorId || data.payload?.connectorId;
            const sId = siteId || data.payload?.siteId;
            const statusVal = data.payload?.connectorStatus || data.payload?.status;
            const errCode = data.payload?.alertCode || data.payload?.errorCode;
            if (cId && connId) {
                setWsChargers(prev => {
                    const existing = prev[cId] || {};
                    const existingConnectors = existing.connectors || {};
                    return {
                        ...prev,
                        [cId]: {
                            ...existing,
                            chargerId: cId,
                            siteId: sId || existing.siteId,
                            connectionStatus: existing.connectionStatus || 'ONLINE',
                            lastUpdated: timestamp || data.payload?.timestamp || new Date().toISOString(),
                            connectors: {
                                ...existingConnectors,
                                [connId]: {
                                    ...(existingConnectors[connId] || {}),
                                    status: statusVal,
                                    errorCode: errCode,
                                    timestamp: timestamp || data.payload?.timestamp || new Date().toISOString()
                                }
                            }
                        }
                    };
                });
            }
        }

        // 4. Site Health Changed — preserve object shape
        if (eventType === 'SITE_HEALTH_CHANGED') {
            const payloadObj = data.payload?.payload || data.payload || data;
            const sId = siteId || payloadObj?.siteId || data.siteId;
            if (sId) {
                const healthObj = {
                    siteId: sId,
                    siteName: payloadObj.siteName,
                    healthScore: payloadObj.healthScore,
                    status: payloadObj.status,
                    uptimePercentage: payloadObj.uptimePercentage,
                    occupancyPercentage: payloadObj.occupancyPercentage,
                    totalChargers: payloadObj.totalChargers,
                    offline: payloadObj.offline,
                    faulted: payloadObj.faulted,
                    available: payloadObj.available,
                    occupied: payloadObj.occupied,
                    timestamp: payloadObj.timestamp || data.timestamp,
                };
                setWsSiteHealth(prev => ({ ...prev, [sId]: healthObj }));
            }
        }

        // 5. Dashboard, Overview & Transaction KPIs
        const payloadData = data.payload || data;
        if (eventType === 'SITE_OVERVIEW_CHANGED') {
            setWsOverview(prev => ({ ...prev, ...payloadData }));
        }

        if (eventType === 'COMPANY_KPI_CHANGED') {
            setWsCompanyKPI(payloadData);
            if (!payloadData?.siteId) {
                setWsOverview(prev => ({ ...prev, ...payloadData }));
            }
        }

        if (eventType === 'DASHBOARD_KPI_CHANGED') {
            const sId = siteId || payloadData?.siteId || data.siteId;
            if (sId) {
                setWsSiteTelemetry(prev => ({
                    ...prev,
                    [sId]: { ...(prev[sId] || {}), ...payloadData, siteId: sId }
                }));
            } else {
                setWsDashboardKPI(payloadData);
                setWsOverview(prev => ({ ...prev, ...payloadData }));
            }
        }

        if (eventType === 'COMPANY_HEALTH_CHANGED') {
            setWsCompanyHealth(payloadData);
        }

        if (eventType === 'TRANSACTION_KPI_CHANGED') {
            const sId = siteId || payloadData?.siteId || data.siteId;
            if (sId) {
                setWsSiteTransactionKPI(prev => ({ ...prev, [sId]: payloadData }));
            } else {
                setWsTransactionKPI(payloadData);
            }
        }

        // 6. Site & Company Telemetry Changed
        if (eventType === 'SITE_TELEMETRY_CHANGED') {
            const sId = siteId || payloadData?.siteId || data.siteId;
            if (sId) {
                setWsSiteTelemetry(prev => {
                    const existing = prev[sId] || {};
                    const patch = { ...payloadData };
                    // Preserve non-zero telemetry metrics if SITE_TELEMETRY_CHANGED pushes zero ticks
                    ['uptime', 'averageUptime', 'utilization', 'totalRevenue', 'revenue', 'totalEnergyConsumption', 'energyDelivered', 'healthScore', 'status'].forEach(k => {
                        if ((patch[k] === 0 || patch[k] == null) && existing[k] != null && existing[k] !== 0) {
                            patch[k] = existing[k];
                        }
                    });
                    ['uptimeChange', 'utilizationChange', 'revenueChange', 'energyChange'].forEach(k => {
                        if ((patch[k] === -100 || patch[k] == null) && existing[k] != null && existing[k] !== -100) {
                            patch[k] = existing[k];
                        }
                    });
                    return {
                        ...prev,
                        [sId]: { ...existing, ...patch, siteId: sId }
                    };
                });
            }
        }

        if (eventType === 'COMPANY_TELEMETRY_CHANGED') {
            setWsCompanyHealth(prev => ({ ...prev, ...payloadData }));
        }

        // 7. Alert Summary Changed
        if (eventType === 'ALERT_SUMMARY_CHANGED') {
            const alertsList = Array.isArray(payloadData)
                ? payloadData
                : (Array.isArray(data.payload?.payload) ? data.payload.payload : null);
            if (Array.isArray(alertsList)) {
                setWsAlertSummary(prev => {
                    const next = { ...prev };
                    alertsList.forEach(item => {
                        if (item.siteId) next[item.siteId] = item;
                    });
                    return next;
                });
            } else if (payloadData.siteId && (payloadData.activeAlerts !== undefined || payloadData.criticalCount !== undefined)) {
                const sId = payloadData.siteId;
                setWsAlertSummary(prev => ({ ...prev, [sId]: payloadData.activeAlerts || payloadData }));
            }
        } else if (eventType === 'OCPP_LOG' && payloadData) {
            setRecentOcppLogs(prev => [payloadData, ...prev].slice(0, 100));
        } else if (eventType === 'METER_VALUES_CHANGED' && payloadData) {
            const { transactionId: tId, meterValue } = payloadData;
            if (tId && Array.isArray(meterValue)) {
                setWsMeterValues(prev => {
                    const existing = prev[tId] || [];
                    const newReadings = meterValue.flatMap(mv => {
                        const ts = mv.timestamp;
                        return (mv.sampledValue || []).map(sv => ({
                            timestamp: ts,
                            measurand: sv.measurand,
                            value: sv.value,
                            unit: sv.unit,
                            context: sv.context,
                            format: sv.format,
                            phase: sv.phase
                        }));
                    });
                    return {
                        ...prev,
                        [tId]: [...existing, ...newReadings].slice(-150)
                    };
                });
            }
        } else if (eventType === 'REVENUE_SUMMARY' || eventName === 'BILLING_SUMMARY_UPDATED' || section === 'REVENUE_SUMMARY') {
            const target = data.data || (typeof payloadData === 'object' ? payloadData?.data || payloadData : data);
            log('[WS] REVENUE_SUMMARY / BILLING_SUMMARY_UPDATED event received:', target);
            // Attach envelope siteId so consumers can distinguish company-wide (null) vs site-scoped pushes
            if (target) setWsRevenueSummary({ ...target, _envelopeSiteId: data.siteId ?? null });
        } else if (eventType === 'SITE_REVENUE_SHARE' || eventName === 'SITE_REVENUE_SHARE_UPDATED' || section === 'SITE_REVENUE_SHARE') {
            const target = data.data || (typeof payloadData === 'object' ? payloadData?.data || payloadData : data);
            log('[WS] SITE_REVENUE_SHARE event received:', target);
            if (target) setWsSiteRevenueShare(Array.isArray(target) ? target : { ...target, _envelopeSiteId: data.siteId ?? null });
        } else if (eventType === 'HIERARCHY_TREE' || eventName === 'HIERARCHY_TREE_UPDATED' || section === 'HIERARCHY_TREE') {
            const target = data.data || (typeof payloadData === 'object' ? payloadData?.data || payloadData : data);
            log('[WS] HIERARCHY_TREE event received:', target);
            if (target) setWsHierarchyTree(Array.isArray(target) ? target : { ...target, _envelopeSiteId: data.siteId ?? null });
        } else if (eventType === 'HIERARCHY_DETAILS' || eventName === 'HIERARCHY_DETAILS_UPDATED' || section === 'HIERARCHY_DETAILS') {
            const target = data.data || (typeof payloadData === 'object' ? payloadData?.data || payloadData : data);
            log('[WS] HIERARCHY_DETAILS event received:', target);
            if (target) setWsHierarchyDetails(Array.isArray(target) ? target : { ...target, _envelopeSiteId: data.siteId ?? null });
        }



        // 9. Smart Key-Signature Detector Fallback (for un-typed legacy raw frames)
        if (!eventType) {
            if (data.totalTransactions !== undefined && data.formattedAverageDuration !== undefined) {
                setWsTransactionKPI(data);
            } else if (data.availableNow !== undefined && data.energyKwh !== undefined) {
                setWsOverview(prev => ({ ...prev, ...data }));
            } else if (data.healthScore !== undefined && data.uptimePercentage !== undefined && data.siteId) {
                setWsSiteHealth(prev => ({ ...prev, [data.siteId]: data }));
                setWsSiteTelemetry(prev => ({ ...prev, [data.siteId]: data }));
            } else if (data.healthySites !== undefined && data.totalRevenue !== undefined) {
                setWsDashboardKPI(data);
                setWsOverview(prev => ({ ...prev, ...data }));
            } else if (data.avgHealthScore !== undefined && data.avgUptimePercentage !== undefined) {
                setWsDashboardKPI(prev => ({ ...prev, ...data }));
            }
        }
    }, []);

    const extractPayload = useCallback((obj) => {
        if (!obj || typeof obj !== 'object') return obj;
        let payloadObj = obj.payload || obj.data;
        if (typeof payloadObj === 'string') {
            try { payloadObj = JSON.parse(payloadObj); } catch (_) { }
        }
        if (payloadObj && typeof payloadObj === 'object' && !Array.isArray(payloadObj)) {
            if (payloadObj.payload && typeof payloadObj.payload === 'object') {
                if (Array.isArray(payloadObj.payload)) {
                    payloadObj.innerArray = payloadObj.payload;
                } else {
                    payloadObj = { ...payloadObj, ...payloadObj.payload };
                }
            }
            return { ...obj, ...payloadObj };
        }
        return obj;
    }, []);

    const dispatchParsed = useCallback((parsed) => {
        if (Array.isArray(parsed)) {
            parsed.forEach(item => handleMessage(extractPayload(item)));
        } else {
            handleMessage(extractPayload(parsed));
        }
    }, [handleMessage, extractPayload]);

    const connect = useCallback(() => {
        if (isUnmountedRef.current) return;

        if (socketRef.current?.readyState === WebSocket.OPEN || socketRef.current?.readyState === WebSocket.CONNECTING) {
            return;
        }

        setConnectionStatus(ConnectionStatus.CONNECTING);
        setError(null);

        try {
            const token = getStorageValue('token');
            if (!token) {
                setConnectionStatus(ConnectionStatus.CLOSED);
                return;
            }

            let wsUrl = config.websocketUrl;
            const urlObj = new URL(wsUrl);
            urlObj.searchParams.set('token', token);
            wsUrl = urlObj.toString();
            const socket = new WebSocket(wsUrl);
            socketRef.current = socket;

            socket.onopen = () => {
                if (isUnmountedRef.current) {
                    socket.close();
                    return;
                }
                if (socket !== socketRef.current) return;

                log('✅ Global WebSocket Connected!');
                setConnectionStatus(ConnectionStatus.OPEN);

                if (reconnectAttemptsRef.current > 0) {
                    setTriggerRestSync(prev => prev + 1);
                }

                reconnectAttemptsRef.current = 0;
                setError(null);
                if (reconnectTimeoutRef.current) {
                    clearTimeout(reconnectTimeoutRef.current);
                    reconnectTimeoutRef.current = null;
                }
            };

            socket.onmessage = (event) => {
                if (isUnmountedRef.current) return;
                log('[WS] Raw frame received:', event.data?.substring ? event.data.substring(0, 100) : event.data);
                rawWsEventsRef.current.push({ timestamp: new Date().toISOString(), rawData: event.data });
                try { dispatchParsed(JSON.parse(event.data)); } catch (err) { logError('❌ WS parse error:', err); }
            };

            socket.onclose = (event) => {
                if (isUnmountedRef.current) return;
                if (socket !== socketRef.current) {
                    log('🔌 Stale WebSocket closed (ignored):', event.code, event.reason);
                    return;
                }
                log('🔌 WebSocket closed:', event.code, event.reason);
                setConnectionStatus(ConnectionStatus.CLOSED);
                socketRef.current = null;
                if (event.code !== 1000) {
                    scheduleReconnect();
                }
            };

            socket.onerror = (error) => {
                if (socket !== socketRef.current) return;
                logError('❌ WebSocket error:', error);
                setError('Failed to connect to WebSocket server');
                setConnectionStatus(ConnectionStatus.ERROR);
            };
        } catch (error) {
            logError('❌ Failed to create WebSocket instance:', error);
            setError(error.message);
            setConnectionStatus(ConnectionStatus.ERROR);
            scheduleReconnect();
        }
    }, [dispatchParsed]);

    const connectBilling = useCallback(() => {
        if (isUnmountedRef.current) return;
        if (billingSocketRef.current?.readyState === WebSocket.OPEN || billingSocketRef.current?.readyState === WebSocket.CONNECTING) return;

        setBillingConnectionStatus(ConnectionStatus.CONNECTING);

        try {
            const token = getStorageValue('token');
            if (!token) { setBillingConnectionStatus(ConnectionStatus.CLOSED); return; }

            const urlObj = new URL(config.billingWebsocketUrl);
            urlObj.searchParams.set('token', token);
            const socket = new WebSocket(urlObj.toString());
            billingSocketRef.current = socket;

            socket.onopen = () => {
                if (isUnmountedRef.current) { socket.close(); return; }
                if (socket !== billingSocketRef.current) return;
                log('✅ Billing Intelligence WebSocket Connected!');
                setBillingConnectionStatus(ConnectionStatus.OPEN);
                billingReconnectAttemptsRef.current = 0;
            };

            socket.onmessage = (event) => {
                if (isUnmountedRef.current) return;
                log('[WS-Billing] Raw frame:', event.data?.substring?.(0, 100));
                try { dispatchParsed(JSON.parse(event.data)); } catch (err) { logError('❌ Billing WS parse error:', err); }
            };

            socket.onclose = (event) => {
                if (socket !== billingSocketRef.current) return;
                log('⚠️ Billing WebSocket Disconnected:', event.code, event.reason);
                if (!isUnmountedRef.current) {
                    setBillingConnectionStatus(ConnectionStatus.CLOSED);
                    if (event.code !== 1000 && billingReconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
                        const timeout = Math.min(
                            RECONNECT_INTERVAL_BASE * Math.pow(2, billingReconnectAttemptsRef.current),
                            MAX_RECONNECT_INTERVAL
                        );
                        if (billingReconnectTimeoutRef.current) clearTimeout(billingReconnectTimeoutRef.current);
                        billingReconnectTimeoutRef.current = setTimeout(() => {
                            if (isUnmountedRef.current) return;
                            billingReconnectAttemptsRef.current += 1;
                            connectBilling();
                        }, timeout);
                    }
                }
            };

            socket.onerror = (error) => {
                if (socket !== billingSocketRef.current) return;
                logError('❌ Billing Intelligence WebSocket error:', error);
                setBillingConnectionStatus(ConnectionStatus.ERROR);
            };
        } catch (error) {
            logError('❌ Failed to create Billing Intelligence WebSocket:', error);
            setBillingConnectionStatus(ConnectionStatus.ERROR);
        }
    }, [dispatchParsed]);

    const scheduleReconnect = useCallback(() => {
        if (isUnmountedRef.current) return;

        if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
            setGaveUp(true);
            setConnectionStatus(ConnectionStatus.ERROR);
            return;
        }

        const timeout = Math.min(RECONNECT_INTERVAL_BASE * Math.pow(2, reconnectAttemptsRef.current), MAX_RECONNECT_INTERVAL);

        if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);

        reconnectTimeoutRef.current = setTimeout(() => {
            if (isUnmountedRef.current) return;
            reconnectAttemptsRef.current += 1;
            connect();
        }, timeout);
    }, [connect]);

    const reconnect = useCallback(() => {
        reconnectAttemptsRef.current = 0;
        setGaveUp(false);
        setError(null);
        if (socketRef.current) {
            socketRef.current.close();
            socketRef.current = null;
        }
        connect();
    }, [connect]);

    const disconnect = useCallback(() => {
        if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
            reconnectTimeoutRef.current = null;
        }
        if (socketRef.current) {
            socketRef.current.close(1000, 'Client disconnected');
            socketRef.current = null;
        }
        if (billingReconnectTimeoutRef.current) {
            clearTimeout(billingReconnectTimeoutRef.current);
            billingReconnectTimeoutRef.current = null;
        }
        if (billingSocketRef.current) {
            billingSocketRef.current.close(1000, 'Client disconnected');
            billingSocketRef.current = null;
        }
        setConnectionStatus(ConnectionStatus.CLOSED);
        setBillingConnectionStatus(ConnectionStatus.CLOSED);
    }, []);

    useEffect(() => {
        isUnmountedRef.current = false;
        connect();
        connectBilling();
        return () => {
            isUnmountedRef.current = true;
            if (socketRef.current) socketRef.current.close(1000, 'Component unmounting');
            if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
            if (billingSocketRef.current) billingSocketRef.current.close(1000, 'Component unmounting');
            if (billingReconnectTimeoutRef.current) clearTimeout(billingReconnectTimeoutRef.current);
        };
    }, [connect, connectBilling]);

    useEffect(() => {
        setWsChargers({});
        setRecentTransactions([]);
        setRecentAlerts([]);
        setRecentOcppLogs([]);
        setWsMeterValues({});
    }, [selectedSiteId]);

    return (
        <WebSocketContext.Provider value={{
            connectionStatus,
            billingConnectionStatus,
            wsChargers,
            recentTransactions,
            recentAlerts,
            wsSiteHealth,
            wsOverview,
            wsDashboardKPI,
            wsCompanyKPI,
            wsTransactionKPI,
            wsSiteTelemetry,
            wsSiteTransactionKPI,
            wsCompanyHealth,
            wsInfrastructure,
            wsHealthRanking,
            recentOcppLogs,
            wsMeterValues,
            wsAlertSummary,
            wsRevenueSummary,
            wsSiteRevenueShare,
            wsHierarchyTree,
            wsHierarchyDetails,
            triggerRestSync,
            error,
            gaveUp,
            reconnect,
            disconnect
        }}>
            {children}
        </WebSocketContext.Provider>
    );
};

export const useGlobalWebSocket = () => {
    const context = useContext(WebSocketContext);
    return context || defaultWebSocketContext;
};
