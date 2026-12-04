import React, { useEffect, useState, useMemo } from "react";
import { Card, CardContent, Box, Typography, CircularProgress } from "@mui/material";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import healthAnalyticsService from "../../../../services/HealthAnalytics/HealthAnalyticsService";

export default function RevenueVsHealthChart({ siteId, startDate, endDate, data: externalData }) {
  const [loading, setLoading] = useState(false);
  const [dualLine, setDualLine] = useState([]);

  const diffDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start) || isNaN(end)) return 0;

    return Math.floor(
      Math.abs(end - start) / (1000 * 60 * 60 * 24),
    );
  }, [startDate, endDate]);

  useEffect(() => {
    // If parent supplied pre-fetched data, use it directly without making duplicate REST call
    if (Array.isArray(externalData) && externalData.length > 0) {
      setDualLine(externalData);
      return;
    }

    const fetchChartData = async () => {
      if (!siteId || !startDate || !endDate) return;

      setLoading(true);

      try {
        const response = await healthAnalyticsService.getHealthvsRevenue(
          siteId,
          startDate,
          endDate,
        );

        const rawData = Array.isArray(response)
          ? response
          : response?.status
            ? response.data
            : [];

        let formattedData = [];
        if (diffDays === 0) {
          // Pre-populate 25 buckets for 0h to 24h
          const hourlyBuckets = Array.from({ length: 25 }, (_, h) => ({
            date: `${h}h`,
            revenue: 0,
            health: 0,
          }));

          const byHour = {};
          for (const item of rawData) {
            const dateObj = new Date(item.timestamp || item.date || item.snapshotTime);
            if (isNaN(dateObj.getTime())) continue;
            let hour = dateObj.getHours();

            if (
              hour === 0 &&
              rawData[0] &&
              new Date(item.timestamp || item.date).getDate() !==
                new Date(rawData[0].timestamp || rawData[0].date).getDate()
            ) {
              hour = 24;
            }
            if (!byHour[hour]) byHour[hour] = [];
            byHour[hour].push(item);
          }

          formattedData = hourlyBuckets.map((bucket, h) => {
            const items = byHour[h] || [];
            const avgRev = items.length > 0 ? items.reduce((a, b) => a + Number(b.revenue ?? 0), 0) / items.length : 0;
            const avgHealth = items.length > 0 ? items.reduce((a, b) => a + Number(b.healthScore ?? b.score ?? 0), 0) / items.length : 0;
            return {
              date: bucket.date,
              revenue: Math.round(avgRev * 100) / 100,
              health: Math.round(avgHealth * 10) / 10,
            };
          });
        } else {
          formattedData = rawData.map((item) => ({
            date: new Date(item.date || item.timestamp).toLocaleDateString("en-US", {
              day: "numeric",
              month: "short",
            }),
            revenue: Number(item.revenue ?? 0),
            health: Number(item.healthScore ?? item.score ?? 0),
          }));
        }
        setDualLine(formattedData);
      } catch (error) {
        console.error("Revenue vs Health API Error:", error);
        setDualLine([]);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [siteId, startDate, endDate, diffDays, externalData]);

  if (loading) {
    return (
      <Card
        sx={{
          borderRadius: 2,
          boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
          border: "1px solid #e2e8f0",
          height: "100%",
          minHeight: 250,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <CardContent
          sx={{
            p: 2,
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="100%"
          >
            <CircularProgress />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        borderRadius: 2,
        boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
        border: "1px solid #e2e8f0",
      }}
    >
      <CardContent sx={{ p: 2 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={1}
        >
          <Box>
            <Typography
              sx={{ fontWeight: 700, fontSize: "0.875rem", color: "#0f172a" }}
            >
              Revenue vs Health Score
            </Typography>
            <Typography sx={{ fontSize: "0.68rem", color: "#64748b" }}>
              {diffDays === 0
                ? "Correlation for today"
                : `Correlation over ${diffDays + 1} days`}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ width: "100%", height: 130 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={
                dualLine.length > 0
                  ? dualLine
                  : [{ date: "No Data", revenue: 0, health: 0 }]
              }
              margin={{ top: 10, right: 0, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                interval={diffDays === 0 ? 1 : 0}
                minTickGap={diffDays === 0 ? 20 : 5}
                angle={diffDays === 0 ? 0 : -45}
                textAnchor={diffDays === 0 ? "middle" : "end"}
                height={diffDays === 0 ? 35 : 60}
                tick={{
                  fill: "#64748b",
                  fontSize: 8,
                }}
              />
              <YAxis
                yAxisId="left"
                axisLine={false}
                tickLine={false}
                width={45}
                tick={{ fill: "#64748b", fontSize: 9 }}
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
                width={35}
                tick={{ fill: "#64748b", fontSize: 9 }}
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
                strokeWidth={1.5}
                dot={false}
                connectNulls={true}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="health"
                stroke="#EF4444"
                strokeWidth={1.5}
                dot={false}
                connectNulls={true}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>

        <Box display="flex" justifyContent="center" gap={2} sx={{ mt: 1.5 }}>
          <Box display="flex" alignItems="center" gap={0.5}>
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                bgcolor: "#10B981",
              }}
            />
            <Typography
              sx={{ fontSize: "0.65rem", fontWeight: 600, color: "#64748b" }}
            >
              Revenue (₹)
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={0.5}>
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                bgcolor: "#ef4444",
              }}
            />
            <Typography
              sx={{ fontSize: "0.65rem", fontWeight: 600, color: "#64748b" }}
            >
              Health Score
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
