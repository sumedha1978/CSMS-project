import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
} from "@mui/material";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import healthAnalyticsService from "../../../services/HealthAnalytics/HealthAnalyticsService";

const SiteHealthScoreTrend = ({ startDate, endDate }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  // ── Calculate total days span between startDate and endDate ──
  const diffDays = useMemo(() => {
    if (!startDate || !endDate) return 7;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start) || isNaN(end)) return 7;

    const timeDiff = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }, [startDate, endDate]);

  // ── Determine X-Axis Interval (Gaps) ──
  const xAxisInterval = useMemo(() => {
    if (diffDays <= 0) return 1; // 1-Day hourly view: show every 2nd tick
    if (diffDays <= 30) return 0; // Show all days (0 gap)
    if (diffDays <= 45) return 1; // Keep 1 day gap (show every 2nd day)
    if (diffDays <= 60) return 2; // Keep 2 days gap (show every 3rd day)

    // For > 60 days, dynamically scale (+1 gap per 15 days)
    return Math.floor((diffDays - 31) / 15);
  }, [diffDays]);

  useEffect(() => {
    const fetchTrendData = async () => {
      setLoading(true);
      try {
        // Pass `null` for siteId since this is the global dashboard, followed by exact dates
        const response = await healthAnalyticsService.getHealthTrend(null, startDate, endDate);

        const arrayData = Array.isArray(response)
          ? response
          : response?.status === true && Array.isArray(response?.data)
            ? response.data
            : null;

        if (arrayData) {
          const todayData = diffDays === 0 ? arrayData.slice(0, 13) : arrayData;

          const formattedData = todayData.map((item, index) => {
            let dtStr = item.date;
            if (typeof dtStr === 'string' && !dtStr.endsWith('Z') && !dtStr.match(/[+-]\d{2}:\d{2}$/)) {
              dtStr = dtStr.trim().replace(' ', 'T') + 'Z';
            }
            const d = dtStr ? new Date(dtStr) : null;

            let displayDate = "";
            let tooltipLabel = "";

            if (diffDays === 0) {
              const hourBucket = index * 2;
              displayDate = `${hourBucket}h`;
              tooltipLabel =
                d && !isNaN(d)
                  ? d.toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })
                  : `${hourBucket}:00`;
            } else {
              displayDate = d && !isNaN(d) ? d.toLocaleDateString("en-US", {
                day: "numeric",
                month: "short",
              }) : "";
              tooltipLabel = d && !isNaN(d) ? d.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              }) : "";
            }

            const val = Math.round(item.healthScore ?? item.score ?? 0);

            return {
              displayDate,
              date: displayDate,
              healthScore: val,
              score: val,
              fullDate: tooltipLabel,
              tooltipLabel,
            };
          });

          setData(formattedData);
        } else {
          setData([]);
        }
      } catch (error) {
        console.error("Error fetching health trend data:", error);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTrendData();
  }, [startDate, endDate, diffDays]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const dataItem = payload[0].payload;
      const tooltipTitle = dataItem?.tooltipLabel || label;
      const value = payload[0].value;

      let statusColor = "#22c55e";
      if (value < 50) statusColor = "#ef4444";
      else if (value < 80) statusColor = "#f59e0b";

      return (
        <Box
          sx={{
            backgroundColor: "#fff",
            p: 2,
            border: "1px solid #e2e8f0",
            borderRadius: 2,
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: "#64748b",
              display: "block",
              mb: 0.5,
              fontWeight: 600,
            }}
          >
            {tooltipTitle}
          </Typography>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: statusColor,
              }}
            />
            <Typography
              variant="body2"
              sx={{ color: "#0f172a", fontWeight: 700 }}
            >
              Score: {Number(value || 0).toFixed(1)}%
            </Typography>
          </Box>
        </Box>
      );
    }
    return null;
  };

  return (
    <Card
      sx={{
        borderRadius: 2,
        p: 1,
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: "1px solid #e2e8f0",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <CardContent
        sx={{
          p: 1.2,
          pb: "4px !important",
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
          mb={0.5}
        >
          <Box>
            <Typography
              sx={{ fontWeight: 700, fontSize: "0.8rem", color: "#0f172a" }}
            >
              Health Score Trend
            </Typography>
            <Typography sx={{ fontSize: "0.65rem", color: "#64748b" }}>
              Network performance overview
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            flexGrow: 1,
            width: "100%",
            position: "relative",
            minHeight: 0,
            mt: 0.5,
          }}
        >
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
                zIndex: 1,
                backgroundColor: "rgba(255, 255, 255, 0.7)",
              }}
            >
              <CircularProgress size={32} />
            </Box>
          )}

          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={
                data.length > 0
                  ? data
                  : [{ displayDate: "No Data", healthScore: 0 }]
              }
              margin={{ top: 10, right: 10, left: -25, bottom: 25 }}
            >
              <defs>
                <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0b66f8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#0362fa" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis
                dataKey="displayDate"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748b",
                  fontSize: 9,
                  angle: diffDays === 0 ? 0 : -45,
                  textAnchor: diffDays === 0 ? "middle" : "end",
                }}
                interval={xAxisInterval}
                height={diffDays === 0 ? 35 : 50}
                padding={{ left: 5, right: 5 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 9 }}
                tickFormatter={(value) => `${value}%`}
                domain={[0, 100]}
                width={60}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="healthScore"
                stroke="#0964f5"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorHealth)"
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SiteHealthScoreTrend;