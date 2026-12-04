import React, {
  useState,
  useEffect,
  useCallback,
  lazy,
  Suspense,
  useMemo,
  useRef,
} from "react";
import {
  Box,
  Card,
  Typography,
  Button,
  IconButton,
  Skeleton,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useSiteContext } from "../../../contexts/SiteContext";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import useSiteHealthAnalytics from "../../../hooks/useSiteHealthAnalytics";
import { getWsEntry } from "../../../utils/mergeData";
import { shouldApplyLiveWS } from "../../../utils/rangeUtils";

// Standard imports (loads immediately)
import AnalyticsHeader from "./components/AnalyticsHeader";
import KPICards from "./components/KPICards";
import HealthTrendChart from "./components/HealthTrendChart";
import HealthOverviewCard from "./components/HealthOverviewCard";

// Lazy loaded components
const UtilizationHeatmapCard = lazy(
  () => import("./components/UtilizationHeatmapCard"),
);
const TopIssuesCard = lazy(() => import("./components/TopIssuesCard"));
const RevenueVsHealthChart = lazy(
  () => import("./components/RevenueVsHealthChart"),
);
const RecommendationsDialog = lazy(
  () => import("./components/RecommendationsDialog"),
);

// ── CUSTOM FALLBACKS: Renders empty card blocks immediately ──

const CardSkeletonFallback = () => (
  <Card
    sx={{
      p: 2,
      height: "100%",
      minHeight: 250,
      borderRadius: 2,
      display: "flex",
      flexDirection: "column",
    }}
  >
    <Skeleton variant="text" width="40%" height={32} sx={{ mb: 2 }} />
    <Skeleton variant="rounded" width="100%" sx={{ flexGrow: 1 }} />
  </Card>
);

const KPICardSkeleton = () => (
  <Card
    sx={{
      p: 2,
      height: 130,
      borderRadius: 2,
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    }}
  >
    <Skeleton variant="text" width="60%" height={24} sx={{ mb: 1 }} />
    <Skeleton variant="text" width="40%" height={40} />
  </Card>
);

// Helper to get today's date in YYYY-MM-DD format (local timezone)
const getTodayDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function SiteHealthAnalytics() {
  const navigate = useNavigate();
  const location = useLocation();
  const { siteId: urlSiteId } = useParams();
  const { selectedSiteId, changeSite } = useSiteContext();
  // Set default state to today's date
  const [startDate, setStartDate] = useState(getTodayDateString());
  const [endDate, setEndDate] = useState(getTodayDateString());
  const [openRecs, setOpenRecs] = useState(false);

  const range = useMemo(() => {
    if (!startDate || !endDate) return "1D";
    const s = new Date(startDate);
    const e = new Date(endDate);
    const diff = Math.ceil(Math.abs(e - s) / (1000 * 60 * 60 * 24));
    return diff <= 1 ? "1D" : `${diff}D`;
  }, [startDate, endDate]);

  // URL param is authoritative — prevents wrong-site flash when SiteContext hasn't synced yet
  const activeSiteId = urlSiteId || selectedSiteId;

  useEffect(() => {
    if (
      selectedSiteId &&
      urlSiteId &&
      String(selectedSiteId) !== String(urlSiteId)
    ) {
      const newPath = location.pathname.replace(urlSiteId, selectedSiteId);
      navigate(newPath, { replace: true });
    } else if (urlSiteId && String(selectedSiteId) !== String(urlSiteId)) {
      changeSite(urlSiteId);
    }
  }, [urlSiteId, selectedSiteId, changeSite, location.pathname, navigate]);

  // Passed startDate and endDate to the custom hook
  const {
    siteInfo,
    kpi,
    healthTrend,
    gauge,
    heatmap,
    issues,
    dualLine,
    alertSummary,
    recommendations,
    loading,
    error,
    refetch,
    refetchBillingAndEnergy,
    refetchAlertsAndIssues,
    refetchGaugeAndTrend,
  } = useSiteHealthAnalytics(activeSiteId, startDate, endDate);

  const {
    wsChargers,
    recentAlerts,
    wsAlertSummary,
    wsSiteTelemetry,
    wsSiteHealth,
    triggerRestSync,
  } = useGlobalWebSocket();

  // ── Live Issues: Built from CHARGER_STATUS / CONNECTOR_STATUS WS events ──
  // Provides instant feedback when chargers go offline/faulted
  const siteChargers = useMemo(() => {
    if (!wsChargers || Object.keys(wsChargers).length === 0) return [];
    return Object.values(wsChargers).filter(
      (c) => String(c.siteId) === String(activeSiteId),
    );
  }, [wsChargers, activeSiteId]);

  const liveIssues = useMemo(() => {
    if (siteChargers.length === 0) return null;
    const offlineCount = siteChargers.filter(c => c.state === 'OFFLINE' || c.connectionStatus === 'OFFLINE').length;
    const faultedCount = siteChargers.filter(c => ['FAULTED', 'PARTIALLY_FAULTED'].includes(c.state)).length;
    const liveIssuesList = [];
    if (offlineCount > 0) liveIssuesList.push({ name: 'Offline Chargers', desc: `${offlineCount} charger${offlineCount > 1 ? 's' : ''} disconnected`, badge: 'Critical', badgeColor: '#fee2e2', textColor: '#ef4444', impact: `-${Math.min(offlineCount * 4, 20)} pts`, iconType: 'offline', iconColor: '#ef4444', iconBg: '#fef2f2' });
    if (faultedCount > 0) liveIssuesList.push({ name: 'Faulted Chargers', desc: `${faultedCount} charger${faultedCount > 1 ? 's' : ''} faulted`, badge: 'Critical', badgeColor: '#fee2e2', textColor: '#ef4444', impact: `-${Math.min(faultedCount * 5, 25)} pts`, iconType: 'critical', iconColor: '#ef4444', iconBg: '#fef2f2' });
    return liveIssuesList.length > 0 ? liveIssuesList : null;
  }, [siteChargers]);

  // ── Live Gauge: Driven by SITE_TELEMETRY_CHANGED / SITE_HEALTH_CHANGED / Live Charger State ──
  const liveGauge = useMemo(() => {
    const wsTelObj = getWsEntry(wsSiteTelemetry, activeSiteId);
    const wsHealthObj = getWsEntry(wsSiteHealth, activeSiteId);
    const wsScore = wsTelObj?.healthScore ?? wsHealthObj?.healthScore;
    const wsStatus = wsTelObj?.status ?? wsHealthObj?.status;

    let score = null;
    if (wsScore != null && wsScore > 0) {
      score = Math.max(0, Math.min(100, Math.round(wsScore)));
    } else if (wsTelObj || wsHealthObj || siteChargers.length > 0) {
      // Calculate dynamic health score from live operational chargers, uptime, and utilization
      const totalChargers = siteChargers.length || wsTelObj?.totalChargers || wsHealthObj?.totalChargers || 1;
      const offlineCount = siteChargers.filter(c => c.state === 'OFFLINE' || c.connectionStatus === 'OFFLINE').length;
      const faultedCount = siteChargers.filter(c => ['FAULTED', 'PARTIALLY_FAULTED'].includes(c.state)).length;
      const availabilityPct = totalChargers > 0 ? Math.max(0, ((totalChargers - offlineCount - faultedCount) / totalChargers) * 100) : 100;
      const uptimePct = wsTelObj?.uptime ?? wsTelObj?.averageUptime ?? wsHealthObj?.uptimePercentage ?? availabilityPct;
      const utilPct = wsTelObj?.utilization ?? wsHealthObj?.occupancyPercentage ?? 0;
      // Formula: Weighted availability (70%) + utilization bonus (30%)
      const dynamicScore = Math.round(0.7 * uptimePct + 0.3 * Math.min(100, utilPct * 2));
      score = Math.max(0, Math.min(100, dynamicScore));
    }

    if (score == null) return gauge;

    const label = wsStatus
      ? (['HEALTHY', 'GOOD', 'EXCELLENT'].includes(wsStatus.toUpperCase()) ? 'Healthy'
        : wsStatus.toUpperCase() === 'WARNING' ? 'Warning'
        : 'Critical')
      : (score >= 80 ? 'Healthy' : score >= 50 ? 'Warning' : 'Critical');
    const color = label === 'Healthy' ? '#22c55e' : label === 'Warning' ? '#f59e0b' : '#EF4444';
    return { score, color, label, pieData: [{ value: score, color }, { value: 100 - score, color: '#f1f5f9' }] };
  }, [wsSiteHealth, wsSiteTelemetry, activeSiteId, siteChargers, gauge]);

  // ── Live Alert Summary: Driven by ALERT_SUMMARY_CHANGED (priority) + SITE_TELEMETRY_CHANGED (fallback) ──
  // ALERT_SUMMARY_CHANGED provides per-site criticalCount, warningCount, activeCount — most accurate.
  const liveAlertSummary = useMemo(() => {
    const wsSummary = getWsEntry(wsAlertSummary, activeSiteId);
    const wsTelObj = getWsEntry(wsSiteTelemetry, activeSiteId);
    const obj = wsSummary || wsTelObj; // ALERT_SUMMARY_CHANGED wins over SITE_TELEMETRY_CHANGED
    if (obj) {
      return {
        critical: obj.criticalCount ?? obj.criticalAlerts ?? obj.critical ?? 0,
        warning: obj.warningCount ?? obj.warningAlerts ?? obj.warning ?? 0,
        total: obj.activeCount ?? obj.totalAlerts ?? obj.total ?? 0,
      };
    }
    return null;
  }, [wsAlertSummary, wsSiteTelemetry, activeSiteId]);

  // ── KPI Cards & Recommendations: Driven by site-scoped SITE_TELEMETRY_CHANGED / DASHBOARD_KPI_CHANGED ──
  const isLiveMode = shouldApplyLiveWS(range);

  const liveSiteKpi = useMemo(() => {
    const wsTelObj = getWsEntry(wsSiteTelemetry, activeSiteId);
    if (!wsTelObj) return null;

    return {
      uptime: {
        value: wsTelObj.uptime ?? wsTelObj.averageUptime ?? kpi?.uptime?.value ?? 0,
        change: wsTelObj.uptimeChange ?? kpi?.uptime?.change,
        sparkline: kpi?.uptime?.sparkline || [],
      },
      utilization: {
        value: wsTelObj.utilization ?? kpi?.utilization?.value ?? 0,
        change: wsTelObj.utilizationChange ?? kpi?.utilization?.change,
        sparkline: kpi?.utilization?.sparkline || [],
      },
      revenue: {
        value: wsTelObj.totalRevenue ?? wsTelObj.revenue ?? kpi?.revenue?.value ?? 0,
        change: wsTelObj.revenueChange ?? kpi?.revenue?.change,
        sparkline: kpi?.revenue?.sparkline || [],
      },
      energy: {
        value: wsTelObj.energyDelivered ?? wsTelObj.totalEnergyConsumption ?? kpi?.energy?.value ?? 0,
        change: wsTelObj.energyChange ?? kpi?.energy?.change,
        sparkline: kpi?.energy?.sparkline || [],
      },
    };
  }, [wsSiteTelemetry, activeSiteId, kpi]);

  const effectiveKpi = isLiveMode ? (liveSiteKpi ?? kpi) : kpi;
  const effectiveGauge = isLiveMode ? (liveGauge ?? gauge) : gauge;
  const effectiveAlertSummary = isLiveMode ? (liveAlertSummary ?? alertSummary) : alertSummary;
  // BUG 3 FIX: Prepend live WS issues (offline/faulted chargers) to REST issues instead of
  // wholesale replacing them. This preserves the detailed backend issue list (error codes,
  // affected charger counts, health impact) while surfacing the most urgent hardware state first.
  const effectiveIssues = isLiveMode && liveIssues?.length > 0
    ? [...liveIssues, ...(issues || [])].slice(0, 10)
    : issues;

  const effectiveRecommendations = useMemo(() => {
    const wsTelObj = getWsEntry(wsSiteTelemetry, activeSiteId);
    if (isLiveMode && Array.isArray(wsTelObj?.recommendations) && wsTelObj.recommendations.length > 0) {
      return wsTelObj.recommendations;
    }
    return recommendations;
  }, [wsSiteTelemetry, activeSiteId, recommendations, isLiveMode]);

  // ── Pure Real-Time WebSocket Mode: No REST HTTP Polling ──
  // Data updates continuously via WebSocket STOMP context overlays (wsSiteTelemetry, wsSiteHealth, wsAlertSummary, wsChargers)

  // ── Computed date range label (memoized) ──
  const dateRangeLabel = useMemo(() => {
    if (!startDate || !endDate) return "";

    const start = new Date(startDate);
    const end = new Date(endDate);

    // Ensure valid dates before formatting
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return "";

    // If start and end date are the same, just show one date
    if (startDate === endDate) {
      return start.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }

    return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  }, [startDate, endDate]);

  // ── Loading State ──
  if (loading) {
    return (
      <Box
        sx={{
          p: { xs: 1.5, sm: 2.5, md: 3 },
          backgroundColor: "#f8fafc",
          minHeight: "80vh",
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5} mb={3}>
          <IconButton
            aria-label="action"
            onClick={() => navigate("/analytics")}
            sx={{
              border: "1px solid #e2e8f0",
              bgcolor: "#fff",
              borderRadius: "8px",
            }}
          >
            <ArrowBackIcon sx={{ fontSize: 18, color: "#64748b" }} />
          </IconButton>
          <Box>
            <Skeleton variant="text" width={300} height={36} />
            <Skeleton variant="text" width={200} height={20} />
          </Box>
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(4, 1fr)",
            },
            gap: 2,
            mb: 3,
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={130}
              sx={{ borderRadius: 2 }}
            />
          ))}
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "3fr 2fr" },
            gap: 2,
            mb: 3,
          }}
        >
          <Skeleton variant="rounded" height={280} sx={{ borderRadius: 2 }} />
          <Skeleton variant="rounded" height={280} sx={{ borderRadius: 2 }} />
        </Box>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(2, 1fr)",
              lg: "1.2fr 1fr 1fr",
            },
            gap: 2,
          }}
        >
          {[1, 2, 3].map((i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={250}
              sx={{ borderRadius: 2 }}
            />
          ))}
        </Box>
      </Box>
    );
  }

  // ── Error State ──
  if (error) {
    return (
      <Box
        sx={{
          p: { xs: 1.5, sm: 2.5, md: 3 },
          backgroundColor: "#f8fafc",
          minHeight: "80vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Card
          sx={{
            p: 4,
            borderRadius: 3,
            textAlign: "center",
            maxWidth: 400,
            border: "1px solid #fee2e2",
          }}
        >
          <WarningIcon sx={{ fontSize: 48, color: "#ef4444", mb: 2 }} />
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: "#0f172a", mb: 1 }}
          >
            Failed to Load Analytics
          </Typography>
          <Typography sx={{ fontSize: "0.85rem", color: "#64748b", mb: 3 }}>
            {error}
          </Typography>
          <Box display="flex" gap={1.5} justifyContent="center">
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate("/analytics")}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                borderColor: "#e2e8f0",
                color: "#64748b",
              }}
            >
              Go Back
            </Button>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={refetch}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                bgcolor: "#2563eb",
                "&:hover": { bgcolor: "#1d4ed8" },
              }}
            >
              Retry
            </Button>
          </Box>
        </Card>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2.5, md: 3 },
        width: "100%",
        maxWidth: "100%",
        overflowX: "hidden",
        backgroundColor: "#f8fafc",
      }}
    >
      {/* HEADER ROW */}
      {loading ? (
        <Box display="flex" alignItems="center" gap={1.5} mb={3}>
          <Skeleton
            variant="rounded"
            width={40}
            height={40}
            sx={{ borderRadius: "8px" }}
          />
          <Box>
            <Skeleton variant="text" width={300} height={36} />
            <Skeleton variant="text" width={200} height={20} />
          </Box>
        </Box>
      ) : (
        <Box sx={{ mb: 3 }}>
          <AnalyticsHeader
            siteInfo={siteInfo}
            siteId={activeSiteId}
            startDate={startDate}
            endDate={endDate}
            setStartDate={setStartDate}
            setEndDate={setEndDate}
            dateRangeLabel={dateRangeLabel}
            onBack={() => navigate("/analytics")}
          />
        </Box>
      )}

      {/* KPI CARDS ROW */}
      {loading ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(4, 1fr)",
            },
            gap: 2,
            mb: 3,
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <KPICardSkeleton key={i} />
          ))}
        </Box>
      ) : (
        <KPICards kpi={effectiveKpi} startDate={startDate} endDate={endDate} range={range} />
      )}

      {/* MIDDLE TREND & OVERVIEW ROW */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "3fr 2fr" },
          gap: 2,
          mb: 3,
        }}
      >
        {loading ? (
          <CardSkeletonFallback />
        ) : (
          <HealthTrendChart
            data={healthTrend}
            siteId={activeSiteId}
            startDate={startDate}
            endDate={endDate}
          />
        )}

        {loading ? (
          <CardSkeletonFallback />
        ) : (
          <HealthOverviewCard
            gauge={effectiveGauge}
            alertSummary={effectiveAlertSummary}
            onViewRecommendations={() => setOpenRecs(true)}
          />
        )}
      </Box>

      {/* BOTTOM DETAILS ROW (Lazy Loaded Components) */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(2, 1fr)",
            lg: "1.2fr 1fr 1fr",
          },
          gap: 2,
          mb: 3,
        }}
      >
        {loading ? (
          <CardSkeletonFallback />
        ) : (
          <Suspense fallback={<CardSkeletonFallback />}>
            <UtilizationHeatmapCard heatmap={heatmap} />
          </Suspense>
        )}

        {loading ? (
          <CardSkeletonFallback />
        ) : (
          <Suspense fallback={<CardSkeletonFallback />}>
            <TopIssuesCard issues={effectiveIssues} />
          </Suspense>
        )}

        {loading ? (
          <CardSkeletonFallback />
        ) : (
          <Suspense fallback={<CardSkeletonFallback />}>
            <RevenueVsHealthChart
              data={dualLine}
              siteId={activeSiteId}
              startDate={startDate}
              endDate={endDate}
            />
          </Suspense>
        )}
      </Box>

      {/* RECOMMENDATIONS DIALOG MODAL */}
      <Suspense fallback={null}>
        {openRecs && (
          <RecommendationsDialog
            open={openRecs}
            onClose={() => setOpenRecs(false)}
            siteInfo={siteInfo}
            activeSiteId={activeSiteId}
            gauge={effectiveGauge}
            recommendations={effectiveRecommendations}
          />
        )}
      </Suspense>
    </Box>
  );
}
