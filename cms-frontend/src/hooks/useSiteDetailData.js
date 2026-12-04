import { useState, useCallback, useEffect, useRef } from 'react';
import { siteService, chargerService, transactionService } from '../services';
import alertService from '../services/alerts/alertService';
import siteOverviewService from '../services/sites/siteOverviewService';
import customerService from '../services/customers/customerService';
import { handleApiError } from '../utils/errorHandler';

/**
 * Custom hook encapsulating ALL data fetching and state management for the SiteDetail page.
 * Extracts ~200 lines of state + fetch logic out of SiteDetail.jsx.
 *
 * @param {string} siteId - The site ID from URL params
 * @returns {object} All site detail data + loading state + fetch functions
 */
export function useSiteDetailData(siteId) {
    const [siteInfo, setSiteInfo] = useState(null);
    const siteInfoRef = useRef(null);
    siteInfoRef.current = siteInfo;
    const [siteTelemetry, setSiteTelemetry] = useState(null);
    const [chargers, setChargers] = useState([]);
    const [connectors, setConnectors] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [alertSummary, setAlertSummary] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [customersMap, setCustomersMap] = useState({});
    const customersMapRef = useRef({});
    customersMapRef.current = customersMap;
    const [loading, setLoading] = useState(true);
    const [telemetryLoading, setTelemetryLoading] = useState(true);
    const [chargersLoading, setChargersLoading] = useState(true);

    // Section-specific loading/loaded states
    const [connectorsLoading, setConnectorsLoading] = useState(false);
    const [connectorsLoaded, setConnectorsLoaded] = useState(false);
    const [alertsLoading, setAlertsLoading] = useState(false);
    const [alertsLoaded, setAlertsLoaded] = useState(false);
    const [transactionsLoading, setTransactionsLoading] = useState(false);
    const [transactionsLoaded, setTransactionsLoaded] = useState(false);

    const [restFetchedAt, setRestFetchedAt] = useState(() => Date.now());
    const isFetchingRef = useRef(false);

    // ─── Data Fetching Methods ──────────────────────────────────────────
    const fetchTopData = useCallback(async (isRefresh = false, days = 0) => {
        if (!siteId) return;
        if (!isRefresh) {
            setTelemetryLoading(true);
            setChargersLoading(true);
            if (!siteInfoRef.current) {
                setLoading(true);
            }
        }
        localStorage.setItem('selectedSiteId', siteId);
        try {
            const companyId = siteOverviewService.getCompanyId();
            
            const sitePromise = siteService.getSiteById(companyId, siteId)
                .then(res => {
                    setSiteInfo(res);
                    setLoading(false);
                })
                .catch(e => {
                    console.error('❌ Site fetch failed:', e.message);
                    setLoading(false);
                });

            const infraPromise = siteService.getSiteInfrastructure({ days })
                .then(res => {
                    const siteInfra = Array.isArray(res)
                        ? res.find(s => String(s.siteId) === String(siteId))
                        : null;
                    setSiteTelemetry(siteInfra);
                })
                .catch(e => {
                    console.warn('⚠️ Infrastructure fetch failed:', e.message);
                })
                .finally(() => {
                    setTelemetryLoading(false);
                });

            const chargersPromise = chargerService.getChargersBySite(siteId)
                .then(res => {
                    setChargers(Array.isArray(res) ? res : res.chargers || res.data?.data || []);
                })
                .catch(e => {
                    console.warn('⚠️ Site chargers fetch failed:', e.message);
                })
                .finally(() => {
                    setChargersLoading(false);
                });

            await Promise.all([sitePromise, infraPromise, chargersPromise]);
        } catch (error) {
            handleApiError(error, 'Failed to fetch top site detail telemetry');
        }
    }, [siteId]);

    const fetchConnectorsStatus = useCallback(async () => {
        if (!siteId) return;
        setConnectorsLoading(true);
        try {
            const connectorData = await chargerService.getConnectorsStatusBySite(siteId).catch(e => { console.warn('⚠️ Site connectors fetch failed:', e.message); return []; });
            setConnectors(Array.isArray(connectorData) ? connectorData : connectorData.data?.data || []);
            setConnectorsLoaded(true);
        } catch (error) {
            console.error('Failed to fetch connector status:', error);
        } finally {
            setConnectorsLoading(false);
        }
    }, [siteId]);

    const fetchAlerts = useCallback(async () => {
        if (!siteId) return;
        setAlertsLoading(true);
        try {
            const [alertData, alertSummaryData] = await Promise.all([
                alertService.searchAlertsBySite(siteId, { page: 0, size: 100, resolved: false }).catch(e => { console.warn('⚠️ Alerts search failed:', e.message); return { content: [] }; }),
                alertService.getAlertSummaryBySite(siteId).catch(e => { console.warn('⚠️ Alert summary fetch failed:', e.message); return null; }),
            ]);
            setAlerts(Array.isArray(alertData) ? alertData : alertData.content || alertData.data?.data || []);
            setAlertSummary(alertSummaryData);
            setAlertsLoaded(true);
        } catch (error) {
            console.error('Failed to fetch alerts:', error);
        } finally {
            setAlertsLoading(false);
        }
    }, [siteId]);

    const fetchTransactions = useCallback(async () => {
        if (!siteId) return;
        setTransactionsLoading(true);
        try {
            const txnData = await transactionService.getAllTransactions(siteId).catch(e => {
                console.warn('⚠️ Transactions fetch failed:', e.message);
                return [];
            });

            const txnList = Array.isArray(txnData) ? txnData : txnData.transactions || txnData.data?.data || [];
            txnList.sort((a, b) => new Date(b.startTime || 0) - new Date(a.startTime || 0));
            setTransactions(txnList);

            // Get unique customer IDs from transactions
            const customerIds = [...new Set(txnList.map(t => t.customerId).filter(Boolean))];
            
            // Filter to only those not already resolved in the customersMap cache
            const unresolvedIds = customerIds.filter(id => !customersMapRef.current[id]);

            if (unresolvedIds.length > 0) {
                const customerPromises = unresolvedIds.map(id => 
                    customerService.getCustomerById(id)
                        .then(customer => ({
                            id,
                            name: customer ? [customer.firstName, customer.lastName].filter(Boolean).join(' ') : `Customer #${id}`
                        }))
                        .catch(() => ({
                            id,
                            name: `Customer #${id}`
                        }))
                );

                const resolvedCustomers = await Promise.all(customerPromises);

                setCustomersMap(prev => {
                    const next = { ...prev };
                    resolvedCustomers.forEach(c => {
                        next[c.id] = c.name;
                    });
                    return next;
                });
            }

            setTransactionsLoaded(true);
        } catch (error) {
            console.error('Failed to fetch transactions:', error);
        } finally {
            setTransactionsLoading(false);
        }
    }, [siteId]);

    // ─── Main Data Fetch / REST Sync ────────────────────────────────────
    const fetchData = useCallback(async (isRefresh = false, days = 0) => {
        if (!siteId || isFetchingRef.current) return;

        isFetchingRef.current = true;
        const fetchStartTime = Date.now();

        try {
            const promises = [fetchTopData(isRefresh, days)];
            if (connectorsLoaded) {
                promises.push(fetchConnectorsStatus());
            }
            if (alertsLoaded) {
                promises.push(fetchAlerts());
            }
            if (transactionsLoaded) {
                promises.push(fetchTransactions());
            }
            await Promise.all(promises);
            setRestFetchedAt(fetchStartTime);
        } catch (error) {
            console.error('REST sync error:', error);
        } finally {
            isFetchingRef.current = false;
        }
    }, [siteId, fetchTopData, fetchConnectorsStatus, fetchAlerts, fetchTransactions, connectorsLoaded, alertsLoaded, transactionsLoaded]);

    // Initial fetch of top data only
    useEffect(() => {
        fetchTopData();
    }, [fetchTopData]);

    return {
        siteInfo,
        siteTelemetry,
        chargers,
        connectors,
        alerts,
        alertSummary,
        transactions,
        customersMap,
        loading,
        telemetryLoading,
        chargersLoading,
        connectorsLoading,
        connectorsLoaded,
        alertsLoading,
        alertsLoaded,
        transactionsLoading,
        transactionsLoaded,
        restFetchedAt,
        fetchData,
        fetchTopData,
        fetchConnectorsStatus,
        fetchAlerts,
        fetchTransactions,
    };
}
