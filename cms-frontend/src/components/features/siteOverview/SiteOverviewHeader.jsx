import {
  Box,
  Typography,
  IconButton,
  Button,
  CircularProgress,
  Tooltip,
} from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import DotIcon from '@mui/icons-material/FiberManualRecord';
import { useState } from "react";
import SiteOverviewFilters from "./SiteOverviewFilters";

/**
 * Site Overview Header Component
 * Displays the page title, subtitle, and refresh action
 *
 * @param {Object} props
 * @param {boolean} props.isRefreshing - Loading state of the refresh action
 * @param {Function} props.onRefreshClick - Callback function for refresh action
 * @param {Function} props.onAddClick - Callback function for add site action
 * @param {string} props.startDate - Selected start date
 * @param {Function} props.onStartDateChange - Callback to change start date
 * @param {string} props.endDate - Selected end date
 * @param {Function} props.onEndDateChange - Callback to change end date
 * @param {Function} props.onApplyFilter - Callback to apply filters
 */
export default function SiteOverviewHeader({
  isRefreshing,
  onRefreshClick,
  onAddClick,
  connectionStatus,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  onApplyFilter,
}) {
  const [isThrottled, setIsThrottled] = useState(false);

  const handleRefresh = () => {
    if (isThrottled || isRefreshing) return; // prevent spam clicks
    setIsThrottled(true);
    onRefreshClick(); // trigger your refresh logic
    setTimeout(() => setIsThrottled(false), 5000); // 5‑second cooldown
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        justifyContent: "space-between",
        alignItems: { xs: "stretch", md: "flex-end" },
        gap: 2,
      }}
    >
      <Box sx={{ pb: { xs: 0, md: 0.5 } }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            color: "#0f172a",
            letterSpacing: "-0.02em",
            fontSize: { xs: "1.75rem", sm: "2.125rem" },
          }}
        >
          Site Overview
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
          <Typography sx={{ color: "#64748b", fontSize: "0.875rem" }}>
            Monitor charging infrastructure across all locations
          </Typography>
          {connectionStatus && (
            <Tooltip title={`WebSocket: ${connectionStatus === 'OPEN' ? 'Connected' : connectionStatus === 'CONNECTING' ? 'Connecting...' : 'Disconnected'}`} arrow>
              <DotIcon sx={{ fontSize: 12, color: connectionStatus === 'OPEN' ? '#22c55e' : connectionStatus === 'CONNECTING' ? '#f59e0b' : '#ef4444' }} />
            </Tooltip>
          )}
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "stretch", md: "flex-end" },
          gap: 2,
          flexWrap: "wrap",
          justifyContent: { xs: "flex-start", md: "flex-end" },
        }}
      >
        <SiteOverviewFilters
          startDate={startDate}
          onStartDateChange={onStartDateChange}
          endDate={endDate}
          onEndDateChange={onEndDateChange}
          onApplyFilter={onApplyFilter}
        />

        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            flexWrap: "wrap",
            justifyContent: { xs: "flex-start", sm: "flex-end" },
            alignItems: "center",
            pb: { xs: 0, md: 0.2 },
          }}
        >
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onAddClick}
            sx={{
              background: "linear-gradient(135deg, #16a34a, #22c55e)",
              borderRadius: "10px",
              px: { xs: 2, sm: 2.5 },
              py: 1,
              width: {
                xs: "100%",
                sm: "auto",
              },
              fontWeight: 600,
              fontSize: "0.85rem",
              boxShadow: "0 4px 14px rgba(22, 163, 74, 0.3)",
              transition: "all 0.25s ease",
              minWidth: { xs: "100%", sm: "auto" },
              "&:hover": {
                background: "linear-gradient(135deg, #15803d, #16a34a)",
                boxShadow: "0 6px 20px rgba(22, 163, 74, 0.4)",
                transform: "translateY(-1px)",
              },
            }}
          >
            New Site
          </Button>

          <Button
            variant="outlined"
            startIcon={
              isRefreshing ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <RefreshIcon sx={{ transition: "transform 0.3s ease" }} />
              )
            }
            onClick={handleRefresh}
            disabled={isRefreshing || isThrottled}
            sx={{
              borderColor: "#e2e8f0",
              color: isThrottled ? "#64748b" : "#64748b",
              borderRadius: "10px",
              px: { xs: 2, sm: 2.5 },
              py: 1,
              width: {
                xs: "100%",
                sm: "auto",
              },
              fontWeight: 600,
              fontSize: "0.85rem",
              transition: "all 0.25s ease",
              minWidth: { xs: "100%", sm: "auto" },
              "&:hover": {
                borderColor: "#cbd5e1",
                color: "#1e293b",
                backgroundColor: "#f1f5f9",
                transform: "translateY(-1px)",
                "& .MuiSvgIcon-root": {
                  transform: "rotate(180deg)",
                },
              },
            }}
          >
            {isRefreshing ? "Refreshing..." : isThrottled ? "Wait..." : "Refresh"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
