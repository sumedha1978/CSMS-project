import React, { useState, useEffect } from "react";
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
import TrendingUp from "@mui/icons-material/TrendingUp";
import { kpiService } from "../../../services";
import { handleApiError } from "../../../utils/errorHandler";
import { formatToLocal, parseIST } from "../../../utils/dateUtils";
import DateRangeFilter from "../../common/DateRangeFilter";
import {
  getDiffDays,
  getXAxisInterval,
  formatChartDate,
} from "../../../utils/chartUtils";

const EnergyConsumptionAreaChart = ({
  siteId,
  startDate,
  endDate,
  range = 7,
}) => {
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  const differenceInDays = getDiffDays(startDate, endDate, range);

  const xAxisInterval = getXAxisInterval(differenceInDays);

  // const differenceInDays =
  //   startDate && endDate
  //     ? Math.ceil(
  //         (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24),
  //       ) + 1
  //     : 1;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchKpiData = async () => {
      setLoading(true);
      try {
        const effectiveRange = range !== undefined ? range : 0;
        const kpiData = await kpiService.getEnergyConsumption({
          siteId,
          days: differenceInDays <= 1 ? 0 : (differenceInDays || effectiveRange),
          startDate,
          endDate,
        });

        if (!Array.isArray(kpiData)) {
          console.error("KPI Data is not an array:", kpiData);
          setData([]);
          return;
        }

        let formattedData = [];

        if (differenceInDays <= 1) {
          // Pre-populate 25 buckets for 0h to 24h
          const hourlyBuckets = Array.from({ length: 25 }, (_, hourIndex) => ({
            displayDate: `${hourIndex}h`,
            energyValue: 0,
            tooltipLabel: `${hourIndex}h`,
          }));

          const parsedPoints = kpiData
            .map((consumptionPoint) => {
              const rawDate =
                consumptionPoint.timestamp ||
                consumptionPoint.date ||
                consumptionPoint.rawDate;
              const parsedDate =
                parseIST(rawDate) || (rawDate ? new Date(rawDate) : null);

              let energyValue = 0;
              if (consumptionPoint.energyValue !== undefined) {
                energyValue = parseFloat(consumptionPoint.energyValue) || 0;
              } else if (consumptionPoint.energy !== undefined) {
                energyValue = parseFloat(consumptionPoint.energy) || 0;
              }

              const tooltipLabel = rawDate
                ? formatToLocal(rawDate, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "";

              return {
                ...consumptionPoint,
                energyValue,
                parsedDate,
                rawDate,
                displayDate: rawDate,
                tooltipLabel,
              };
            })
            .filter((p) => p.parsedDate && !isNaN(p.parsedDate.getTime()));

          if (parsedPoints.length > 0) {
            // Find the local date that has the most data points to use as the display day
            const dateCounts = {};
            parsedPoints.forEach((p) => {
              const dateKey = `${p.parsedDate.getFullYear()}-${p.parsedDate.getMonth()}-${p.parsedDate.getDate()}`;
              dateCounts[dateKey] = (dateCounts[dateKey] || 0) + 1;
            });

            const targetDateKey = Object.keys(dateCounts).reduce((a, b) =>
              dateCounts[a] > dateCounts[b] ? a : b,
            );

            // Pre-format all tooltips for the target day so empty buckets have proper labels
            const [year, month, day] = targetDateKey.split("-").map(Number);
            const tooltipOptions = {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            };

            for (let i = 0; i <= 24; i++) {
              const bucketDate = new Date(year, month, day, i, 0, 0);
              hourlyBuckets[i].tooltipLabel = new Intl.DateTimeFormat(
                undefined,
                tooltipOptions,
              ).format(bucketDate);
            }

            parsedPoints.forEach((point) => {
              const { parsedDate, energyValue } = point;
              const currentDateKey = `${parsedDate.getFullYear()}-${parsedDate.getMonth()}-${parsedDate.getDate()}`;

              // Only include points from the target local day to prevent mixing days
              if (currentDateKey !== targetDateKey) return;

              // Calculate decimal local hour (e.g. 5:30 -> 5.5) and round to nearest integer per user requirement
              const decimalHour =
                parsedDate.getHours() + parsedDate.getMinutes() / 60;
              const roundedHour = Math.round(decimalHour);

              if (roundedHour >= 0 && roundedHour <= 24) {
                // Accumulate energy values for the same bucket
                hourlyBuckets[roundedHour].energyValue += energyValue;
              }
            });
          }

          formattedData = hourlyBuckets;
        } else {
          // Daily ranges
          formattedData = kpiData
            .map((consumptionPoint) => {
              const rawDate =
                consumptionPoint.timestamp || consumptionPoint.date;
              const parsedDate =
                parseIST(rawDate) || (rawDate ? new Date(rawDate) : null);

              let energyValue = 0;
              if (consumptionPoint.energyValue !== undefined) {
                energyValue = parseFloat(consumptionPoint.energyValue) || 0;
              } else if (consumptionPoint.energy !== undefined) {
                energyValue = parseFloat(consumptionPoint.energy) || 0;
              }

              return {
                ...consumptionPoint,
                energyValue,
                parsedDate,
                rawDate,
              };
            })
            .filter(
              (consumptionPoint) =>
                consumptionPoint.parsedDate &&
                !isNaN(consumptionPoint.parsedDate.getTime()),
            )
            .sort(
              (firstPoint, secondPoint) =>
                firstPoint.parsedDate.getTime() -
                secondPoint.parsedDate.getTime(),
            )
            .map((consumptionPoint) => {
              const displayDate = formatToLocal(consumptionPoint.rawDate, {
                day: "numeric",
                month: "short",
              });
              const tooltipLabel = formatToLocal(consumptionPoint.rawDate, {
                year: "numeric",
                month: "long",
                day: "numeric",
              });

              return {
                ...consumptionPoint,
                displayDate,
                tooltipLabel,
              };
            });
        }
        setData(formattedData);
      } catch (error) {
        handleApiError(error, "Failed to fetch energy consumption data");
      } finally {
        setLoading(false);
      }
    };

    fetchKpiData();
  }, [siteId, startDate, endDate]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const dataItem = payload[0].payload;
      const tooltipTitle = dataItem?.tooltipLabel || label;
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
            {tooltipTitle}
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

  return (
    <Card
      sx={{
        borderRadius: 2,
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
        border: "1px solid #e2e8f0",
        height: "100%",
        overflow: "hidden",
      }}
    >
      <CardContent sx={{ p: 1.2 }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={1}
          flexWrap="wrap"
          gap={0.5}
        >
          <Box display="flex" alignItems="center" gap={1.5}>
            <Box
              sx={{
                width: 32,
                height: 28,
                borderRadius: 1.5,
                background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <TrendingUp sx={{ color: "#2563eb", fontSize: 18 }} />
            </Box>
            <Box>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, fontSize: "0.82rem" }}
              >
                Energy Consumption
              </Typography>
              <Typography
                variant="caption"
                color="#64748b"
                sx={{ fontSize: "0.68rem" }}
              >
                Trends over time
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            height: 280,
            width: "100%",
            position: "relative",
            pb: 0,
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

          {mounted && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={
                  data.length > 0
                    ? data
                    : [{ displayDate: "0h", energyValue: 0 }]
                }
                margin={{
                  top: 10,
                  right: 20,
                  left: 0,
                  bottom: 45,
                }}
              >
                {/* Gradient */}
                <defs>
                  <linearGradient
                    id="energyGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                {/* Grid */}
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  horizontal={true}
                  stroke="#E2E8F0"
                />

                {/* X Axis */}
                <XAxis
                  dataKey="displayDate"
                  axisLine={false}
                  tickLine={false}
                  interval={xAxisInterval}
                  height={65}
                  tickMargin={18}
                  padding={{ left: 10, right: 10 }}
                  angle={-45}
                  textAnchor="end"
                  tick={{
                    fill: "#64748B",
                    fontSize: 11,
                    fontWeight: 500,
                  }}
                />

                {/* Y Axis */}
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={70}
                  tickMargin={12}
                  domain={[
                    0,
                    (dataMax) => (dataMax > 0 ? Math.ceil(dataMax) : 10),
                  ]}
                  tickCount={5}
                  tickFormatter={(value) => `${Math.round(value)} kWh`}
                  tick={{
                    fill: "#64748B",
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                />

                {/* Tooltip */}
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{
                    stroke: "#cbd5e1",
                    strokeWidth: 1,
                    strokeDasharray: "3 3",
                  }}
                />

                {/* Area */}
                <Area
                  type="monotone"
                  dataKey="energyValue"
                  stroke="#315CEA"
                  strokeWidth={3.5}
                  fill="url(#energyGradient)"
                  fillOpacity={1}
                  baseValue={0}
                  dot={false}
                  activeDot={{
                    r: 5,
                    strokeWidth: 2,
                    fill: "#315CEA",
                    stroke: "#fff",
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default EnergyConsumptionAreaChart;
