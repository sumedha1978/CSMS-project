import { useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  Button,
  CircularProgress,
  Tooltip,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import DotIcon from "@mui/icons-material/FiberManualRecord";
import DownloadIcon from "@mui/icons-material/FileDownload";
import BillingIntelligenceFilters from "./BillingIntelligenceFilter";
import DateRangeFilter from "../../common/DateRangeFilter";

export default function BillingIntelligenceHeader({
  isRefreshing,
  onRefreshClick,
  onDownload,
  startDate,
  endDate,
  onDateChange,
}) {
  const [isThrottled, setIsThrottled] = useState(false);

  const handleRefresh = () => {
    if (isThrottled || isRefreshing) return;
    setIsThrottled(true);
    onRefreshClick();
    setTimeout(() => setIsThrottled(false), 5000);
  };
  return (
    <Box
      display="flex"
      flexDirection={{ xs: "column", md: "row" }}
      justifyContent="space-between"
      alignItems={{ xs: "stretch", md: "center" }}
      gap={2}
      sx={{ mb: 3 }}
    >
      <Box display="flex" alignItems="center" gap={2}>
        {/* Left Side */}
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: "#0f172a",
              fontSize: { xs: "1.5rem", sm: "2.125rem" },
            }}
          >
            Revenue Intelligence
          </Typography>

          <Typography
            sx={{
              color: "#64748b",
              fontSize: "0.875rem",
              mt: 0.5,
            }}
          >
            Unified view of revenue across connectors, chargers, sites and
            locations.
          </Typography>
        </Box>
      </Box>

      {/* Right Side */}
      <Box
        display="flex"
        alignItems="center"
        gap={1.5}
        flexWrap="wrap"
        justifyContent={{ xs: "flex-start", md: "flex-end" }}
        width={{ xs: "100%", md: "auto" }}
      >
       
        <DateRangeFilter
          startDate={startDate}
          endDate={endDate}
          onDateChange={onDateChange}
        />

        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={onDownload}
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
            height: 40,
          }}
        >
          Export CSV
        </Button>

        <Button
          variant="outlined"
          startIcon={
            isRefreshing ? <CircularProgress size={18} /> : <RefreshIcon />
          }
          onClick={handleRefresh}
          disabled={isRefreshing || isThrottled}
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
            height: 40,
          }}
        >
          {isRefreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </Box>
    </Box>
  );
}
