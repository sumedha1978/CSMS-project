import React, { useMemo } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  CircularProgress,
} from "@mui/material";

// Data is pre-merged by parent (SiteAnalyticsDashboard) — no WS access needed
export default function EnergyConsumptionBySite({
  data = [],
  loading = false,
  startDate,
  endDate,
}) {

  // const getRangeLabel = (range) => {
  //   if (!range && range !== 0) return "Last 30 Days";
  //   if (typeof range === "object") {
  //     if (range.startDate && range.endDate) {
  //       return `${range.startDate} - ${range.endDate}`;
  //     }
  //     if (range.days !== undefined) {
  //       return getRangeLabel(range.days);
  //     }
  //   }
  //   const str = String(range).trim();
  //   if (str === "0" || str === "1" || str === "1D" || str.toLowerCase() === "today") {
  //     return "Today";
  //   }
  //   const num = parseInt(str, 10);
  //   if (isNaN(num)) return "Last 30 Days";
  //   return `Last ${num} Days`;
  // };
   const rangeLabel = useMemo(() => {
      if (!startDate || !endDate) return "";
  
      const format = (date) =>
        new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  
      if (startDate === endDate) {
        return "Today";
      }
  
      return `${format(startDate)} - ${format(endDate)}`;
    }, [startDate, endDate]);


  const processedData = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return [];

    const top5 = [...data]
      .sort((a, b) => (Number(b.energyConsumed) || 0) - (Number(a.energyConsumed) || 0))
      .slice(0, 5);

    const maxEnergy =
      top5.length > 0 && Number(top5[0].energyConsumed) > 0
        ? Number(top5[0].energyConsumed)
        : 1;

    return top5.map((item) => {
      const energyVal = Number(item.energyConsumed) || 0;
      return {
        site: item.siteName || "Unknown Site",
        energy: `${energyVal.toLocaleString("en-IN", { maximumFractionDigits: 0 })} kWh`,
        value: Math.round((energyVal / maxEnergy) * 100),
      };
    });
  }, [data]);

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
          alignItems="center"
          mb={2.5}
        >
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: "0.875rem",
            }}
          >
            Energy Consumption by Site (Top 5)
          </Typography>

          <Typography
            sx={{
              fontSize: "12px",
              color: "#64748B",
              fontWeight: 500,
              background: "#F8FAFC",
              px: 1,
              py: 0.3,
              borderRadius: 1,
            }}
          >
            {rangeLabel}
          </Typography>
        </Box>

        {processedData.map((row, index) => (
          <Box key={row.site + index} sx={{ mb: 2.5 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <Typography
                title={row.site}
                sx={{
                  width: {
                    xs: 90,
                    sm: 120,
                    lg: 140,
                  },
                  minWidth: 0,
                  fontSize: "11px",
                  color: "#64748B",
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {row.site}
              </Typography>

              <Box
                sx={{ flex: 1, display: "flex", alignItems: "center", gap: 1 }}
              >
                <LinearProgress
                  variant="determinate"
                  value={row.value}
                  color="secondary"
                  sx={{
                    flex: 1,
                    height: 10,
                    borderRadius: 10,
                    backgroundColor: "#E9D5FF",
                    "& .MuiLinearProgress-bar": {
                      borderRadius: 10,
                    },
                  }}
                />
                <Typography
                  sx={{
                    fontSize: "10px",
                    fontWeight: 700,
                    color: "#64748B",
                    minWidth: "25px",
                  }}
                >
                  {row.value}%
                </Typography>
              </Box>

              <Typography
                sx={{
                  minWidth: {
                    xs: 60,
                    lg: 70,
                  },
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#64748B",
                  textAlign: "right",
                }}
              >
                {row.energy}
              </Typography>
            </Box>
          </Box>
        ))}

        {!loading && processedData.length === 0 && (
          <Typography
            variant="body2"
            color="text.secondary"
            align="center"
            sx={{ mt: 4 }}
          >
            No energy data available.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
