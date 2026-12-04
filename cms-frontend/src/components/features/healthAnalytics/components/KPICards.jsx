import React from "react";
import { Box, Card, CardContent, Typography } from "@mui/material";

import {
  Speed as SpeedIcon,
  PieChart as PieChartIcon,
  CurrencyRupee as RevenueIcon,
  Bolt as BoltIcon,
} from "@mui/icons-material";

import { ResponsiveContainer, AreaChart, Area } from "recharts";

/* ---------------------------------------------
   Sparkline
--------------------------------------------- */

const KPISparkline = ({ data, color }) => {
  const chartData = Array.isArray(data) && data.length === 1 ? [data[0], data[0]] : (data || []);
  return (
    <Box
      sx={{
        width: "100%",
        height: {
          xs: 24,
          sm: 28,
          md: 30,
          lg: 30,
        },
        minWidth: 0,
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData.map((v, i) => ({
            name: i,
            value: v,
          }))}
        >
          <defs>
            <linearGradient id={`gradient-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>

          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={`url(#gradient-${color})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </Box>
  );
};

/* ---------------------------------------------
   Reusable KPI Card
--------------------------------------------- */

const getRangeInfo = (range, startDate, endDate) => {
  if (startDate && endDate) {
    if (startDate === endDate) {
      return { text: "Previous Day" };
    }
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (!isNaN(s.getTime()) && !isNaN(e.getTime())) {
      const diff = Math.ceil(Math.abs(e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
      return diff <= 1 ? { text: "Previous Day" } : { text: `Last ${diff} Days` };
    }
  }
  if (typeof range === "object" && range !== null) {
    if (range.startDate && range.endDate) {
      return getRangeInfo(null, range.startDate, range.endDate);
    }
    if (range.days !== undefined) {
      return range.days === 0 || range.days === 1
        ? { text: "Previous Day" }
        : { text: `Last ${range.days} Days` };
    }
  }
  const str = String(range || "").trim().toUpperCase();
  if (str === "1D" || str === "1" || str === "0" || str === "TODAY") {
    return { text: "Previous Day" };
  }
  if (str === "7D" || str === "7") return { text: "Last 7 Days" };
  if (str === "15D" || str === "15") return { text: "Last 15 Days" };
  if (str === "30D" || str === "30") return { text: "Last 30 Days" };

  if (range && !isNaN(Number(range))) {
    return { text: `Last ${range} Days` };
  }

  return { text: "Last 30 Days" };
};

const ModernKPICard = ({
  title,
  value,
  change,
  icon,
  iconColor,
  iconBg,
  sparkline,
  suffix = "",
  range,
  startDate,
  endDate,
}) => {
  const rangeInfo = getRangeInfo(range, startDate, endDate);
  const vsText = `vs ${rangeInfo.text}`;

  return (
    <Card
      sx={{
        width: "100%",
        minHeight: {
          xs: 120,
          sm: 125,
          md: 130,
          lg: 100,
        },
        height: "100%",
        borderRadius: "12px",
        borderTop: `3px solid ${iconColor}`,
        border: "1px solid #E5E7EB",
        borderTopWidth: "3px",
        background: "#fff",
        boxShadow: "0px 2px 8px rgba(15,23,42,0.06)",
        transition: "all .25s ease",

        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0px 8px 18px rgba(15,23,42,.10)",
        },
      }}
    >
      <CardContent
        sx={{
          p: {
            xs: 1.2,
            sm: 1.5,
            md: 2,
          },
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",

          "&:last-child": {
            pb: 1.5,
          },
        }}
      >
        {/* Header */}

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
        >
          {/* Left Side */}

          <Box flex={1}>
            <Typography
              noWrap
              sx={{
                fontSize: {
                  xs: 11,
                  sm: 12,
                  md: 13,
                },
                fontWeight: 700,
                color: "#64748B",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                lineHeight: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {title}
            </Typography>

            <Typography
              noWrap
              sx={{
                mt: 0.6,
                fontSize: {
                  xs: 18,
                  sm: 20,
                  md: 22,
                },
                fontWeight: 700,
                color: iconColor,
                lineHeight: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {value}
              {suffix}
            </Typography>

            <Typography
              noWrap
              sx={{
                mt: 0.5,
                fontSize: {
                  xs: 10,
                  sm: 10,
                  md: 10,
                },
                fontWeight: 600,
                color:
                  change.value === "0.0%"
                    ? "#64748B"
                    : change.isPositive
                      ? "#16A34A"
                      : "#DC2626",
                lineHeight: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {change.value === "0.0%" ? "" : change.isPositive ? "↑" : "↓"}{" "}
              {change.value}
              <Box
                component="span"
                sx={{
                  color: "#64748B",
                  ml: 0.5,
                  fontWeight: 500,
                }}
              >
                {vsText}
              </Box>
            </Typography>
          </Box>

          {/* Right Side Icon */}

          <Box
            sx={{
              width: {
                xs: 38,
                sm: 42,
                md: 46,
              },
              height: {
                xs: 38,
                sm: 42,
                md: 46,
              },
              borderRadius: 2,
              background: iconBg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              ml: {
                xs: 1,
                sm: 2,
              },
              flexShrink: 0,
            }}
          >
            {React.cloneElement(icon, {
              sx: {
                fontSize: {
                  xs: 20,
                  sm: 22,
                  md: 24,
                },
                color: iconColor,
              },
            })}
          </Box>
        </Box>

        {/* Sparkline */}

        {sparkline?.length > 0 && (
          <Box
            sx={{
              mt: {
                xs: 0.5,
                sm: 1,
              },
            }}
          >
            <KPISparkline data={sparkline} color={iconColor} />
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

/* ---------------------------------------------
   Main Component
--------------------------------------------- */
const calculateChange = (changeProp, sparkline = []) => {
  if (changeProp !== undefined && changeProp !== null && !isNaN(Number(changeProp))) {
    const num = Number(changeProp);
    return {
      value: `${Math.abs(num).toFixed(1)}%`,
      isPositive: num >= 0,
    };
  }

  if (!sparkline || sparkline.length < 2) {
    return { value: "0.0%", isPositive: true };
  }

  let first = sparkline[0];
  let idx = 0;
  while (first === 0 && idx < sparkline.length - 1) {
    idx++;
    first = sparkline[idx];
  }

  const last = sparkline[sparkline.length - 1];

  if (!first || first === 0) {
    return { value: "0.0%", isPositive: true };
  }

  const percent = ((last - first) / first) * 100;

  return {
    value: `${Math.abs(percent).toFixed(1)}%`,
    isPositive: percent >= 0,
  };
};

const formatPercentage = (val) => {
  const num = Number(val);
  if (isNaN(num)) return "0%";
  return Number.isInteger(num) ? `${num}%` : `${parseFloat(num.toFixed(2))}%`;
};

export default function KPICards({ kpi = {}, range, startDate, endDate }) {
  const uptimeVal = kpi.uptime?.value ?? (typeof kpi.uptime === 'number' ? kpi.uptime : 0);
  const uptimeChange = kpi.uptime?.change ?? kpi.uptimeChange;
  const uptimeSparkline = kpi.uptime?.sparkline ?? kpi.uptimeSparkline ?? [];

  const utilVal = kpi.utilization?.value ?? (typeof kpi.utilization === 'number' ? kpi.utilization : 0);
  const utilChange = kpi.utilization?.change ?? kpi.utilizationChange;
  const utilSparkline = kpi.utilization?.sparkline ?? kpi.utilizationSparkline ?? [];

  const revVal = kpi.revenue?.value ?? kpi.totalRevenue ?? (typeof kpi.revenue === 'number' ? kpi.revenue : 0);
  const revChange = kpi.revenue?.change ?? kpi.revenueChange;
  const revSparkline = kpi.revenue?.sparkline ?? kpi.revenueSparkline ?? [];

  const engVal = kpi.energy?.value ?? kpi.energyDelivered ?? (typeof kpi.energy === 'number' ? kpi.energy : 0);
  const engChange = kpi.energy?.change ?? kpi.energyChange;
  const engSparkline = kpi.energy?.sparkline ?? kpi.energySparkline ?? [];

  const cards = [
    {
      title: "Avg Uptime",
      value: formatPercentage(uptimeVal),
      change: calculateChange(uptimeChange, uptimeSparkline),
      icon: <SpeedIcon />,
      iconColor: "#16A34A",
      iconBg: "#ECFDF5",
      sparkline: uptimeSparkline,
    },

    {
      title: "Utilization",
      value: formatPercentage(utilVal),
      change: calculateChange(utilChange, utilSparkline),
      icon: <PieChartIcon />,
      iconColor: "#6D28D9",
      iconBg: "#F3E8FF",
      sparkline: utilSparkline,
    },

    {
      title: "Revenue",
      value: `₹${Number(revVal).toLocaleString("en-IN")}`,
      change: calculateChange(revChange, revSparkline),
      icon: <RevenueIcon />,
      iconColor: "#059669",
      iconBg: "#ECFDF5",
      sparkline: revSparkline,
    },

    {
      title: "Energy Delivered",
      value: Number(engVal).toLocaleString("en-IN"),
      suffix: " kWh",
      change: calculateChange(engChange, engSparkline),
      icon: <BoltIcon />,
      iconColor: "#2563EB",
      iconBg: "#EFF6FF",
      sparkline: engSparkline,
    },
  ];

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2,1fr)",
          md: "repeat(2,1fr)",
          lg: "repeat(4,1fr)",
          xl: "repeat(4,1fr)",
        },
        gap: {
          xs: 1.5,
          sm: 2,
          md: 2,
          lg: 2.5,
        },
        mb: 3,
      }}
    >
      {cards.map((card) => (
        <ModernKPICard
          key={card.title}
          {...card}
          range={range}
          startDate={startDate}
          endDate={endDate}
        />
      ))}
    </Box>
  );
}
