import React, { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
} from "@mui/material";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import healthAnalyticsService from "../../../services/HealthAnalytics/HealthAnalyticsService";
import {
  getDiffDays,
  getXAxisInterval,
  formatChartDate,
} from "../../../utils/chartUtils";

export default function RevenueVsHealthScore({
  range = 0,
  startDate,
  endDate,
}) {
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState([]);

  // ── Calculate total days span for interval spacing ──
  const isTodayMode = useMemo(() => {
    if (!startDate || !endDate) return false;

    const today = new Date();

    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    return startDate === todayString && endDate === todayString;
  }, [startDate, endDate]);

  const diffDays = useMemo(() => {
    // IMPORTANT:
    // Today is represented by days=0 for this API/chart.
    if (isTodayMode) return 0;

    return getDiffDays(startDate, endDate, range);
  }, [startDate, endDate, range, isTodayMode]);

  // ── Determine X-Axis Interval (Gaps) based on your rules ──
  const xAxisInterval = useMemo(() => getXAxisInterval(diffDays), [diffDays]);

  useEffect(() => {
    const fetchScatterData = async () => {
      setLoading(true);
      try {
        // Pass `null` for siteId since this is the global dashboard, followed by dates
        const response = await healthAnalyticsService.getHealthvsRevenue(
          null,
          isTodayMode ? null : startDate,
          isTodayMode ? null : endDate,
          isTodayMode ? 0 : null,
        );
        console.log("Revenue API:", response);

        const arrayData = Array.isArray(response)
          ? response
          : response?.status === true && Array.isArray(response?.data)
            ? response.data
            : null;

        if (arrayData) {
          const formattedData = arrayData
            .map((item) => ({
              date: item.timestamp || item.date,
              revenue: Number(item.revenue ?? 0),
              health: Number(item.healthScore ?? 0),
            }))
            .sort((a, b) => new Date(a.date) - new Date(b.date));

          setChartData(formattedData);
        } else {
          setChartData([]);
        }
      } catch (error) {
        console.error("Error fetching health vs revenue scatter data:", error);
        setChartData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchScatterData();
  }, [startDate, endDate, range, diffDays]);

  return (
    <Card
      sx={{
        borderRadius: 1.5,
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
      <CardContent sx={{ p: 2, flexGrow: 1, position: "relative" }}>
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
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
          mb={1.5}
        >
          <Box>
            <Typography
              fontWeight={700}
              fontSize="0.875rem"
              color="#0F172A"
              mb={0.5}
            >
              Revenue vs Health Score
            </Typography>
            <Typography fontSize="0.65rem" color="#64748B">
              Revenue (₹)
            </Typography>
          </Box>
        </Box>

        {/* Chart Area */}
        <Box sx={{ flexGrow: 1, width: "100%", height: 160, minHeight: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={
                chartData.length > 0
                  ? chartData
                  : [{ displayDate: "No Data", revenue: 0, health: 0 }]
              }
              margin={{
                top: 10,
                right: 5,
                left: 0,
                bottom: diffDays === 0 ? 0 : 15,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#F1F5F9"
              />

              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                interval={diffDays === 0 ? 1 : xAxisInterval}
                minTickGap={diffDays === 0 ? 0 : 20}
                angle={diffDays === 0 ? 0 : -45}
                textAnchor={diffDays === 0 ? "middle" : "end"}
                height={diffDays === 0 ? 30 : 35}
                tick={{
                  fill: "#64748B",
                  fontSize: diffDays === 0 ? 8 : 9,
                }}
                tickFormatter={(value) => {
                  if (diffDays === 0) {
                    const date = new Date(value);
                    const hours = date.getHours();

                    // Next day's 00:00 should be displayed as 24 hrs
                    if (
                      hours === 0 &&
                      date.getDate() !== new Date(startDate).getDate()
                    ) {
                      return "24 hrs";
                    }

                    return `${hours} hrs`;
                  }

                  return formatChartDate(value, diffDays);
                }}
              />

              <YAxis
                yAxisId="left"
                axisLine={false}
                tickLine={false}
                width={40}
                tick={{
                  fill: "#64748B",
                  fontSize: 9,
                }}
                tickFormatter={(value) => {
                  if (value >= 100000) return `${(value / 100000).toFixed(1)}L`;
                  if (value >= 1000) return `${Math.round(value / 1000)}K`;
                  return value;
                }}
              />

              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                width={30}
                tick={{
                  fill: "#64748B",
                  fontSize: 9,
                }}
                tickFormatter={(value) => `${value}%`}
              />

              <Tooltip
                formatter={(value, name) => {
                  if (name === "revenue") {
                    return [`₹${Number(value).toLocaleString()}`, "Revenue"];
                  }
                  return [`${value}%`, "Health Score"];
                }}
              />

              <Line
                yAxisId="left"
                type="monotone"
                dataKey="revenue"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
              />

              <Line
                yAxisId="right"
                type="monotone"
                dataKey="health"
                stroke="#EF4444"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            gap: 3,
            mt: 2,
          }}
        >
          <Box display="flex" alignItems="center" gap={0.5}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: "#10B981",
              }}
            />
            <Typography fontSize="0.7rem" color="#64748B">
              Revenue
            </Typography>
          </Box>

          <Box display="flex" alignItems="center" gap={0.5}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: "#EF4444",
              }}
            />
            <Typography fontSize="0.7rem" color="#64748B">
              Health Score
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
