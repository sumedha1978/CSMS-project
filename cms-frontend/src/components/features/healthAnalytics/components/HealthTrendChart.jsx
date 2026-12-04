import { useState, useEffect, useMemo } from "react";
import { CircularProgress } from "@mui/material";
import healthAnalyticsService from "../../../../services/HealthAnalytics/HealthAnalyticsService";
import {
  Card,
  CardContent,
  Box,
  Typography,
} from "@mui/material";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function HealthTrendChart({ siteId, startDate, endDate, data: externalData }) {
  const [healthTrend, setHealthTrend] = useState([]);
  const [loading, setLoading] = useState(false);

  // ── Calculate total days span ──
  const diffDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start) || isNaN(end)) return 0;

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
    // If parent supplied pre-fetched data, use it directly without making duplicate REST call
    if (Array.isArray(externalData) && externalData.length > 0) {
      setHealthTrend(externalData);
      return;
    }

    const fetchHealthTrend = async () => {
      // Prevent fetch if siteId or date bounds are missing
      if (!siteId || !startDate || !endDate) return;

      setLoading(true);

      try {
        const response = await healthAnalyticsService.getHealthTrend(siteId, startDate, endDate);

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
            score: null,
          }));

          const byHour = {};
          for (const item of rawData) {
            const dateObj = new Date(item.timestamp || item.date);
            if (isNaN(dateObj.getTime())) continue;
            let hour = dateObj.getHours();

            if (
              hour === 0 &&
              rawData[0] &&
              dateObj.getDate() !== new Date(rawData[0].timestamp || rawData[0].date).getDate()
            ) {
              hour = 24;
            }
            if (!byHour[hour]) byHour[hour] = [];
            byHour[hour].push(Number(item.healthScore ?? 0));
          }

          formattedData = hourlyBuckets.map((bucket, h) => {
            const scores = byHour[h] || [];
            return {
              date: bucket.date,
              score: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
            };
          });
        } else {
          formattedData = rawData.map((item) => ({
            date: new Date(item.date || item.timestamp).toLocaleDateString("en-US", {
              day: "numeric",
              month: "short",
            }),
            score: Number(item.healthScore ?? 0),
          }));
        }

        setHealthTrend(formattedData);
      } catch (error) {
        console.error("Health Trend API Error:", error);
        setHealthTrend([]);
      } finally {
        setLoading(false);
      }
    };

    fetchHealthTrend();
  }, [siteId, startDate, endDate, diffDays, externalData]);

  return (
    <Card
      sx={{
        borderRadius: 3,
        border: "1px solid #E2E8F0",
        boxShadow: "0 4px 12px rgba(15,23,42,.06)",
        height: "100%",
        minHeight: {
          xs: 300,
          sm: 330,
          md: 360,
          lg: 200,
        },
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CardContent
        sx={{
          p: {
            xs: 1.5,
            sm: 2,
            md: 2.5,
          },
          "&:last-child": {
            pb: {
              xs: 1.5,
              sm: 2,
            },
          },
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
            mb: 2,
          }}
        >
          <Box>
            <Typography
              sx={{
                fontWeight: 700,
                color: "#0F172A",
                fontSize: {
                  xs: 14,
                  sm: 15,
                  md: 16,
                },
              }}
            >
              Health Score Trend
            </Typography>
            <Typography
              sx={{
                color: "#64748B",
                fontSize: {
                  xs: 11,
                  sm: 12,
                },
              }}
            >
              {diffDays === 0
                ? "Historical health rating for today"
                : `Historical health rating over ${diffDays + 1} days`}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            flex: 1,
            width: "100%",
            minHeight: {
              xs: 220,
              sm: 240,
              md: 260,
              lg: 200,
            },
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={
                healthTrend.length > 0
                  ? healthTrend
                  : [{ date: "No Data", score: 0 }]
              }
              margin={{
                top: 0,
                right: 15,
                left: 0,
                bottom: 10,
              }}
            >
              <defs>
                <linearGradient
                  id="colorHealthScore"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  interval={xAxisInterval}
                  minTickGap={5}
                  angle={diffDays === 0 ? 0 : -45}
                  textAnchor={diffDays === 0 ? "middle" : "end"}
                  height={diffDays === 0 ? 35 : 60}
                  tick={{
                    fill: "#64748b",
                    fontSize: 9,
                  }}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 9 }}
                  tickFormatter={(value) => `${value}%`}
                  width={50}
                />
                <Tooltip
                  wrapperStyle={{
                    outline: "none",
                  }}
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const value = payload[0].value;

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
                          {label}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Box
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              bgcolor: "#ef4444",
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
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#ef4444"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorHealthScore)"
                connectNulls={true}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
}