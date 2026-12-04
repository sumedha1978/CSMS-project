import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Card, Divider } from '@mui/material';
import toast from 'react-hot-toast';
import chargerService from '../../../services/chargers/chargerService';
import { handleApiError } from '../../../utils/errorHandler';
import { downloadCsvBlob } from '../../../utils/downloadCsv';
import { calculateChargerStats } from './chargerUtils';
import ChargerHeader from './ChargerHeader';
import ChargerFilters from './ChargerFilters';
import ChargerStatsCards from './ChargerStatsCards';
import ChargerTable from './ChargerTable';
import AddChargerDialog from './AddChargerDialog';
import EditChargerDialog from './EditChargerDialog';
import { useGlobalWebSocket } from '../../../contexts/WebSocketContext';
import { useSiteContext } from '../../../contexts/SiteContext';

export default function ChargerManagement() {
    const location = useLocation();
    const navigate = useNavigate();

    // WebSocket & Site context
    const { wsChargers, wsInfrastructure, wsSiteHealth, connectionStatus, triggerRestSync } = useGlobalWebSocket();
    const { selectedSiteId, sites, changeSite } = useSiteContext();

    // Charger data state
    const [allChargers, setAllChargers] = useState([]);
    const [connectors, setConnectors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);


    // Filter State
    const initialSearch = location.state?.searchQuery || '';
    const [searchQuery, setSearchQuery] = useState(initialSearch);
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(initialSearch);
    const [statusFilter, setStatusFilter] = useState(location.state?.status || 'all');
    const [siteStatusFilter, setSiteStatusFilter] = useState(location.state?.siteStatus || 'all');
    const [siteHealthFilter, setSiteHealthFilter] = useState('all');
    const [vendorFilter, setVendorFilter] = useState('all');


    // Pagination State
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [exporting, setExporting] = useState(false);

    // Add Charger Dialog State
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [addingCharger, setAddingCharger] = useState(false);


    // Edit Charger Dialog State
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editingChargerData, setEditingChargerData] = useState(null);
    const [updatingCharger, setUpdatingCharger] = useState(false);

    // Search Debounce
    useEffect(() => {
        const timer = setTimeout(() => {

            if (debouncedSearchQuery !== searchQuery) {
                setDebouncedSearchQuery(searchQuery);
                setPage(0);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery, debouncedSearchQuery]);

    // Apply status filter from navigation state

    useEffect(() => {
        if (location.state?.status) {
            setStatusFilter(location.state.status);
        }
        if (location.state?.siteStatus) {
            setSiteStatusFilter(location.state.siteStatus);
        }
    }, [location.state]);


    // Reset page to 0 when any filter changes
    useEffect(() => {
        setPage(0);
    }, [statusFilter, siteHealthFilter, vendorFilter, siteStatusFilter]);


    // ─── Build Site Name Map ────────────────────────────────────────────────
    const siteNameMap = useMemo(() => {
        const map = {};
        sites.forEach(s => {
            map[String(s.id || s.siteId)] = s.name || s.siteName;
        });
        return map;
    }, [sites]);

    // ─── Build Unique Vendor Options ────────────────────────────────────────
    const vendorOptions = useMemo(() => {
        const vendorSet = new Set();
        allChargers.forEach(c => {
            if (c.vendor) vendorSet.add(c.vendor);
        });
        return [...vendorSet].sort();
    }, [allChargers]);

    // Determine if showing all sites (no specific site selected)
    const showSiteColumn = !selectedSiteId || selectedSiteId === 'ALL';

    // ─── Fetch chargers and connectors ──────────────────────────────────────
    const fetchSiteChargers = useCallback(async (showToast = false) => {
        if (!allChargers.length && !connectors.length) {
            setLoading(true);
        }

        const fetchTime = Date.now();
        try {
            if (selectedSiteId && selectedSiteId !== 'ALL') {
                // Site-scoped loading
                const data = await chargerService.getFullStatusBySite(selectedSiteId);
                const extractedChargers = [];
                const extractedConnectors = [];

                if (Array.isArray(data)) {
                    data.forEach(item => {
                        if (item.charger) extractedChargers.push(item.charger);
                        if (item.connectors && Array.isArray(item.connectors)) {
                            extractedConnectors.push(...item.connectors);
                        }
                    });
                }

                setAllChargers(extractedChargers);
                setConnectors(extractedConnectors);
            } else {
                // Global (all sites) loading
                const [chargersData, connectorsData] = await Promise.all([
                    chargerService.getAllChargers(true),
                    chargerService.getConnectorStatus(true),
                ]);

                setAllChargers(chargersData);
                setConnectors(connectorsData);
            }

            if (showToast) {
                toast.success('Chargers refreshed');
            }
        } catch (error) {
            handleApiError(error, 'Failed to fetch chargers');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [selectedSiteId]);

    // Initial and site-change data fetch
    useEffect(() => {
        fetchSiteChargers();
    }, [selectedSiteId, fetchSiteChargers]);

    // Event-driven REST sync on major WS events (e.g. transaction start/stop, alerts, WS reconnect)
    useEffect(() => {
        if (triggerRestSync > 0) {
            fetchSiteChargers();
        }
    }, [triggerRestSync, fetchSiteChargers]);

    // Handle manual refresh
    const handleRefresh = () => {
        setRefreshing(true);
        fetchSiteChargers(true);
    };

    // ─── Export chargers to CSV ─────────────────────────────────────────────
    const handleExportChargers = async () => {
        if (exporting) return;
        setExporting(true);

        try {
            const payload = {};

            if (searchQuery) payload.keyword = searchQuery;
            if (selectedSiteId && selectedSiteId !== 'ALL') {
                payload.siteId = Number(selectedSiteId);
            }

            if (statusFilter && statusFilter !== 'all' && statusFilter !== 'total') {
                if (statusFilter === 'online') payload.connectionStatus = 'ONLINE';
                else if (statusFilter === 'offline') payload.connectionStatus = 'OFFLINE';
                else if (statusFilter === 'available') payload.state = 'AVAILABLE';
                else if (statusFilter === 'active') payload.state = 'CHARGING';
                else if (statusFilter === 'faulted') payload.state = 'FAULTED';
            }

            const blob = await chargerService.exportChargers(payload);
            downloadCsvBlob(blob, `chargers_${new Date().toISOString().split('T')[0]}.csv`);
            toast.success('Chargers exported successfully');
        } catch (error) {
            handleApiError(error, 'Failed to export chargers');
        } finally {
            setExporting(false);
        }
    };

    // ─── Add Charger Handlers ───────────────────────────────────────────────
    const handleOpenAddDialog = () => {
        setAddDialogOpen(true);
    };

    const handleCloseAddDialog = () => {
        setAddDialogOpen(false);
    };

    const handleAddCharger = async (data) => {
        setAddingCharger(true);
        try {
            await chargerService.addCharger(data);
            toast.success('Charger added successfully');
            handleCloseAddDialog();
            fetchSiteChargers();
        } catch (error) {
            handleApiError(error, 'Failed to add charger');
        } finally {
            setAddingCharger(false);
        }
    };

    // ─── Handle status toggle ───────────────────────────────────────────────
    const handleToggleStatus = async (chargerId, enabled) => {
        try {
            await chargerService.updateChargerStatus(chargerId, enabled);
            toast.success(`Charger ${enabled ? 'enabled' : 'disabled'} successfully`);
            fetchSiteChargers();
        } catch (error) {
            handleApiError(error, 'Failed to update charger status');
        }
    };

    // ─── Handle edit charger ────────────────────────────────────────────────
    const handleOpenEditDialog = (charger) => {
        setEditingChargerData(charger);
        setEditDialogOpen(true);
    };

    const handleCloseEditDialog = () => {
        setEditDialogOpen(false);
        setEditingChargerData(null);
    };

    const handleUpdateCharger = async (chargerId, data) => {
        setUpdatingCharger(true);
        try {
            await chargerService.updateChargerDetails(chargerId, data);
            toast.success('Charger updated successfully');
            handleCloseEditDialog();
            fetchSiteChargers();
        } catch (error) {
            handleApiError(error, 'Failed to update charger');
        } finally {
            setUpdatingCharger(false);
        }
    };

    // ─── Merge WebSocket live state for connectors ──────────────────────────
    const liveConnectors = useMemo(() => {
        const map = {};
        connectors.forEach(conn => {
            if (!map[conn.chargerId]) map[conn.chargerId] = [];
            map[conn.chargerId].push({ ...conn });
        });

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

            if (!wsState.connectors) return;

            Object.entries(wsState.connectors).forEach(([connId, wsConn]) => {
                const existingConn = map[chargerId].find(c => String(c.connectorId) === String(connId));
                const targetStatus = isOffline ? 'Unavailable' : wsConn.status;
                if (existingConn) {
                    if (targetStatus) existingConn.status = targetStatus;
                    if (wsConn.hasOwnProperty('errorCode')) existingConn.errorCode = wsConn.errorCode;
                    if (wsConn.hasOwnProperty('vendorErrorCode')) existingConn.vendorErrorCode = wsConn.vendorErrorCode;
                    if (wsConn.timestamp) existingConn.lastStatusUpdate = wsConn.timestamp;
                }
            });
        });

        return Object.values(map).flat();
    }, [connectors, wsChargers]);

    // ─── Merge WebSocket live state for chargers ────────────────────────────
    const liveChargers = useMemo(() => {
        if (!wsChargers) return allChargers;
        return allChargers.map(c => {
            const wsState = wsChargers[c.chargerId];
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
            }

            return {
                ...c,
                connectionStatus,
                state,
                lastHeartbeat: wsState ? (wsState.lastUpdated || c.lastHeartbeat) : c.lastHeartbeat,
                lastUpdated: wsState ? (wsState.lastUpdated || c.lastUpdated) : c.lastUpdated
            };
        });
    }, [allChargers, wsChargers, liveConnectors]);

    // ─── Build Site Health Map ──────────────────────────────────────────────
    const siteHealthMap = useMemo(() => {
        const map = {};

        sites.forEach(s => {
            const siteIdStr = String(s.id || s.siteId);
            const wsHealth = wsSiteHealth ? (wsSiteHealth[siteIdStr] || wsSiteHealth[s.id || s.siteId]) : null;

            map[siteIdStr] = {
                healthScore: wsHealth?.healthScore ?? s.healthScore ?? 100,
                status: wsHealth?.status ?? s.status ?? "HEALTHY",
            };
        });

        return map;
    }, [sites, wsSiteHealth]);

    // ─── Build Site Status Map ──────────────────────────────────────────────
    const siteStatusMap = useMemo(() => {
        const map = {};

        // Initialize with database status
        sites.forEach(s => {
            map[String(s.id || s.siteId)] = s.status || 'ACTIVE';
        });

        // Group chargers by site
        const chargersBySite = {};
        liveChargers.forEach(c => {
            const sId = String(c.siteId);
            if (!chargersBySite[sId]) chargersBySite[sId] = [];
            chargersBySite[sId].push(c);
        });

        // We no longer manually override the site to INACTIVE just because it lacks AVAILABLE chargers.
        // A site is ACTIVE as long as the backend says it is (e.g., chargers are occupied/charging).


        return map;
    }, [sites, liveChargers]);

    // ─── Calculate stats based on liveChargers ──────────────────────────────
    const chargerStats = useMemo(() => {
        return calculateChargerStats(liveChargers);
    }, [liveChargers]);

    // ─── Filter liveChargers by Search, Status, Site Health, Vendor ─────────
    const filteredChargers = useMemo(() => {
        let result = liveChargers;

        // Text search
        if (debouncedSearchQuery) {
            const query = debouncedSearchQuery.toLowerCase();
            result = result.filter(charger =>
                (charger.chargerId || '').toLowerCase().includes(query) ||
                (charger.vendor || '').toLowerCase().includes(query) ||
                (charger.model || '').toLowerCase().includes(query) ||
                (charger.location || charger.address || '').toLowerCase().includes(query)
            );
        }

        // Charger status filter
        if (statusFilter && statusFilter !== 'all') {
            if (statusFilter === 'online') {
                result = result.filter(c => (c.connectionStatus ?? c.state) === 'ONLINE');
            } else if (statusFilter === 'offline') {
                result = result.filter(c => (c.connectionStatus ?? c.state) === 'OFFLINE');
            } else if (statusFilter === 'active') {
                result = result.filter(c => c.state === 'CHARGING' || c.state === 'PREPARING');
            } else if (statusFilter === 'faulted') {
                result = result.filter(c => c.state === 'FAULTED');
            } else if (statusFilter === 'available') {
                result = result.filter(c => (c.state || '').toUpperCase() === 'AVAILABLE');
            }
        }

        // // Site health filter
        // if (siteHealthFilter && siteHealthFilter !== 'all') {
        //     result = result.filter(c => {
        //         const health = siteHealthMap[String(c.siteId)];
        //         if (!health) return false;
        //         return health.status === siteHealthFilter;
        //     });
        // }

        // // Site status filter
        // if (siteStatusFilter && siteStatusFilter !== 'all') {
        //     result = result.filter(c => {
        //         const status = siteStatusMap[String(c.siteId)];
        //         return status === siteStatusFilter;
        //     });
        // }

        // Vendor filter
        if (vendorFilter && vendorFilter !== 'all') {
            result = result.filter(c => c.vendor === vendorFilter);
        }

        return result;
    }, [liveChargers, debouncedSearchQuery, statusFilter, siteHealthFilter, vendorFilter, siteStatusFilter, siteHealthMap, siteStatusMap]);

    // ─── Paginate filtered chargers ─────────────────────────────────────────
    const paginatedChargers = useMemo(() => {
        const startIndex = page * rowsPerPage;
        return filteredChargers.slice(startIndex, startIndex + rowsPerPage);
    }, [filteredChargers, page, rowsPerPage]);

    // ─── Reset Filters ─────────────────────────────────────────────────────
    const handleResetFilters = () => {
        setSearchQuery('');
        setDebouncedSearchQuery('');
        setStatusFilter('all');
        setSiteHealthFilter('all');
        setVendorFilter('all');
        setSiteStatusFilter('all');
        changeSite('ALL');
        setPage(0);
    };

    return (
        <Box sx={{ p: { xs: 2, md: 3 }, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Page Header */}
            <ChargerHeader
                onAddClick={handleOpenAddDialog}
                onRefreshClick={handleRefresh}
                isRefreshing={refreshing}
                onExportClick={handleExportChargers}
                isExporting={exporting}
                connectionStatus={connectionStatus}
            />

            {/* Summary KPI Cards */}
            <ChargerStatsCards
                stats={chargerStats}
                onCardClick={setStatusFilter}
                activeFilter={statusFilter}
            />

            {/* Unified Charger Table */}
            <ChargerTable
                chargers={paginatedChargers}
                connectors={liveConnectors}
                loading={loading}
                page={page}
                rowsPerPage={rowsPerPage}
                totalElements={filteredChargers.length}
                onPageChange={(newPage) => setPage(newPage)}
                onRowsPerPageChange={(newSize) => { setRowsPerPage(newSize); setPage(0); }}
                onChargerSelect={(id) => navigate('/ocpp-stream', { state: { chargerId: id } })}
                onToggleStatus={handleToggleStatus}
                onEditCharger={handleOpenEditDialog}
                onRefresh={fetchSiteChargers}
                siteHealthMap={siteHealthMap}
                siteNameMap={siteNameMap}
                showSiteColumn={showSiteColumn}
                filters={
                    <ChargerFilters
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        statusFilter={statusFilter}
                        onStatusChange={setStatusFilter}
                        // siteHealthFilter={siteHealthFilter}
                        // onSiteHealthChange={setSiteHealthFilter}
                        // siteStatusFilter={siteStatusFilter}
                        //         onSiteStatusChange={setSiteStatusFilter}
                        vendorFilter={vendorFilter}
                        onVendorChange={setVendorFilter}
                        vendorOptions={vendorOptions}
                        siteFilter={selectedSiteId}
                        onSiteChange={changeSite}
                        sites={sites}
                        onResetFilters={handleResetFilters}
                    />
                }
            />

            {/* Add Charger Dialog */}
            <AddChargerDialog
                open={addDialogOpen}
                onClose={handleCloseAddDialog}
                onSubmit={handleAddCharger}
                isSubmitting={addingCharger}
            />

            {/* Edit Charger Dialog */}
            <EditChargerDialog
                open={editDialogOpen}
                onClose={handleCloseEditDialog}
                onSubmit={handleUpdateCharger}
                isSubmitting={updatingCharger}
                charger={editingChargerData}
            />
        </Box>
    );
}