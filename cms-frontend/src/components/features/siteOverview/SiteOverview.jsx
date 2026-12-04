import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { Box, CircularProgress, Grid, Stack } from "@mui/material";
import toast from "react-hot-toast";

import SiteOverviewHeader from "./SiteOverviewHeader";
import SiteOverviewStateCards from "./SiteOverviewStateCards";
import NewSiteDialog from "./NewSiteDialog";
import SiteInfrastructureTable from "./SiteInfrastructureTable";
import EnergyForecastCard from "./EnergyTrend";
import SiteHealthRankingCard from "./SiteHealthRankingCard";
import CriticalAlertsCard from "./CriticalAlertCard";

const MapSiteOverview = React.lazy(() => import("./MapSiteOverview"));
import { LazyLoadWrapper } from "../../common";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import { useSiteContext } from "../../../contexts/SiteContext";

import siteOverviewService from "../../../services/sites/siteOverviewService";
import chargerService from "../../../services/chargers/chargerService";
import { handleApiError } from "../../../utils/errorHandler";
import { mergeOverviewKPI, mergeSiteRow, mergeField, getWsEntry } from "../../../utils/mergeData";

/**
 * Site Overview Page — Orchestrator component.
 * Manages data fetching and layout of sub-components using backend telemetry APIs.
 */
export default function SiteOverview() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { changeSite, selectedSiteId } = useSiteContext();
  const { wsChargers, wsOverview, wsInfrastructure, wsHealthRanking, wsSiteHealth, wsSiteTelemetry, recentAlerts: wsRecentAlerts, connectionStatus } = useGlobalWebSocket();
  // ─── State ────────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isNewSiteDialogOpen, setIsNewSiteDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // API Data States
  const [overview, setOverview] = useState({});
  const [infrastructure, setInfrastructure] = useState([]);
  const [healthRanking, setHealthRanking] = useState([]);
  const [distribution, setDistribution] = useState([]);
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [healthDegradation, setHealthDegradation] = useState([]);
  const [sites, setSites] = useState([]);
  const [allChargersGlobal, setAllChargersGlobal] = useState([]);
  const [allConnectorsGlobal, setAllConnectorsGlobal] = useState([]);

  // Infrastructure Pagination and Search States
  const [infraPage, setInfraPage] = useState(1);
  const [infraRowsPerPage, setInfraRowsPerPage] = useState(10);
  const [infraSearchQuery, setInfraSearchQuery] = useState("");
  const [infraDebouncedSearch, setInfraDebouncedSearch] = useState("");
  const [infraStatusFilter, setInfraStatusFilter] = useState("all");
  const [infraTotalElements, setInfraTotalElements] = useState(0);

  // Filter States
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedDateRange, setAppliedDateRange] = useState({ startDate: "", endDate: "" });

  // Lazy loading states
  const [infrastructureLoaded, setInfrastructureLoaded] = useState(false);
  const [infrastructureLoading, setInfrastructureLoading] = useState(false);
  const [alertsLoaded, setAlertsLoaded] = useState(false);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [healthLoading, setHealthLoading] = useState(true);
  const [distributionLoading, setDistributionLoading] = useState(true);

  // Search query debounce for infrastructure table
  useEffect(() => {
    const timer = setTimeout(() => {
      setInfraDebouncedSearch(infraSearchQuery);
      setInfraPage(1); // Reset to page 1 on search change
    }, 300);
    return () => clearTimeout(timer);
  }, [infraSearchQuery]);

  // Reset page to 1 when status filter changes
  useEffect(() => {
    setInfraPage(1);
  }, [infraStatusFilter]);


  const isRealTime = useMemo(() => {
    return !appliedDateRange.startDate;
  }, [appliedDateRange]);

  const filterParams = useMemo(() => {
  const { startDate, endDate } = appliedDateRange;

  // No filter = Today / real-time
  if (!startDate || !endDate) {
    return {};
  }

  // Same date means TODAY
  // Do NOT send startDate/endDate to EnergyForecastCard
  if (startDate === endDate) {
    return {
      days: 0,
    };
  }

  // Custom date range
  return {
    startDate,
    endDate,
  };
}, [appliedDateRange]);

  const handleApplyFilter = useCallback(() => {
    if (!startDate && !endDate) {
      setAppliedDateRange({ startDate: "", endDate: "" });
      toast.success("Date filter reset to real-time telemetry");
      return;
    }
    if (!startDate || !endDate) {
      toast.error("Please select both start and end dates");
      return;
    }
    if (new Date(startDate) > new Date(endDate)) {
      toast.error("Start date cannot be after end date");
      return;
    }
    setAppliedDateRange({ startDate, endDate });
  }, [startDate, endDate]);

  const handleClearFilter = useCallback(() => {
    setStartDate("");
    setEndDate("");
    setAppliedDateRange({ startDate: "", endDate: "" });
  }, []);

  const liveConnectorsGlobal = useMemo(() => {
    const map = {};
    allConnectorsGlobal.forEach(conn => {
      if (!map[conn.chargerId]) map[conn.chargerId] = [];
      map[conn.chargerId].push({ ...conn });
    });

    const wsMap = wsChargers || {};
    Object.keys(wsMap).forEach(chargerId => {
      const wsState = wsMap[chargerId];
      const isOffline = wsState.connectionStatus === 'OFFLINE';

      if (!map[chargerId]) map[chargerId] = [];

      if (isOffline) {
        map[chargerId] = map[chargerId].map(conn => ({ ...conn, status: 'Unavailable' }));
      }

      if (!wsState.connectors) return;

      Object.entries(wsState.connectors).forEach(([connId, wsConn]) => {
        const idx = map[chargerId].findIndex(c => String(c.connectorId) === String(connId));
        const targetStatus = isOffline ? 'Unavailable' : wsConn.status;
        if (idx !== -1) {
          map[chargerId][idx] = {
            ...map[chargerId][idx],
            ...(targetStatus ? { status: targetStatus } : {}),
            ...(wsConn.hasOwnProperty('errorCode') ? { errorCode: wsConn.errorCode } : {}),
            ...(wsConn.hasOwnProperty('vendorErrorCode') ? { vendorErrorCode: wsConn.vendorErrorCode } : {}),
            ...(wsConn.timestamp ? { lastStatusUpdate: wsConn.timestamp } : {}),
          };
        }
      });
    });

    return Object.values(map).flat();
  }, [allConnectorsGlobal, wsChargers]);

  const liveChargersGlobal = useMemo(() => {
    return allChargersGlobal.map(c => {
      const wsState = wsChargers ? wsChargers[c.chargerId] : null;
      const connectionStatus = wsState ? (wsState.connectionStatus || c.connectionStatus) : c.connectionStatus;

      const chargerConnectors = liveConnectorsGlobal.filter(conn => conn.chargerId === c.chargerId);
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
      };
    });
  }, [allChargersGlobal, wsChargers, liveConnectorsGlobal]);

  const chargersBySite = useMemo(() => {
    const map = {};
    liveChargersGlobal.forEach(c => {
      const sId = String(c.siteId);
      if (!map[sId]) map[sId] = [];
      map[sId].push(c);
    });
    return map;
  }, [liveChargersGlobal]);

  // ─── Centralized Data Merging (REST is truth, WS patches it) ───────────
  const mergedOverview = useMemo(() => {
    return mergeOverviewKPI(overview, wsOverview);
  }, [overview, wsOverview]);

  const mergedHealthRanking = useMemo(() => {
    const baseRanking = (wsHealthRanking && wsHealthRanking.length > 0) ? wsHealthRanking : healthRanking;
    return baseRanking.map((site) => {
      const wsHealth = getWsEntry(wsSiteHealth, site.siteId);
      return {
        ...site,
        healthScore: mergeField(site.healthScore ?? 0, wsHealth?.healthScore),
        status: mergeField(site.status ?? 'HEALTHY', wsHealth?.status),
      };
    });
  }, [healthRanking, wsHealthRanking, wsSiteHealth]);

  const mergedInfrastructure = useMemo(() => {
    return infrastructure.map((site) => {
      const wsHealth = getWsEntry(wsSiteHealth, site.siteId);
      const wsTelemetry = getWsEntry(wsSiteTelemetry, site.siteId);
      return mergeSiteRow(site, wsHealth, wsTelemetry);
    });
  }, [infrastructure, wsSiteHealth, wsSiteTelemetry]);


  // Merge REST active alerts with live WS alerts
  const mergedAlerts = useMemo(() => {
    if (!wsRecentAlerts || wsRecentAlerts.length === 0) return activeAlerts;
    const wsHighAlerts = wsRecentAlerts.filter(a =>
      a.severity === 'CRITICAL' || a.severity === 'HIGH'
    );
    if (wsHighAlerts.length === 0) return activeAlerts;
    const combined = [...wsHighAlerts, ...activeAlerts];
    const unique = [];
    const seen = new Set();
    for (const alert of combined) {
      const key = alert.id || `${alert.chargerId}-${alert.alertCode || alert.code}`;
      if (!seen.has(key)) { seen.add(key); unique.push(alert); }
    }
    return unique;
  }, [activeAlerts, wsRecentAlerts]);


  // We'll pass siteId from context to the child components that need a specific site.
  // SELECTED_SITE_ID was previously hardcoded to 1 — now uses the actual selected site.

  // Baseline fetch for all sites, chargers and connectors (once on mount to prevent redundant DB requests on filter change)
  useEffect(() => {
    siteOverviewService.getAllSites({ size: 1000 })
      .then(res => {
        const sitesList = Array.isArray(res) ? res : (res?.content || []);
        setSites(sitesList);
      })
      .catch(err => console.error("Failed to fetch baseline sites:", err));

    chargerService.getAllChargers(true)
      .then(res => {
        const chargersList = Array.isArray(res) ? res : (res?.content || res?.data?.data || []);
        setAllChargersGlobal(chargersList);
      })
      .catch(err => console.error("Failed to fetch baseline chargers:", err));

    chargerService.getConnectorStatus(true)
      .then(res => {
        setAllConnectorsGlobal(res || []);
      })
      .catch(err => console.error("Failed to fetch baseline connector statuses:", err));
  }, []);

  // ─── Data Fetching ────────────────────────────────────────────────────────
  const fetchTopData = useCallback(async (showToast = false) => {
    setLoading(true);
    setHealthLoading(true);
    setDistributionLoading(true);
    try {
      const activeFilterParams = filterParams;
      const overviewPromise = siteOverviewService.getOverview(activeFilterParams)
        .then(res => {
          setOverview(res);
        })
        .catch(error => {
          console.error("Failed to fetch overview:", error);
        })
        .finally(() => {
          setLoading(false);
        });

      const healthPromise = siteOverviewService.getHealthRanking(activeFilterParams)
        .then(res => {
          setHealthRanking(res);
        })
        .catch(error => console.error("Failed to fetch health ranking:", error))
        .finally(() => {
          setHealthLoading(false);
        });

      const distributionPromise = siteOverviewService.getDistribution(activeFilterParams)
        .then(distData => {
          setDistribution(distData);
        })
        .catch(error => console.error("Failed to fetch distribution:", error))
        .finally(() => {
          setDistributionLoading(false);
        });

      await Promise.all([overviewPromise, healthPromise, distributionPromise]);

      if (showToast) {
        toast.success("Site data refreshed");
      }
    } catch (error) {
      handleApiError(error, "Failed to fetch top site telemetry");
    }
  }, [filterParams]);

  const fetchInfrastructureData = useCallback(async () => {
    setInfrastructureLoading(true);
    try {
      const queryParams = {
        page: infraPage - 1,
        size: infraRowsPerPage,
        sortBy: "siteName",
        sortDirection: "ASC"
      };

      const activeFilterParams = filterParams;
      const filterPayload = {
        ...activeFilterParams,
      };
      if (infraDebouncedSearch.trim()) {
        filterPayload.siteName = infraDebouncedSearch.trim();
      }
      if (infraStatusFilter && infraStatusFilter !== "all") {
        filterPayload.status = infraStatusFilter;
      }

      const response = await siteOverviewService.getInfrastructure(queryParams, filterPayload).catch(() => ({}));

      let content = [];
      let total = 0;

      if (response && Array.isArray(response.content)) {
        content = response.content;
        total = response.totalElements ?? response.content.length;
      } else if (Array.isArray(response)) {
        content = response;
        total = response.length;
      } else if (response && Array.isArray(response.data)) {
        content = response.data;
        total = response.data.length;
      }

      setInfrastructure(content);
      setInfraTotalElements(total);
      setInfrastructureLoaded(true);
    } catch (error) {
      console.error("Failed to fetch infrastructure data:", error);
    } finally {
      setInfrastructureLoading(false);
    }
  }, [infraPage, infraRowsPerPage, infraDebouncedSearch, infraStatusFilter, filterParams]);

  useEffect(() => {
    if (infrastructureLoaded) {
      fetchInfrastructureData();
    }
  }, [infraPage, infraRowsPerPage, infraDebouncedSearch, infraStatusFilter, fetchInfrastructureData, infrastructureLoaded]);

  const fetchAlertsData = useCallback(async () => {
    setAlertsLoading(true);
    try {
      const activeFilterParams = filterParams;
      const [alertsData, degradationData] = await Promise.all([
        siteOverviewService.getActiveAlerts(activeFilterParams).catch(() => []),
        siteOverviewService.getHealthDegradation(activeFilterParams).catch(() => [])
      ]);
      setActiveAlerts(alertsData);
      setHealthDegradation(degradationData);
      setAlertsLoaded(true);
    } catch (error) {
      console.error("Failed to fetch alerts data:", error);
    } finally {
      setAlertsLoading(false);
    }
  }, [filterParams]);

  const fetchData = useCallback(async (showToast = false) => {
    setRefreshing(true);
    try {
      const promises = [fetchTopData(showToast)];
      if (infrastructureLoaded) {
        promises.push(fetchInfrastructureData());
      }
      if (alertsLoaded) {
        promises.push(fetchAlertsData());
      }
      await Promise.all(promises);
    } finally {
      setRefreshing(false);
    }
  }, [fetchTopData, fetchInfrastructureData, fetchAlertsData, infrastructureLoaded, alertsLoaded]);

  // Initial data fetch
  useEffect(() => {
    fetchTopData();
  }, [fetchTopData]);

  // Polling fallback when WebSocket is not connected or when viewing historical date ranges
  useEffect(() => {
    if (connectionStatus === "OPEN" && isRealTime) {
      return;
    }

    // Poll every 30 seconds if WebSocket is down or historical filter is active
    const interval = setInterval(() => {
      fetchData();
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchData, connectionStatus, isRealTime]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData(true);
  }, [fetchData]);

  const handleOpenNewSiteDialog = useCallback(() => setIsNewSiteDialogOpen(true), []);
  const handleCloseNewSiteDialog = useCallback(() => setIsNewSiteDialogOpen(false), []);

  const handleNewSiteSubmit = useCallback(async (siteData) => {
    setSubmitting(true);
    try {
      const payload = {
        siteName: siteData.siteName,
        siteCode: siteData.siteCode,
        siteType: siteData.siteType,
        operatorType: siteData.operatorName,
        description: siteData.description || "",
        primaryContactName: siteData.contactName,
        emailAddress: siteData.contactEmail,
        phoneNumber: siteData.phoneNumber,
        alternativeContact: siteData.alternativeContactPhone || "",
        address: {
          addressLine: siteData.address,
          city: siteData.city,
          state: siteData.state,
          country: siteData.country,
          postalCode: siteData.zipCode,
          latitude: siteData.latitude ? parseFloat(siteData.latitude) : 0.0,
          longitude: siteData.longitude ? parseFloat(siteData.longitude) : 0.0,
        },
        timezone: siteData.timezone,
        currency: siteData.currency,
      };

      console.log("Submitting new site payload:", payload);
      await siteOverviewService.createSite(payload);
      toast.success("New site added successfully");
      handleCloseNewSiteDialog();
      fetchData();
    } catch (error) {
      handleApiError(error, "Failed to add new site");
    } finally {
      setSubmitting(false);
    }
  }, [fetchData, handleCloseNewSiteDialog]);

  const handleScrollToInfrastructure = useCallback(() => {
    const element = document.getElementById("site-infrastructure-section");
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleTotalChargersClick = useCallback(() => {
    changeSite("ALL");
    navigate("/chargers", { state: { expandAll: true } });
  }, [changeSite, navigate]);

  const handleAvailableChargersClick = useCallback(() => {
    changeSite("ALL");
    navigate("/chargers", { state: { status: "available" } });
  }, [changeSite, navigate]);

  const handleOccupiedChargersClick = useCallback(() => {
    changeSite("ALL");
    navigate("/chargers", { state: { status: "active" } });
  }, [changeSite, navigate]);

  const handleFaultedChargersClick = useCallback(() => {
    changeSite("ALL");
    navigate("/chargers", { state: { status: "faulted" } });
  }, [changeSite, navigate]);

  // ─── Loading guard removed to support incremental skeleton loading ───

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        width: "100%",
        maxWidth: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <SiteOverviewHeader
        isRefreshing={refreshing}
        onRefreshClick={handleRefresh}
        onAddClick={handleOpenNewSiteDialog}
        connectionStatus={connectionStatus}
        startDate={startDate}
        onStartDateChange={setStartDate}
        endDate={endDate}
        onEndDateChange={setEndDate}
        onApplyFilter={handleApplyFilter}
      />

      <SiteOverviewStateCards
        stats={mergedOverview}
        loading={loading}
        onTotalSitesClick={handleScrollToInfrastructure}
        onTotalChargersClick={handleTotalChargersClick}
        onAvailableClick={handleAvailableChargersClick}
        onOccupiedClick={handleOccupiedChargersClick}
        onFaultedClick={handleFaultedChargersClick}
      />

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", lg: "row" },
          gap: 2,
          width: "100%",
        }}
      >
        {/* LEFT SECTION */}
        <Box
          sx={{
            flex: { xs: 1, lg: 7 },
            minWidth: 0,
          }}
        >
          <Stack spacing={2}>
            <React.Suspense fallback={
              <Box sx={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', borderRadius: 3, border: '1px solid #e2e8f0' }}>
                <CircularProgress />
              </Box>
            }>
              <MapSiteOverview
                distribution={distribution}
                sites={sites}
                infrastructure={mergedInfrastructure}
              />
            </React.Suspense>

            <Box id="site-infrastructure-section">
              <LazyLoadWrapper
                placeholderHeight={500}
                onVisible={fetchInfrastructureData}
              >
                <SiteInfrastructureTable
                  infrastructure={mergedInfrastructure}
                  loading={infrastructureLoading}
                  searchQuery={infraSearchQuery}
                  onSearchChange={setInfraSearchQuery}
                  statusFilter={infraStatusFilter}
                  onStatusFilterChange={setInfraStatusFilter}
                  page={infraPage}
                  rowsPerPage={infraRowsPerPage}
                  totalElements={infraTotalElements}
                  onPageChange={setInfraPage}
                  onRowsPerPageChange={setInfraRowsPerPage}
                />
              </LazyLoadWrapper>
            </Box>
          </Stack>
        </Box>

        {/* RIGHT SECTION */}
        <Box
          sx={{
            flex: { xs: 1, lg: 3 },
            minWidth: 0,
          }}
        >
          <Stack spacing={2}>
            <EnergyForecastCard siteId={selectedSiteId} filterParams={filterParams} />
            <SiteHealthRankingCard
              healthRanking={mergedHealthRanking}
              loading={healthLoading}
              showAction
            />
            <LazyLoadWrapper
              placeholderHeight={200}
              onVisible={fetchAlertsData}
            >
              <CriticalAlertsCard
                alerts={mergedAlerts}
                healthDegradation={healthDegradation}
                loading={alertsLoading}
              />
            </LazyLoadWrapper>
          </Stack>
        </Box>
      </Box>

      <NewSiteDialog
        open={isNewSiteDialogOpen}
        onClose={handleCloseNewSiteDialog}
        onSubmit={handleNewSiteSubmit}
        submitting={submitting}
      />
    </Box>
  );
}
