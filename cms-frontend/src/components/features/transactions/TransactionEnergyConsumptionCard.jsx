import React, { useState, useEffect, useMemo } from "react";
import { Box, Card, CardContent, Typography } from "@mui/material";
import TrendingUp from "@mui/icons-material/TrendingUp";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import kpiService from "../../../services/energyKpiService";
import { useSiteContext } from "../../../contexts/SiteContext";
import {
  groupTransactionsByDate,
  groupTransactionsByHour,
} from "./transactionUtils";
import { parseIST } from "../../../utils/dateUtils";

/**
 * Custom Tooltip for the Energy Chart
 */
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Box
        sx={{
          backgroundColor: "#fff",
          p: 1,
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
        <Typography
          variant="body2"
          sx={{ color: "#0f172a", fontWeight: 700 }}
        >
          {Number(payload[0].value || 0).toFixed(2)} kWh
        </Typography>
      </Box>
    );
  }
  return null;
};

export default function TransactionEnergyConsumptionCard({
  targetTransactions = [],
  rangeInfo = { label: "Today", days: 1, hours: 24, interval: 1 },
  timeRange = "today",
  startDate,
  endDate,
}) {
  const { selectedSiteId } = useSiteContext();
  const [apiData, setApiData] = useState(null);

  const effectiveDays = useMemo(() => {
    if (startDate && endDate) {
      const s = parseIST(`${startDate}T00:00:00+05:30`) || new Date(startDate);
      const e = parseIST(`${endDate}T23:59:59+05:30`) || new Date(endDate);
      if (s && e && !isNaN(s.getTime()) && !isNaN(e.getTime())) {
        const diff = Math.ceil(Math.abs(e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
        return diff <= 0 ? 0 : diff;
      }
    }
    if (timeRange === "7d") return 7;
    if (timeRange === "15d") return 15;
    if (timeRange === "30d") return 30;
    return rangeInfo?.days || 0;
  }, [startDate, endDate, timeRange, rangeInfo]);

  const isSingleDay = useMemo(() => {
    if (startDate && endDate) return startDate === endDate;
    return timeRange === "today" || timeRange === "1d" || effectiveDays <= 1;
  }, [startDate, endDate, timeRange, effectiveDays]);

  useEffect(() => {
    const fetchEnergyData = async () => {
      try {
        const res = await kpiService.getEnergyConsumption({
          siteId: selectedSiteId,
          days: effectiveDays,
          startDate,
          endDate,
        });
        if (Array.isArray(res) && res.length > 0) {
          setApiData(res);
        } else {
          setApiData(null);
        }
      } catch (err) {
        setApiData(null);
      }
    };

    fetchEnergyData();
  }, [effectiveDays, startDate, endDate, selectedSiteId]);

  const energyChartData = useMemo(() => {
    // 1. If backend API returned energy consumption points, format them directly
    if (apiData && apiData.length > 0) {
      if (isSingleDay) {
        const hourlyBuckets = Array.from({ length: 25 }, (_, hourIndex) => ({
          date: `${hourIndex}h`,
          energy: 0,
        }));

        apiData.forEach((point) => {
          const rawDate = point.timestamp || point.date;
          const parsedDate = parseIST(rawDate) || (rawDate ? new Date(rawDate) : null);
          if (parsedDate && !isNaN(parsedDate.getTime())) {
            let val = Number(point.energyValue ?? point.energy ?? 0);
            if (val > 500) val = val / 1000;
            const hour = parsedDate.getHours();
            if (hour >= 0 && hour <= 24 && hourlyBuckets[hour]) {
              hourlyBuckets[hour].energy += val;
            }
          }
        });

        return hourlyBuckets.map((b) => ({
          date: b.date,
          energy: Math.round(b.energy * 100) / 100,
        }));
      }

      return apiData.map((point) => {
        const rawDate = point.timestamp || point.date;
        const parsedDate = parseIST(rawDate) || (rawDate ? new Date(rawDate) : null);
        let val = Number(point.energyValue ?? point.energy ?? 0);
        if (val > 500) val = val / 1000;
        const label = parsedDate
          ? new Intl.DateTimeFormat("en-IN", { month: "short", day: "numeric" }).format(parsedDate)
          : String(rawDate || "");
        return {
          date: label,
          energy: Math.round(val * 100) / 100,
        };
      });
    }

    // 2. Fallback to client-side grouping from targetTransactions
    if (isSingleDay) {
      return groupTransactionsByHour(
        targetTransactions,
        24,
        1
      );
    }
    return groupTransactionsByDate(targetTransactions, effectiveDays || 7);
  }, [apiData, targetTransactions, isSingleDay, effectiveDays]);

  const cardStyle = {
    borderRadius: 2,
    boxShadow: "0 1px 6px rgba(15,23,42,0.06)",
    border: "1px solid #e2e8f0",
    display: "flex",
    flexDirection: "column",
    minHeight: 300,
    height: { xs: 240, md: 230 },
  };

  return (
    <Card sx={cardStyle}>
      <CardContent
        sx={{
          p: 2,
          pb: 1.4,
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}
      >
        {/* Header */}
        <Box display="flex" alignItems="center" gap={0.8} mb={0.8}>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 2,
              background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TrendingUp sx={{ color: "#2563eb", fontSize: 20 }} />
          </Box>
          <Box>
            <Typography
              sx={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              Energy consumption
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "#64748b", fontSize: "0.7rem" }}
            >
              {rangeInfo.label}
            </Typography>
          </Box>
        </Box>

        {/* Recharts Area Chart */}
        <Box sx={{ flex: 1, minHeight: 120 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={energyChartData}
              margin={{ top: 5, right: 18, left: 0, bottom: 10 }}
            >
              <defs>
                <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0.01} />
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
                tick={{
                  fill: "#64748b",
                  fontSize: 9,
                  fontWeight: 500,
                }}
                dy={6}
                interval={timeRange === "today" ? 1 : 0}
                angle={energyChartData.length >= 30 ? -45 : 0}
                textAnchor={energyChartData.length >= 30 ? "end" : "middle"}
                height={energyChartData.length >= 30 ? 32 : 24}
                padding={{ left: 5, right: 5 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748b",
                  fontSize: 9,
                  fontWeight: 400,
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="energy"
                stroke="#2563eb"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorEnergy)"
                animationDuration={700}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Box>
      </CardContent>
    </Card>
  );
}
