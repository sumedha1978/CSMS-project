import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  CircularProgress,
  TextField,
  InputAdornment,
  Button,
  Stack,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FileDownloadIcon from "@mui/icons-material/FileDownload";

// ─── Shared Hooks ─────────────────────────────────────────────────────────
import { useSiteDetailData } from "../../../hooks/useSiteDetailData";
import {
  useLiveChargers,
  useLiveConnectors,
} from "../../../hooks/useLiveChargers";
import { useLiveAlerts } from "../../../hooks/useLiveAlerts";
import { useLiveTransactions } from "../../../hooks/useLiveTransactions";
import {
  useUtilization,
  useAlertStats,
  usePerformanceMetrics,
} from "../../../hooks/useChargerStats";

// ─── Contexts ─────────────────────────────────────────────────────────────
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import { useSiteContext } from "../../../contexts/SiteContext";
import { parseIST } from "../../../utils/dateUtils";
import { downloadCsvBlob } from "../../../utils/downloadCsv";

// ─── Services ─────────────────────────────────────────────────────────────
import {
  siteService,
  chargerService,
  transactionService,
} from "../../../services";
import alertService from "../../../services/alerts/alertService";
import { handleApiError } from "../../../utils/errorHandler";
import { mergeSiteRow, getWsEntry } from "../../../utils/mergeData";
import toast from "react-hot-toast";
import { LazyLoadWrapper } from "../../common";

// ─── Sub-Components ───────────────────────────────────────────────────────
import SiteDetailHeader from "./SiteDetailHeader";
import SiteDetailKPICards from "./SiteDetailKPICards";
import SiteDetailAnalytics from "./SiteDetailAnalytics";
import ChargerTable from "../chargers/ChargerTable";
import AlertSummaryCard from "./AlertSummaryCard";
import RecentTransactionsCard from "../dashboard/RecentTransactionsCards";
import SiteInformation from "./SiteInformation";
import SiteLocation from "./SiteLocation";
import EditSiteDialog from "./EditSiteDialog";

const SiteDetail = () => {
  const { siteId } = useParams();
  const navigate = useNavigate();
  const { changeSite, selectedSiteId } = useSiteContext();

  // Keep global SiteContext selectedSiteId in sync with route's siteId
  useEffect(() => {
    if (siteId && String(selectedSiteId) !== String(siteId)) {
      changeSite(siteId);
    }
  }, [siteId, selectedSiteId, changeSite]);

  // ─── Table State ────────────────────────────────────────────────────
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");

  // ─── DATE FILTER STATE ──────────────────────────────────────────────
  const today = new Date().toISOString().split("T")[0];

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const isTodaySelected = !startDate && !endDate;

  // ─── Edit Site State ────────────────────────────────────────────────
  const [isEditSiteDialogOpen, setIsEditSiteDialogOpen] = useState(false);
  const [submittingEdit, setSubmittingEdit] = useState(false);

  // Helper to calculate days diff if your API expects a "days" integer
  const getDaysDiff = useCallback((start, end) => {
    if (!start || !end) return 0; // Default to 0 (today)
    const s = new Date(start);
    const e = new Date(end);
    const diffTime = Math.abs(e - s);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }, []);

  // ─── Data Hook ──────────────────────────────────────────────────────
  const {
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
    alertsLoading,
    transactionsLoading,
    restFetchedAt,
    fetchData,
    fetchConnectorsStatus,
    fetchAlerts,
    fetchTransactions,
  } = useSiteDetailData(siteId);

  const {
    wsChargers,
    recentTransactions,
    recentAlerts,
    triggerRestSync,
    wsInfrastructure,
    connectionStatus,
    wsSiteHealth,
    wsSiteTelemetry,
  } = useGlobalWebSocket();

  // Event-driven REST sync (debounced by 1s to prevent rapid successive hits)
  useEffect(() => {
    if (triggerRestSync === 0) return;

    const handler = setTimeout(() => {
      fetchData(true, getDaysDiff(startDate, endDate));
    }, 1000);

    return () => clearTimeout(handler);
  }, [triggerRestSync, fetchData, startDate, endDate, getDaysDiff]);

  // Fetch data when Dates change (skip first mount to avoid double load)
  const isFirstMountRef = useRef(true);
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    fetchData(true, getDaysDiff(startDate, endDate));
  }, [startDate, endDate, fetchData, getDaysDiff]);

  // ─── Merge REST + WebSocket via shared hooks ────────────────────────
  const liveConnectors = useLiveConnectors(connectors, wsChargers);
  const liveChargers = useLiveChargers(chargers, wsChargers, liveConnectors);
  const liveAlerts = useLiveAlerts(alerts, recentAlerts, siteId);
  const liveTransactions = useLiveTransactions(
    transactions,
    recentTransactions,
    siteId,
  );

  // Merge static site telemetry with WS health + telemetry using centralized utility
  const liveSiteTelemetry = useMemo(() => {
    const safeTelemetry = siteTelemetry || {};
    const wsHealth = getWsEntry(wsSiteHealth, siteId);
    const wsTelemetry = getWsEntry(wsSiteTelemetry, siteId);
    const merged = mergeSiteRow(safeTelemetry, wsHealth, wsTelemetry);

    // Override charger counts from live chargers if available
    if (liveChargers.length > 0) {
      merged.totalChargers = liveChargers.length;
      merged.available = liveChargers.filter(
        (c) => (c.state || "").toUpperCase() === "AVAILABLE",
      ).length;
      merged.occupied = liveChargers.filter(
        (c) => c.state === "CHARGING" || c.state === "PREPARING",
      ).length;
      merged.faulted = liveChargers.filter(
        (c) => c.state === "FAULTED" || c.state === "PARTIALLY_FAULTED",
      ).length;
      merged.offline = liveChargers.filter(
        (c) => (c.connectionStatus ?? c.state) === "OFFLINE",
      ).length;
    }

    return merged;
  }, [siteTelemetry, wsSiteHealth, wsSiteTelemetry, liveChargers, siteId]);

  // ─── Derived Stats via shared hooks ─────────────────────────────────
  const baseUtilization = useUtilization(liveChargers);
  const utilization = useMemo(() => {
    if (liveChargers.length > 0) {
      return baseUtilization;
    }
    if (liveSiteTelemetry) {
      return {
        ...baseUtilization,
        available: liveSiteTelemetry.available ?? baseUtilization.available,
        charging: liveSiteTelemetry.occupied ?? baseUtilization.charging,
        faulted: liveSiteTelemetry.faulted ?? baseUtilization.faulted,
        offline: liveSiteTelemetry.offline ?? baseUtilization.offline,
      };
    }
    return baseUtilization;
  }, [baseUtilization, liveSiteTelemetry, liveChargers.length]);
  const alertStats = useAlertStats(liveAlerts);

  // Filter chargers by search
  const filteredChargers = useMemo(() => {
    if (!searchQuery) return liveChargers;
    const query = searchQuery.toLowerCase();
    return liveChargers.filter(
      (c) =>
        (c.chargerId || "").toLowerCase().includes(query) ||
        (c.vendor || "").toLowerCase().includes(query) ||
        (c.model || "").toLowerCase().includes(query) ||
        (c.location || c.address || "").toLowerCase().includes(query),
    );
  }, [liveChargers, searchQuery]);

  // Transactions (Assuming no billing amounts needed globally here, or fetched per transaction)
  const transactionsWithAmounts = useMemo(() => {
    return liveTransactions.map((t) => ({
      ...t,
      totalAmount: t.totalAmount ?? 0,
    }));
  }, [liveTransactions]);

  // Time-filtered transactions for performance metrics using precise dates
  const filteredTransactions = useMemo(() => {
    if (!startDate && !endDate) return transactionsWithAmounts;

    const startMs = startDate ? new Date(`${startDate}T00:00:00`).getTime() : 0;
    const endMs = endDate
      ? new Date(`${endDate}T23:59:59`).getTime()
      : Infinity;

    return transactionsWithAmounts.filter((t) => {
      if (!t.startTime) return false;
      const txnTime = parseIST(t.startTime).getTime();
      return txnTime >= startMs && txnTime <= endMs;
    });
  }, [transactionsWithAmounts, startDate, endDate]);

  const performance = usePerformanceMetrics(filteredTransactions);

  // ─── KPI values ─────────────────────────────────────────────────────
  const totalEnergyUsed = useMemo(() => {
    return liveSiteTelemetry?.energyConsumed ?? 0;
  }, [liveSiteTelemetry]);

  const revenue = useMemo(() => {
    const val = liveSiteTelemetry?.revenue ?? 0;
    return `₹${val.toLocaleString("en-IN")}`;
  }, [liveSiteTelemetry]);

  // ─── Site Data for UI ───────────────────────────────────────────────
  const siteData = useMemo(() => {
    if (!siteInfo) return null;

    // Calculate health score dynamically on the frontend to bypass backend bug
    const totalChargers = liveChargers.length;
    const faulted = liveChargers.filter((c) => c.state === "FAULTED").length;
    const offline = liveChargers.filter(
      (c) => (c.connectionStatus ?? c.state) === "OFFLINE",
    ).length;
    const dynamicHealth =
      totalChargers > 0
        ? Math.round(
            ((totalChargers - faulted - offline) / totalChargers) * 100,
          )
        : 100;

    const resolvedHealthScore = isTodaySelected
      ? dynamicHealth
      : (liveSiteTelemetry?.healthScore ?? (siteInfo.healthScore || 0));

    let resolvedStatus = liveSiteTelemetry?.status || siteInfo.status;
    if (isTodaySelected) {
      if (dynamicHealth >= 90) resolvedStatus = "HEALTHY";
      else if (dynamicHealth >= 70) resolvedStatus = "WARNING";
      else resolvedStatus = "CRITICAL";
    }

    return {
      name: siteInfo.siteName || siteInfo.name,
      address:
        typeof siteInfo.address === "object"
          ? `${siteInfo.address.addressLine}, ${siteInfo.address.city}`
          : siteInfo.address || "N/A",
      status: {
        label: resolvedStatus,
        color:
          resolvedStatus === "ACTIVE" ||
          resolvedStatus === "OPERATIONAL" ||
          resolvedStatus === "HEALTHY"
            ? "success"
            : resolvedStatus === "CRITICAL" || resolvedStatus === "FAULTED"
              ? "error"
              : "warning",
      },
      uptime:
        liveSiteTelemetry?.uptimePercentage ??
        (siteInfo.uptimePercentage || 95),
      healthScore: resolvedHealthScore,
      description: siteInfo.description || "No description available.",
      latitude: siteInfo.latitude ?? siteInfo.address?.latitude,
      longitude: siteInfo.longitude ?? siteInfo.address?.longitude,
      utilization,
      energyConsumed: liveSiteTelemetry?.energyConsumed ?? totalEnergyUsed,
    };
  }, [
    siteInfo,
    liveSiteTelemetry,
    utilization,
    siteId,
    totalEnergyUsed,
    isTodaySelected,
    liveChargers,
  ]);

  // ─── Handlers ───────────────────────────────────────────────────────
  const handleStatClick = useCallback(
    (status) => {
      navigate("/chargers", { state: { status } });
    },
    [navigate],
  );

  const handleKPICardClick = useCallback(
    (key) => {
      if (key === "total") {
        navigate("/chargers", { state: { fromSiteDetail: true, siteId } });
      }
    },
    [navigate, siteId],
  );

  const handleEditSiteSubmit = async (updatedData) => {
    setSubmittingEdit(true);
    try {
      const payload = {
        siteName: updatedData.siteName,
        siteCode: updatedData.siteCode,
        siteType: updatedData.siteType,
        operatorType: updatedData.operatorName,
        status: siteInfo.status || "ACTIVE",
        description: updatedData.description || "",
        primaryContactName: updatedData.contactName,
        emailAddress: updatedData.contactEmail,
        phoneNumber: updatedData.phoneNumber,
        alternativeContact: updatedData.alternativeContactPhone || "",
        address: {
          addressLine: updatedData.address,
          city: updatedData.city,
          state: updatedData.state,
          country: updatedData.country,
          postalCode: updatedData.zipCode,
          latitude: updatedData.latitude
            ? parseFloat(updatedData.latitude)
            : 0.0,
          longitude: updatedData.longitude
            ? parseFloat(updatedData.longitude)
            : 0.0,
        },
        timezone: updatedData.timezone,
        currency: updatedData.currency,
        isDeleted: siteInfo.isDeleted || false,
        deletedAt: siteInfo.deletedAt || "2023-10-01T10:00:00Z",
      };
      await siteService.updateSite(siteId, payload);
      toast.success("Site updated successfully");
      setIsEditSiteDialogOpen(false);
      fetchData(true);
    } catch (error) {
      handleApiError(error, "Failed to update site");
    } finally {
      setSubmittingEdit(false);
    }
  };

  // ─── CSV Export Handlers ────────────────────────────────────────────
  const handleExportChargers = useCallback(async () => {
    try {
      toast.loading("Exporting chargers...", { id: "export-chargers" });
      const blob = await chargerService.exportChargers({});
      downloadCsvBlob(blob, `chargers_site_${siteId}.csv`);
      toast.success("Chargers exported successfully", {
        id: "export-chargers",
      });
    } catch (error) {
      toast.error("Failed to export chargers", { id: "export-chargers" });
    }
  }, [siteId]);

  const handleExportTransactions = useCallback(async () => {
    try {
      toast.loading("Exporting transactions...", { id: "export-txns" });
      const blob = await transactionService.exportTransactions({});
      downloadCsvBlob(blob, `transactions_site_${siteId}.csv`);
      toast.success("Transactions exported successfully", {
        id: "export-txns",
      });
    } catch (error) {
      toast.error("Failed to export transactions", { id: "export-txns" });
    }
  }, [siteId]);

  const handleExportAlerts = useCallback(async () => {
    try {
      toast.loading("Exporting alerts...", { id: "export-alerts" });
      const blob = await alertService.exportAlerts({}, siteId);
      downloadCsvBlob(blob, `alerts_site_${siteId}.csv`);
      toast.success("Alerts exported successfully", { id: "export-alerts" });
    } catch (error) {
      toast.error("Failed to export alerts", { id: "export-alerts" });
    }
  }, [siteId]);

  // ─── Loading Guard ──────────────────────────────────────────────────
  if (!siteInfo) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "60vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // ─── Render ─────────────────────────────────────────────────────────
  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <SiteDetailHeader
        siteData={siteData}
        onEditClick={() => setIsEditSiteDialogOpen(true)}
        connectionStatus={connectionStatus}
        startDate={startDate}
        endDate={endDate}
        onDateChange={(start, end) => {
          setStartDate(start);
          setEndDate(end);
        }}
      />

      <EditSiteDialog
        open={isEditSiteDialogOpen}
        onClose={() => setIsEditSiteDialogOpen(false)}
        onSubmit={handleEditSiteSubmit}
        submitting={submittingEdit}
        initialData={siteInfo}
      />

      <SiteDetailKPICards
        totalChargers={
          chargers.length > 0
            ? liveChargers.length
            : (liveSiteTelemetry?.totalChargers ?? 0)
        }
        activeCharging={utilization.charging}
        revenue={revenue}
        totalEnergyUsed={totalEnergyUsed}
        activeAlerts={alertStats.total}
        activeFaulted={utilization.faulted}
        onCardClick={handleKPICardClick}
        loading={loading || telemetryLoading || chargersLoading}
      />

      <SiteDetailAnalytics
        utilization={utilization}
        chargersCount={
          chargers.length > 0
            ? liveChargers.length
            : (liveSiteTelemetry?.totalChargers ?? 0)
        }
        siteId={siteId}
        healthScore={siteData.healthScore}
        siteName={siteData.name}
        onSliceClick={handleStatClick}
        // If SiteDetailAnalytics strictly requires "timeRange" strings, pass startDate/endDate as props into it
        // in your next iteration, or derive a string fallback here.
        startDate={startDate}
        endDate={endDate}
      />

      {/* Content Grid: Left + Right columns */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1.8fr 1fr", xl: "2.5fr 1fr" },
          gap: 3,
          alignItems: "stretch",
        }}
      >
        {/* Left Column */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            minWidth: 0,
            height: "100%",
          }}
        >
          <LazyLoadWrapper
            placeholderHeight={580}
            onVisible={fetchConnectorsStatus}
          >
            <ChargerTable
              chargers={filteredChargers.slice(
                page * rowsPerPage,
                (page + 1) * rowsPerPage,
              )}
              connectors={liveConnectors}
              loading={connectorsLoading}
              page={page}
              rowsPerPage={rowsPerPage}
              totalElements={filteredChargers.length}
              onPageChange={(newPage) => setPage(newPage)}
              onRowsPerPageChange={(newSize) => {
                setRowsPerPage(newSize);
                setPage(0);
              }}
              selectedChargerId={null}
              onChargerSelect={(id) =>
                navigate("/ocpp-stream", { state: { chargerId: id } })
              }
              onToggleStatus={(id, enabled) =>
                console.log("Toggle status", id, enabled)
              }
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onExport={handleExportChargers}
            />
          </LazyLoadWrapper>

          <LazyLoadWrapper
            placeholderHeight={424}
            onVisible={fetchTransactions}
            sx={{ flex: 1, display: "flex", flexDirection: "column" }}
          >
            <RecentTransactionsCard
              transactions={filteredTransactions.slice(0, 6)}
              customersMap={customersMap}
              onExport={handleExportTransactions}
              sx={{ flex: 1, height: "100%" }}
            />
          </LazyLoadWrapper>
        </Box>

        {/* Right Column */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
            height: "100%",
          }}
        >
          <LazyLoadWrapper placeholderHeight={200} onVisible={fetchAlerts}>
            <AlertSummaryCard
              alertStats={alertStats}
              onExport={handleExportAlerts}
              siteId={siteId}
              startDate={startDate}
              endDate={endDate}
            />
          </LazyLoadWrapper>

          <SiteInformation
            site={{
              siteId: siteInfo?.siteCode || siteInfo?.id,
              siteType: siteInfo?.siteType,
              totalConnectors:
                liveSiteTelemetry?.totalChargers || siteInfo?.totalConnectors,
              commissionDate: siteInfo?.commissionDate || siteInfo?.createdAt,
              timezone: siteInfo?.timezone || "UTC",
              ocppVersion: siteInfo?.ocppVersion || "1.6J",
              operator: siteInfo?.operatorType || siteInfo?.operator,
              status: siteInfo?.status,
            }}
          />
          <SiteLocation
            site={{ ...siteData, id: siteInfo?.id || siteId }}
            sx={{ flex: 1, height: "100%" }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default SiteDetail;
