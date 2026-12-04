import React, { useMemo, useState } from "react";
import { Box, Card, CardContent, Typography } from "@mui/material";
import PieChartIcon from "@mui/icons-material/PieChart";
import {
  PieChart,
  Pie,
  Cell,
  Sector,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/**
 * Custom Tooltip for the Status Donut
 */
const StatusTooltip = ({ active, payload }) => {
  if (!active || !payload?.[0]) return null;
  const { name, value, fill } = payload[0].payload;

  return (
    <Box
      sx={{
        px: 1,
        py: 1,
        borderRadius: 2,
        backgroundColor: "#0f172a",
        boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            backgroundColor: fill,
          }}
        />
        <Typography
          sx={{
            fontSize: "0.75rem",
            fontWeight: 600,
            color: "#fff",
          }}
        >
          {name}: {value}
        </Typography>
      </Box>
    </Box>
  );
};

const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } =
    props;
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 2}
        outerRadius={outerRadius + 4}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{
          filter: `drop-shadow(0 0 6px ${fill}90)`,
          transition: "all 0.25s ease",
        }}
      />
    </g>
  );
};

export default function TransactionStatusDistributionCard({
  targetTransactions = [],
  rangeInfo = { label: "Today" },
  kpiData = null,
}) {
  const [activeIndex, setActiveIndex] = useState(-1);

  const statusCounts = useMemo(() => {
    if (kpiData) {
      const completed =
        kpiData.completedTransactions ??
        kpiData.completed ??
        kpiData.completedCount;
      const active =
        kpiData.activeTransactions ?? kpiData.active ?? kpiData.activeCount;
      if (completed !== undefined || active !== undefined) {
        return { completed: completed || 0, active: active || 0 };
      }
    }

    let completedCount = 0;
    let activeCount = 0;
    for (const transaction of targetTransactions) {
      const statusStr = String(
        transaction.status ||
          transaction.state ||
          transaction.transactionStatus ||
          ""
      ).toUpperCase();
      const hasEndTime = !!(
        transaction.endTime ||
        transaction.stopTime ||
        transaction.stopTimestamp
      );

      const isCompleted =
        statusStr.includes("COMPLETED") ||
        statusStr.includes("STOPPED") ||
        statusStr.includes("BILLED") ||
        hasEndTime;
      const isActive =
        !isCompleted &&
        (statusStr.includes("ACTIVE") ||
          statusStr.includes("CHARGING") ||
          statusStr.includes("PROGRESS") ||
          statusStr.includes("CREATED") ||
          statusStr.includes("START"));

      if (isActive) {
        activeCount++;
      } else {
        completedCount++;
      }
    }
    return { completed: completedCount, active: activeCount };
  }, [targetTransactions, kpiData]);

  const statusData = useMemo(
    () => [
      { name: "Completed", value: statusCounts.completed, color: "#22c55e" },
      { name: "Active", value: statusCounts.active, color: "#3b82f6" },
    ],
    [statusCounts]
  );

  const pieData = useMemo(
    () => statusData.filter((d) => d.value > 0),
    [statusData]
  );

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
              background: "linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <PieChartIcon sx={{ color: "#16a34a", fontSize: 20 }} />
          </Box>
          <Box>
            <Typography
              sx={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              Status distribution
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "#64748b", fontSize: "0.7rem" }}
            >
              {rangeInfo.label}
            </Typography>
          </Box>
        </Box>

        {/* Donut Chart */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            position: "relative",
          }}
        >
          <Box sx={{ position: "relative", width: 120, height: 120, flex: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart style={{ outline: "none" }}>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={58}
                  paddingAngle={3}
                  dataKey="value"
                  cornerRadius={5}
                  stroke="none"
                  activeIndex={activeIndex}
                  activeShape={renderActiveShape}
                  onMouseEnter={(_, i) => setActiveIndex(i)}
                  onMouseLeave={() => setActiveIndex(-1)}
                  style={{ cursor: "pointer", outline: "none" }}
                  animationBegin={150}
                  animationDuration={700}
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      style={{ outline: "none" }}
                    />
                  ))}
                </Pie>
                <Tooltip content={<StatusTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Total */}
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
                  fontSize: "1.3rem",
                  fontWeight: 800,
                  color: "#0f172a",
                  lineHeight: 1,
                  letterSpacing: "-0.02em",
                }}
              >
                {statusCounts.completed + statusCounts.active}
              </Typography>
              <Typography
                sx={{
                  fontSize: "0.6rem",
                  color: "#64748b",
                  fontWeight: 500,
                  mt: 0.2,
                }}
              >
                Total
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Legend */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 0.6,
            mt: 0.4,
          }}
        >
          {statusData.map((item) => (
            <Box
              key={item.name}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "3px",
                  backgroundColor: item.color,
                  flexShrink: 0,
                }}
              />
              <Typography
                sx={{
                  fontSize: "0.75rem",
                  color: "#64748b",
                  fontWeight: 500,
                  flex: 1,
                }}
              >
                {item.name}
              </Typography>
              <Typography
                sx={{
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "#0f172a",
                }}
              >
                {item.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
}
