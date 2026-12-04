import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Select,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

import siteOverviewService from "../../../services/sites/siteOverviewService";
import {
  getDiffDays,
  getXAxisInterval,
  formatChartDate,
  mapChartData,
} from "../../../utils/chartUtils";

const EnergyForecastCard = ({ siteId = 1, filterParams = {} }) => {
  const [dataType, setDataType] = useState("trend");

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  /*
   * Determine whether header date filter is active.
   *
   * No header filter:
   *   -> Today
   *   -> days=0
   *   -> hourly data
   *
   * Header filter:
   *   -> startDate + endDate
   *   -> send those dates to backend
   */
  const isTodayFilter = useMemo(() => {
    if (!filterParams?.startDate || !filterParams?.endDate) {
      return false;
    }

    const today = new Date().toISOString().split("T")[0];

    return filterParams.startDate === today && filterParams.endDate === today;
  }, [filterParams?.startDate, filterParams?.endDate]);

  const hasDateFilter =
    Boolean(filterParams?.startDate) &&
    Boolean(filterParams?.endDate) &&
    !isTodayFilter;

  const diffDays = useMemo(() => {
    if (hasDateFilter) {
      return getDiffDays(filterParams.startDate, filterParams.endDate);
    }

    return 0;
  }, [hasDateFilter, filterParams?.startDate, filterParams?.endDate]);

  /*
   * Fetch energy data.
   */
  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);

      try {
        let result;

        if (dataType === "trend") {
          if (hasDateFilter) {
            // Custom date/range:
            // ?startDate=2026-08-01&endDate=2026-08-12
            result = await siteOverviewService.getEnergyConsumption({
              startDate: filterParams.startDate,
              endDate: filterParams.endDate,
            });
          } else {
            // Today / no filter:
            // ?days=0
            result = await siteOverviewService.getEnergyConsumption(0);
          }
        } else {
          if (hasDateFilter) {
            // Custom date/range forecast
            result = await siteOverviewService.getGlobalEnergyForecast({
              startDate: filterParams.startDate,
              endDate: filterParams.endDate,
            });
          } else {
            // Today / no filter forecast
            result = await siteOverviewService.getGlobalEnergyForecast(0);
          }
        }

        if (!cancelled) {
          setData(Array.isArray(result) ? result : []);
        }
      } catch (error) {
        console.error("Failed to fetch energy data:", error);

        if (!cancelled) {
          setData([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [dataType, hasDateFilter, filterParams?.startDate, filterParams?.endDate]);

  /*
   * Map API data.
   *
   * Using existing chartUtils.
   */
  const chartData = useMemo(() => {
    // ONLY for Today
    if (diffDays === 0) {
      // Create fixed 0-24 hour slots
      const hourlyData = Array.from({ length: 25 }, (_, hour) => ({
        time: hour,
        value: 0,
      }));

      data.forEach((item) => {
        const date = new Date(item.timestamp);

        // Convert API UTC timestamp to local hour
        const hour = date.getHours();

        if (hour >= 0 && hour <= 24) {
          hourlyData[hour].value += Number(item.energyValue) || 0;
        }
      });

      return hourlyData;
    }

    // DO NOT CHANGE other filters
    return mapChartData(data, "energyValue", "date");
  }, [data, diffDays]);

  /*
   * Peak value.
   */
  const peakEntry = useMemo(() => {
    if (chartData.length === 0) return null;

    return chartData.reduce(
      (max, item) => (item.value > max.value ? item : max),
      chartData[0],
    );
  }, [chartData]);

  /*
   * Total consumption.
   */
  const totalConsumption = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.value, 0);
  }, [chartData]);

  const formatEnergy = (kwh) => {
    if (kwh >= 1000) {
      return `${(kwh / 1000).toFixed(1)} MWh`;
    }

    return `${kwh.toFixed(1)} kWh`;
  };

  /*
   * Chart X-axis formatter.
   *
   * IMPORTANT:
   * We use existing chartUtils.
   *
   * Today:
   *   0 hrs
   *   2 hrs
   *   4 hrs
   *   ...
   *
   * Custom:
   *   5 Aug
   *   6 Aug
   *   ...
   */
  const xAxisFormatter = (value) => {
    return formatChartDate(value, diffDays);
  };

  /*
   * Existing chartUtils interval.
   */
  const xAxisInterval = getXAxisInterval(diffDays);

  const isForecast = dataType === "forecast";

  const peakDayLabel = isForecast ? "Peak Forecasted Day" : "Peak Day";

  const totalLabel = isForecast
    ? "Total Forecasted Consumption"
    : "Total Consumption";

  const baseColor = isForecast ? "#10b981" : "#38bdf8";

  const peakColor = isForecast ? "#047857" : "#64748b";

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2 },
        borderRadius: 3,
        width: "100%",
        backgroundColor: "#fff",
        border: "1px solid #e2e8f0",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        height: {
          xs: 320,
          sm: 400,
          md: 500,
          lg: 360,
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2.5,
          flexWrap: "wrap",
          gap: 1.5,
          minHeight: 52,
          py: 0.5,
        }}
      >
        <Typography variant="body1" sx={{ fontWeight: 700 }}>
          {isForecast ? "Energy Forecast" : "Energy Trend"}
        </Typography>

        {/* ONLY Trend / Forecast selector */}
        <Select
          inputProps={{
            "aria-label": "Select energy data type",
          }}
          value={dataType}
          onChange={(e) => setDataType(e.target.value)}
          size="small"
          sx={{
            fontSize: "0.8rem",
            backgroundColor: "#f8fafc",
            borderRadius: 2,
            fontWeight: 600,
            color: "#475569",
            "& .MuiSelect-select": {
              py: 0.5,
              px: 1.5,
            },
          }}
        >
          <MenuItem value="trend">Historical Trend</MenuItem>

          <MenuItem value="forecast">Energy Forecast</MenuItem>
        </Select>
      </Box>

      {/* Chart */}
      <Box
        sx={{
          height: {
            xs: 110,
            sm: 130,
            md: 150,
            lg: 200,
          },
          position: "relative",
        }}
      >
        {loading && (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "rgba(255,255,255,0.4)",
              zIndex: 10,
              pointerEvents: "none",
            }}
          >
            <CircularProgress size={28} />
          </Box>
        )}

        {chartData.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              No data available
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              width: "100%",
              height: "100%",
              opacity: loading ? 0.6 : 1,
              transition: "opacity 0.2s",
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{
                  top: 5,
                  right: 5,
                  left: -20,
                  bottom: 10,
                }}
              >
                <XAxis
                  dataKey="time"
                  type="category"
                  ticks={
                    diffDays === 0
                      ? Array.from({ length: 13 }, (_, i) => i * 2)
                      : undefined
                  }
                  tickFormatter={
                    diffDays === 0 ? (value) => `${value} hrs` : xAxisFormatter
                  }
                  tick={{
                    fontSize: 9,
                    fill: "#64748b",
                  }}
                  axisLine={false}
                  tickLine={false}
                  interval={diffDays === 0 ? 0 : xAxisInterval}
                  angle={diffDays === 0 ? 0 : -45}
                  textAnchor={diffDays === 0 ? "middle" : "end"}
                  height={40}
                />
                <YAxis
                  tick={{
                    fontSize: 10,
                    fill: "#64748b",
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  formatter={(value) => [
                    `${Number(value).toFixed(2)} kWh`,
                    isForecast ? "Forecasted Energy" : "Historical Energy",
                  ]}
                  labelFormatter={(label) => formatChartDate(label, diffDays)}
                />

                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        peakEntry && entry.time === peakEntry.time
                          ? peakColor
                          : baseColor
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        )}
      </Box>

      {/* Summary */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: 1,
          mt: 1,
          flexDirection: {
            xs: "column",
            sm: "row",
          },
          flexShrink: 0,
        }}
      >
        {[
          {
            label: peakDayLabel,
            value:
              peakEntry && peakEntry.value > 0
                ? `${formatChartDate(
                    peakEntry.time,
                    diffDays,
                  )} (${peakEntry.value.toFixed(1)} kWh)`
                : "—",
            color: "text.secondary",
          },
          {
            label: totalLabel,
            value: formatEnergy(totalConsumption),
            color: isForecast ? "success.main" : "primary.main",
          },
        ].map((item, index) => (
          <Box
            key={index}
            sx={{
              flex: 1,
              p: 1,
              borderRadius: 2.5,
              backgroundColor: "#f8fafc",
              border: "1px solid #e2e8f0",
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                borderColor: "#cbd5e1",
                backgroundColor: "#f1f5f9",
                transform: "translateY(-1px)",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
              },
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                fontSize: "0.8rem",
                color: "#475569",
              }}
            >
              {item.label}
            </Typography>

            <Typography
              variant="body2"
              sx={{
                color: item.color,
                fontWeight: 700,
                mt: 0.5,
              }}
            >
              {item.value}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default EnergyForecastCard;
