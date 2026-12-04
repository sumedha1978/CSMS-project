import { memo, useMemo, useState, useEffect, useCallback } from "react";
import { Box, Typography, Select, MenuItem, FormControl } from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Sector,
} from "recharts";
import siteService from "../../../services/sites/siteService";

/** @param {object} props
 * @param {object} props.utilization - live { charging, available, offline, faulted, percentage }
 * @param {number} props.total       - total live charger count
 * @param {string} props.siteId      - optional siteId for filtering
 * @param {function} props.onSliceClick - callback when a slice is clicked
 */
export default memo(function ChargerUtilization({
  utilization: liveUtilization,
  total,
  siteId,
  startDate,
  endDate,
  onSliceClick,
}) {
  const [mounted, setMounted] = useState(false);
  const [historicalData, setHistoricalData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchHistorical = useCallback(async () => {
    setIsLoading(true);

    try {
      const data = await siteService.getHistoricalUtilization({
        siteId,
        days: !startDate || !endDate ? 0 : undefined,
        startDate,
        endDate,
      });

      //   if (data) {
      //     const totalVal =
      //       (data.available || 0) +
      //       (data.occupied || 0) +
      //       (data.offline || 0) +
      //       (data.faulted || 0);

      //     setHistoricalData({
      //       available: data.available || 0,
      //       charging: data.occupied || 0,
      //       offline: data.offline || 0,
      //       faulted: data.faulted || 0,
      //       percentage:
      //         totalVal > 0
      //           ? Math.round(((data.available + data.occupied) / totalVal) * 100)
      //           : 0,
      //     });
      //   }
      if (data) {
        setHistoricalData({
          available: Number(data.available ?? 0),
          charging: Number(data.occupied ?? 0),
          offline: Number(data.offline ?? 0),
          faulted: Number(data.faulted ?? 0),

          // backend already returns %
          percentage: Number(
            (Number(data.available ?? 0) + Number(data.occupied ?? 0)).toFixed(
              1,
            ),
          ),
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, [siteId, startDate, endDate]);

  useEffect(() => {
    fetchHistorical();
  }, [fetchHistorical]);

  // Current utilization to display
  const today = new Date().toISOString().split("T")[0];

  const isToday = startDate === today && endDate === today;

  const isHistorical = !!startDate && !!endDate && !isToday;

  const utilization = isHistorical ? historicalData : liveUtilization;

  const allStatuses = useMemo(() => {
    // const calculateValue = (val) => {
    //   if (!val) return 0;
    //   if (isHistorical) {
    //     const totalVal =
    //       (utilization?.charging || 0) +
    //       (utilization?.available || 0) +
    //       (utilization?.offline || 0) +
    //       (utilization?.faulted || 0);
    //     return totalVal > 0 ? Number(((val / totalVal) * 100).toFixed(1)) : 0;
    //   }
    //   return total > 0 ? Number(((val / total) * 100).toFixed(1)) : 0;
    // };
    const calculateValue = (val) => {
      if (!val) return 0;

      if (isHistorical) {
        return Number(val);
      }

      return total > 0 ? Number(((val / total) * 100).toFixed(1)) : 0;
    };

    const chargingVal = utilization?.charging ?? utilization?.occupied ?? 0;
    const availableVal = utilization?.available ?? 0;
    const offlineVal = utilization?.offline ?? 0;
    const faultedVal = utilization?.faulted ?? 0;

    return [
      {
        name: "Charging",
        value: calculateValue(chargingVal),
        color: "#3b82f6",
        key: "active",
        raw: chargingVal,
      },
      {
        name: "Available",
        value: calculateValue(availableVal),
        color: "#22c55e",
        key: "available",
        raw: availableVal,
      },
      {
        name: "Offline",
        value: calculateValue(offlineVal),
        color: "#ef4444",
        key: "offline",
        raw: offlineVal,
      },
      {
        name: "Faulted",
        value: calculateValue(faultedVal),
        color: "#f59e0b",
        key: "faulted",
        raw: faultedVal,
      },
    ];
  }, [utilization, total, isHistorical]);

  // Only non-zero values for the actual pie slices
  const pieData = useMemo(
    () => allStatuses.filter((item) => item.value > 0),
    [allStatuses],
  );

  const handlePieClick = (data) => {
    if (!isHistorical && onSliceClick && data && data.key) {
      onSliceClick(data.key);
    }
  };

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
    <Box
      sx={{
        p: { xs: 1.5, sm: 2, md: 2.5 },
        borderRadius: 3,
        backgroundColor: "#fff",
        border: "1px solid #e2e8f0",
        animation: "fadeInUp 0.4s ease 0.5s both",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        position: "relative",
        "@keyframes pulse": {
          "0%": { opacity: 1, transform: "scale(1)" },
          "50%": { opacity: 0.5, transform: "scale(1.2)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
      }}
    >
      {isLoading && (
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(255,255,255,0.7)",
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 3,
          }}
        >
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: "#64748b" }}
          >
            Updating...
          </Typography>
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
        <Typography
          variant="body1"
          sx={{ fontWeight: 700, fontSize: { xs: "0.85rem", md: "0.95rem" } }}
        >
          Charger Utilization
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.8,
              backgroundColor: isHistorical ? "#f8fafc" : "#f0fdf4",
              px: 1,
              py: 0.4,
              borderRadius: 1.5,
              border: isHistorical ? "1px solid #e2e8f0" : "none",
            }}
          >
            {!isHistorical && (
              <Box
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  backgroundColor: "#22c55e",
                  animation: "pulse 2s infinite ease-in-out",
                }}
              />
            )}
            <Typography
              sx={{
                fontSize: "0.6rem",
                fontWeight: 700,
                color: isHistorical ? "#64748b" : "#166534",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {isHistorical ? "Historical" : "Live"}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: { xs: "column", sm: "row", lg: "column", xl: "row" }, // Column for narrow lg layout, row for wider xl or sm/md full-width
          gap: { xs: 1, sm: 2, md: 3, lg: 1, xl: 4 },
          py: 0.5,
        }}
      >
        {/* Pie Chart Section */}
        <Box
          sx={{
            position: "relative",
            width: { xs: 140, sm: 160, md: 170, lg: 150, xl: 180 },
            height: { xs: 140, sm: 160, md: 170, lg: 150, xl: 180 },
            flexShrink: 0,
          }}
        >
          {mounted && (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart
                style={{
                  outline: "none !important",
                  stroke: "none !important",
                }}
              >
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius="65%"
                  outerRadius="90%"
                  paddingAngle={pieData.length > 1 ? 5 : 0}
                  dataKey="value"
                  onClick={handlePieClick}
                  style={{
                    cursor: isHistorical ? "default" : "pointer",
                    outline: "none !important",
                    stroke: "none !important",
                  }}
                  activeShape={isHistorical ? undefined : renderActiveShape}
                  isAnimationActive={false}
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      style={{
                        outline: "none !important",
                        stroke: "none !important",
                      }}
                      key={`cell-${index}`}
                      fill={entry.color}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name, props) => {
                    const percentage = `${value}%`;
                    if (!isHistorical && props.payload?.raw !== undefined) {
                      return [
                        percentage,
                        `${name} (${props.payload.raw} units)`,
                      ];
                    }
                    if (isHistorical) {
                      return [`${value}%`, name];
                    }
                  }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}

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
                fontSize: {
                  xs: "1.1rem",
                  md: "1.3rem",
                  lg: "1.2rem",
                  xl: "1.5rem",
                },
                fontWeight: 800,
                color: "#0f172a",
                lineHeight: 1,
              }}
            >
              {Number(utilization?.percentage ?? 0).toFixed(1)}%
            </Typography>
            <Typography sx={{ fontSize: "0.6rem", color: "#94a3b8", mt: 0.2 }}>
              {isHistorical ? "Avg Util." : "Utilized"}
            </Typography>
          </Box>
        </Box>

        {/* Legend Section */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "row", sm: "column", lg: "row", xl: "column" }, // Horizontal legend for column mode to save height
            flexWrap: "wrap",
            gap: { xs: 1, sm: 1, md: 1, lg: 1, xl: 1.2 },
            minWidth: { xs: "100%", sm: 110, md: 120, lg: "100%", xl: 140 },
            justifyContent: "center",
            mt: { lg: 1, xl: 0 },
          }}
        >
          {allStatuses.map((item) => (
            <Box
              key={item.name}
              onClick={() => !isHistorical && onSliceClick?.(item.key)}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.8,
                cursor: isHistorical ? "default" : "pointer",
                p: { xs: 0.4, md: 0.6 },
                borderRadius: 2,
                transition: "all 0.2s ease",
                "&:hover": {
                  backgroundColor: isHistorical ? "transparent" : "#f1f5f9",
                  transform: isHistorical ? "none" : "translateX(2px)",
                },
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "2px",
                  backgroundColor: item.color,
                  flexShrink: 0,
                }}
              />
              <Typography
                sx={{
                  fontSize: {
                    xs: "0.6rem",
                    md: "0.65rem",
                    lg: "0.65rem",
                    xl: "0.75rem",
                  },
                  color: "#64748b",
                  fontWeight: 500,
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                }}
              >
                {item.name}
              </Typography>
              <Typography
                sx={{
                  fontSize: {
                    xs: "0.7rem",
                    md: "0.75rem",
                    lg: "0.75rem",
                    xl: "0.875rem",
                  },
                  fontWeight: 700,
                  color: "#0f172a",
                }}
              >
                {item.value}%
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
});
