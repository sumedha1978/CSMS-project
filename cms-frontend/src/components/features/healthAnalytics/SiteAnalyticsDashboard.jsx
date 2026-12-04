import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  lazy,
  Suspense,
  useRef,
} from "react";
import { Box, Skeleton } from "@mui/material";
import toast from "react-hot-toast";

import healthAnalyticsService from "../../../services/HealthAnalytics/HealthAnalyticsService";
import { handleApiError } from "../../../utils/errorHandler";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import { mergeSiteRow, getWsEntry } from "../../../utils/mergeData";
import { shouldApplyLiveWS } from "../../../utils/rangeUtils";

import SiteAnalyticsHeader from "./SiteAnalyticsHeader";
import SiteAnalyticsStateCards from "./SiteAnalyticsStateCards";
import SiteHealthScoreTrend from "./SiteHealthScoreTrend";
import SiteHealthDistribution from "./SiteHealthDistribution";
import TopPerformingSites from "./TopPerformingSites";
import TopIssuesAffectingSites from "./TopIssuesAffectingSites";
import AllSitesPerformance from "./AllSitesPerformance";

const RevenueBySite = lazy(() => import("./RevenueBySite"));
const EnergyConsumptionBySite = lazy(() => import("./EnergyConsumptionBySite"));
const AlertsBySite = lazy(() => import("./AlertsBySite"));
const RevenueVsHealthScore = lazy(() => import("./RevenueVsHealthScore"));

// Helper to get today's date in YYYY-MM-DD format (local timezone)
const getTodayDateString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const SiteAnalyticsDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadDeferredComponents, setLoadDeferredComponents] = useState(false);

  // ─── DEFAULT TO TODAY'S DATE ON INITIAL LOAD ──────────────────────────
  const [startDate, setStartDate] = useState(getTodayDateString());
  const [endDate, setEndDate] = useState(getTodayDateString());
  const { triggerRestSync, wsSiteHealth, wsSiteTelemetry, wsAlertSummary } =
    useGlobalWebSocket();

  const [sitePerformanceData, setSitePerformanceData] = useState([]);

  // Helper to compute days difference for APIs/components that still expect an integer
  const currentRangeInDays = useMemo(() => {
    if (!startDate || !endDate) return 0; // 0 for single day view
    const s = new Date(startDate);
    const e = new Date(endDate);
    const diff = Math.abs(e - s);
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }, [startDate, endDate]);

  const range = currentRangeInDays;
  const fetchVersionRef = useRef(0);

  const [searchQuery, setSearchQuery] = useState("");
  const tableLoading = loading;

  const fetchData = useCallback(
    async (showToast = false) => {
      const thisVersion = ++fetchVersionRef.current;
      try {
        setLoading(true);

        const options = {
          startDate,
          endDate,
          days: currentRangeInDays,
        };
        if (searchQuery.trim()) {
          options.keyword = searchQuery.trim();
        }

        const telemetryResponse = await healthAnalyticsService
          .getInfrastructureTelemetry(options)
          .catch(() => ({}));

        if (fetchVersionRef.current !== thisVersion) return;

        // Extract telemetry array safely
        const extractedPerformanceData = Array.isArray(telemetryResponse)
          ? telemetryResponse
          : telemetryResponse?.data?.content ||
            telemetryResponse?.content ||
            telemetryResponse?.data ||
            [];

        setSitePerformanceData(extractedPerformanceData);

        if (showToast) toast.success("Analytics refreshed");
      } catch (error) {
        if (fetchVersionRef.current !== thisVersion) return;
        handleApiError(error, "Failed to fetch analytics data");
      } finally {
        if (fetchVersionRef.current === thisVersion) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [startDate, endDate, currentRangeInDays, searchQuery],
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Pure Real-Time WebSocket Mode: No REST HTTP Polling ──
  // Data updates continuously via WebSocket STOMP context overlays (wsSiteTelemetry, wsSiteHealth, wsAlertSummary)

  // ─── Centralized merge: REST is truth for ALL infrastructure table fields ──────
  // WS patches only real-time status fields (healthScore, status, charger counts).
  // Revenue, energy, alerts, uptime, occupancy are authoritative from REST API.
  // WS overlay only applied for Today/1D — stale WS snapshots must not override
  // date-filtered REST responses when user switches to 7D/15D/30D/custom ranges.
  const mergedPerformanceData = useMemo(() => {
    const isLiveMode = shouldApplyLiveWS(range);
    if (!isLiveMode) return sitePerformanceData;

    return sitePerformanceData.map((site) => {
      const wsHealth = getWsEntry(wsSiteHealth, site.siteId);
      const wsTelemetry = getWsEntry(wsSiteTelemetry, site.siteId);

      // mergeSiteRow already keeps restSite.alertCount authoritative.
      // ALERT_SUMMARY_CHANGED carries lifetime active totals — not date-filtered counts.
      return mergeSiteRow(site, wsHealth, wsTelemetry);
    });
  }, [sitePerformanceData, wsSiteHealth, wsSiteTelemetry, range]);

  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        setLoadDeferredComponents(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleRefresh = () => {
    setRefreshing(true);
    setRefreshTrigger((prev) => prev + 1);
    fetchData(true);
  };

  const handleDownload = () => {
    toast.success("Generating report...");
  };

  return (
    <Box
      sx={{
        p: { xs: 1, sm: 2, md: 2 },
        width: "100%",
        maxWidth: "100%",
        overflowX: "hidden",
      }}
    >
      <SiteAnalyticsHeader
        refreshing={refreshing}
        onRefresh={handleRefresh}
        onDownload={handleDownload}
        startDate={startDate}
        endDate={endDate}
        onDateChange={(start, end) => {
          setStartDate(start);
          setEndDate(end);
        }}
      />

      {/* State Cards */}
      <SiteAnalyticsStateCards
        startDate={startDate}
        endDate={endDate}
        range={range}
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(2, minmax(0, 1fr))",
            xl: "2fr 1fr 1fr",
          },
          gap: 2,
          mb: 2,
        }}
      >
        <Box
          sx={{
            gridColumn: {
              xs: "span 1",
              md: "span 2",
              lg: "span 2",
              xl: "span 1",
            },
            height: { xs: 240, md: 250, lg: 320 },
          }}
        >
          <RevenueVsHealthScore
            startDate={startDate}
            endDate={endDate}
            range={range}
          />
        </Box>
        <Box sx={{ height: { xs: 240, md: 250, lg: 320 } }}>
          <SiteHealthDistribution
            data={mergedPerformanceData}
            loading={loading}
            range={range}
          />
        </Box>
        <Box sx={{ height: { xs: 240, md: 250, lg: 320 } }}>
          <TopPerformingSites data={mergedPerformanceData} loading={loading} />
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "2.2fr 1.8fr",
            xl: "3fr 1fr",
          },
          gap: 2,
          mb: 2,
        }}
      >
        <Box sx={{ height: { xs: 500, md: 380, lg: 350 }, minWidth: 0 }}>
          <AllSitesPerformance
            data={mergedPerformanceData}
            loading={tableLoading}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            range={range}
          />
        </Box>

        <Box sx={{ height: { xs: 400, md: 380, lg: 350 }, minWidth: 0 }}>
          <TopIssuesAffectingSites
            startDate={startDate}
            endDate={endDate}
            refreshTrigger={refreshTrigger}
          />
        </Box>
      </Box>

      {loadDeferredComponents && (
        <Suspense
          fallback={
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                  lg: "repeat(2, minmax(0, 1fr))",
                  xl: "repeat(4, minmax(0, 1fr))",
                },
                gap: 2,
                mb: 2,
              }}
            >
              {[1, 2, 3, 4].map((i) => (
                <Skeleton
                  key={i}
                  variant="rounded"
                  height={320}
                  sx={{ borderRadius: 2 }}
                />
              ))}
            </Box>
          }
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                lg: "repeat(2, minmax(0, 1fr))",
                xl: "repeat(3, minmax(0, 1fr))",
              },
              gap: 2,
              mb: 2,
            }}
          >
            <Box sx={{ height: { xs: 500, md: 380, lg: 320 } }}>
              <RevenueBySite
                data={mergedPerformanceData}
                loading={loading}
                startDate={startDate}
                endDate={endDate}
              />
            </Box>

            <Box sx={{ height: { xs: 500, md: 380, lg: 320 } }}>
              <EnergyConsumptionBySite
                data={mergedPerformanceData}
                loading={loading}
                startDate={startDate}
                endDate={endDate}
              />
            </Box>

            <Box sx={{ height: { xs: 500, md: 380, lg: 320 } }}>
              <AlertsBySite
                data={mergedPerformanceData}
                loading={loading}
                range={range}
                startDate={startDate}
                endDate={endDate}
              />
            </Box>

            {/* <Box sx={{ height: { xs: 500, md: 380, lg: 320 } }}>
              <RevenueVsHealthScore range={range} />
            </Box> */}
          </Box>
        </Suspense>
      )}
    </Box>
  );
};

export default SiteAnalyticsDashboard;
