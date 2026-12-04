import React from "react";
import {
  Box,
  Typography,
  IconButton,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
} from "@mui/icons-material";
import SiteSelector from "../../../layout/AppLayout/SiteSelector";
import DateRangeFilter from "../../../common/DateRangeFilter"; // Ensure this matches your directory structure

export default function AnalyticsHeader({
  siteInfo,
  siteId,
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  onBack,
}) {
  
  // Bridge function to handle the date change from DateRangeFilter
  const handleDateChange = (newStart, newEnd) => {
    // Note: If your DateRangeFilter returns an object instead (e.g., { startDate, endDate }), 
    // you would change this to: setStartDate(newStart.startDate); setEndDate(newStart.endDate);
    if (setStartDate) setStartDate(newStart);
    if (setEndDate) setEndDate(newEnd);
  };

  const isLiveView = () => {
  if (!startDate || !endDate) return true;

  const today = new Date();

  const format = (date) =>
    new Date(date).toISOString().split("T")[0];

  return (
    format(startDate) === format(today) &&
    format(endDate) === format(today)
  );
};

  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems={{ xs: "flex-start", md: "center" }}
      flexDirection={{ xs: "column", md: "row" }}
      gap={1.5}
      sx={{ mb: 3 }}
    >
      <Box display="flex" alignItems="center" gap={1.5}>
        <IconButton aria-label="action"
          onClick={onBack}
          sx={{
            border: "1px solid #e2e8f0",
            bgcolor: "#fff",
            borderRadius: "8px",
            "&:hover": { bgcolor: "#f1f5f9" },
          }}
        >
          <ArrowBackIcon sx={{ fontSize: 18, color: "#64748b" }} />
        </IconButton>
        <Box>
          <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                color: "#0f172a",
                fontSize: { xs: "1.1rem", sm: "1.5rem", md: "1.75rem" },
              }}
            >
              {siteInfo?.name || `Site ${siteId}`} — Health Analytics
            </Typography>
            {/* Mode badge: LIVE for Today, LIVE + HISTORICAL for multi-day filters */}
            {isLiveView() ? (
              <Box
                sx={{
                  display: "flex", alignItems: "center", gap: 0.5,
                  backgroundColor: "#f0fdf4", px: 1, py: 0.3, borderRadius: 1.5,
                  border: "1px solid #dcfce7",
                }}
              >
                <Box sx={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "#22c55e", animation: "pulse 2s infinite ease-in-out" }} />
                <Typography sx={{ fontSize: "0.6rem", fontWeight: 700, color: "#166534", textTransform: "uppercase", letterSpacing: "0.05em" }}>Live</Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  display: "flex", alignItems: "center", gap: 0.5,
                  backgroundColor: "#eff6ff", px: 1, py: 0.3, borderRadius: 1.5,
                  border: "1px solid #dbeafe",
                }}
              >
                <Box sx={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "#2563eb", animation: "pulse 2s infinite ease-in-out" }} />
                <Typography sx={{ fontSize: "0.6rem", fontWeight: 700, color: "#1e40af", textTransform: "uppercase", letterSpacing: "0.05em" }}>Live + Historical</Typography>
              </Box>
            )}

          </Box>
          <Typography sx={{ color: "#64748b", fontSize: "0.8rem", mt: 0.2 }}>
            Real-time monitoring & performance insights for{" "}
            {siteInfo?.location || "this site"}
          </Typography>
        </Box>
      </Box>

      <Box
        display="flex"
        alignItems="center"
        gap={1.5}
        flexWrap="wrap"
        justifyContent={{ xs: "flex-start", md: "flex-end" }}
        width={{ xs: "100%", md: "auto" }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: '220px' }}>
          <SiteSelector />
        </Box>

        <Box sx={{ flexShrink: 0 }}>
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            onDateChange={handleDateChange}
          />
        </Box>
      </Box>
    </Box>
  );
}