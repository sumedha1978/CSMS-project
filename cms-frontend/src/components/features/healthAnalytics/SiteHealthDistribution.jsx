import React, { useMemo, useState, useEffect, useCallback } from "react";

import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
} from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Sector,
} from "recharts";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import healthAnalyticsService from "../../../services/HealthAnalytics/HealthAnalyticsService";
import { isTodayRange, shouldApplyLiveWS } from "../../../utils/rangeUtils";
import { mergeCompanyKPI } from "../../../utils/mergeData";

/**
 * Site Health Distribution component
 * REST cards API is baseline truth; WebSocket (wsCompanyKPI) patches live counts.
 */
const SiteHealthDistribution = ({
  data = [],
  loading = false,
  range,
  siteId,
  startDate,
  endDate,
}) => {
  const { triggerRestSync, wsCompanyKPI, wsDashboardKPI } = useGlobalWebSocket();
  const [restKPI, setRestKPI] = useState(null);
  const isHistorical = !isTodayRange(range);

  const fetchCards = useCallback(async () => {
    try {
      let response;

      // =========================
      // TODAY → LIVE/TODAY DATA
      // =========================
      if (!startDate || !endDate || isTodayRange(range)) {
        response = await healthAnalyticsService.getHealthAnalyticsCards({
          siteId,
          days: 0,
        });
      }

      // =========================
      // HISTORICAL DATE RANGE
      // =========================
      else {
        response = await healthAnalyticsService.getHealthAnalyticsCards({
          siteId,
          startDate,
          endDate,
        });
      }

      if (response?.status === true && response?.data) {
        setRestKPI(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch site health distribution:", error);
    }
  }, [siteId, startDate, endDate, range]);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  useEffect(() => {
    if (triggerRestSync > 0) {
      const timer = setTimeout(fetchCards, 5000);
      return () => clearTimeout(timer);
    }
  }, [triggerRestSync, fetchCards]);

  // REST is truth, WS (wsCompanyKPI) patches healthy/warning/critical counts in Live/Today mode
  const mergedKPI = useMemo(() => {
    const isLiveMode = shouldApplyLiveWS(range);
    const wsTarget = wsCompanyKPI || wsDashboardKPI;
    return isLiveMode ? mergeCompanyKPI(restKPI, wsTarget) : restKPI || {};
  }, [restKPI, wsCompanyKPI, wsDashboardKPI, range]);

  const healthy = mergedKPI.healthySites ?? 0;
  const warning = mergedKPI.warningSites ?? 0;
  const critical = mergedKPI.criticalSites ?? 0;
  const averageScore = mergedKPI.averageUptime ?? 0;

  const allStatuses = useMemo(
    () => [
      { name: "Healthy", value: healthy, color: "#16a34a", key: "healthy" },
      { name: "Warning", value: warning, color: "#ca8a04", key: "warning" },
      { name: "Critical", value: critical, color: "#dc2626", key: "critical" },
    ],
    [healthy, warning, critical],
  );

  const pieData = useMemo(
    () => allStatuses.filter((item) => item.value > 0),
    [allStatuses],
  );

  const renderActiveShape = (props) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } =
      props;
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 4}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
      </g>
    );
  };

  return (
    <Card
      sx={{
        borderRadius: 2,
        p: 1.5,
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: "1px solid #e2e8f0",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        width: "100%",
        maxWidth: "100%",
      }}
    >
      <CardContent
        sx={{
          p: 1.5,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          position: "relative",
        }}
      >
        {/* Loading Overlay */}
        {loading && (
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
              backgroundColor: "rgba(255, 255, 255, 0.7)",
            }}
          >
            <CircularProgress size={32} />
          </Box>
        )}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 1,
          }}
        >
          <Box>
            <Typography
              variant="body1"
              sx={{ fontWeight: 700, fontSize: "0.875rem" }}
            >
              Site Health Distribution
            </Typography>
            <Typography variant="caption" color="#64748b">
              Status across all sites
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              backgroundColor: isHistorical ? "#f1f5f9" : "#f0fdf4",
              px: 0.8,
              py: 0.2,
              borderRadius: 1.5,
            }}
          >
            <Box
              sx={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                backgroundColor: isHistorical ? "#64748b" : "#22c55e",
                animation: isHistorical
                  ? "none"
                  : "pulse 2s infinite ease-in-out",
              }}
            />
            <Typography
              sx={{
                fontSize: "0.55rem",
                fontWeight: 700,
                color: isHistorical ? "#475569" : "#166534",
                textTransform: "uppercase",
              }}
            >
              {isHistorical
                ? typeof range === "object"
                  ? "Range"
                  : `${range}D`
                : "Live"}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexDirection: {
              xs: "column",
              sm: "row",
            },
            gap: 2,
            py: 0,
          }}
        >
          {/* Pie Chart Section */}
          <Box
            sx={{
              position: "relative",
              width: 170,
              height: 170,
              flexShrink: 0,
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={
                    pieData.length > 0
                      ? pieData
                      : [{ value: 1, color: "#f1f5f9", name: "empty" }]
                  }
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="90%"
                  paddingAngle={5}
                  dataKey="value"
                  isAnimationActive={false}
                  activeShape={
                    pieData.length > 0 ? renderActiveShape : undefined
                  }
                >
                  {pieData.length > 0 ? (
                    pieData.map((entry) => (
                      <Cell
                        key={entry.key || entry.name}
                        fill={entry.color}
                        stroke="none"
                      />
                    ))
                  ) : (
                    <Cell key="empty" fill="#f1f5f9" stroke="none" />
                  )}
                </Pie>
                {pieData.length > 0 && (
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "none",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                  />
                )}
              </PieChart>
            </ResponsiveContainer>

            {/* Center text */}
            <Box
              sx={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                textAlign: "center",
                pointerEvents: "none",
              }}
            >
              <Typography
                sx={{
                  fontSize: "1rem",
                  fontWeight: 800,
                  color: "#0f172a",
                  lineHeight: 1,
                }}
              >
                {(() => {
                  const total = healthy + warning + critical;
                  if (total === 0) return "100%";
                  return `${Math.round((healthy / total) * 100)}%`;
                })()}
              </Typography>
              <Typography sx={{ fontSize: "0.55rem", color: "#64748b" }}>
                Avg
              </Typography>
            </Box>
          </Box>

          {/* Legend Section */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 0.5,
              flexGrow: 1,
            }}
          >
            {allStatuses.map((item) => (
              <Box
                key={item.name}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  p: 0.4,
                  borderRadius: 1,
                  "&:hover": { backgroundColor: "#f1f5f9" },
                }}
              >
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    backgroundColor: item.color,
                    flexShrink: 0,
                  }}
                />
                <Typography
                  sx={{ fontSize: "0.7rem", color: "#64748b", fontWeight: 500 }}
                >
                  {item.name}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    color: "#0f172a",
                    ml: "auto",
                  }}
                >
                  {item.value}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SiteHealthDistribution;
