import { memo, useState, useEffect } from "react";
import {
  Box,
  Typography,
  Chip,
  Button,
  CardContent,
  Card,
  IconButton,
  Tooltip,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import CriticalIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import TimeIcon from '@mui/icons-material/AccessTime';
import DotIcon from '@mui/icons-material/FiberManualRecord';
import { useNavigate } from "react-router-dom";
import { formatTimeOnlyIST } from "../../../utils/dateUtils";
import siteOverviewService from "../../../services/sites/siteOverviewService";

/**
 * Dashboard alert summary card: critical/warning counts + 5 most recent alerts.
 * Compact version with smaller fonts and tightened spacing.
 *
 * @param {object} props
 * @param {object} props.alertStats - { criticalCount, warningCount, recentAlerts[] }
 */
export default memo(function AlertSummaryCard({ alertStats, onExport,  siteId,
  startDate,
  endDate, }) {
  const navigate = useNavigate();

  const [apiAlertStats, setApiAlertStats] = useState({
  criticalCount: 0,
  warningCount: 0,
  recentAlerts: [],
});

const [alertLoading, setAlertLoading] = useState(false);

useEffect(() => {
  let cancelled = false;

  const fetchAlertSummary = async () => {
    if (!siteId) return;

    setAlertLoading(true);

    try {
      let params = {};

      // Get today's date in YYYY-MM-DD format
      const today = new Date();
      const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-");

      const isToday =
        !startDate ||
        !endDate ||
        (startDate === todayString && endDate === todayString);

      if (isToday) {
        // TODAY
        params = {
          days: 0,
        };
      } else {
        // CUSTOM DATE RANGE
        params = {
          startDate,
          endDate,
        };
      }

      const response = await siteOverviewService.getAlertSummary(
        siteId,
        params
      );

      if (cancelled) return;

      const chargers = Array.isArray(response?.chargers)
        ? response.chargers
        : [];

      // Calculate total critical alerts
      const criticalCount = chargers.reduce(
        (total, charger) =>
          total + (Number(charger.criticalCount) || 0),
        0
      );

      // Calculate total warning alerts
      const warningCount = chargers.reduce(
        (total, charger) =>
          total + (Number(charger.warningCount) || 0),
        0
      );

      setApiAlertStats({
        criticalCount,
        warningCount,

        // This API doesn't return recentAlerts
        // so preserve existing recent alerts if available
        recentAlerts: alertStats?.recentAlerts || [],
      });
    } catch (error) {
      console.error("Failed to fetch alert summary:", error);

      if (!cancelled) {
        setApiAlertStats({
          criticalCount: 0,
          warningCount: 0,
          recentAlerts: alertStats?.recentAlerts || [],
        });
      }
    } finally {
      if (!cancelled) {
        setAlertLoading(false);
      }
    }
  };

  fetchAlertSummary();

  return () => {
    cancelled = true;
  };
}, [siteId, startDate, endDate]);

  return (
    <Card
      sx={{
        borderRadius: 3,
        height: 320,
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
        },
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2, sm: 2.5, md: 3 },
          flexGrow: 1,
          "&:last-child": {
            pb: { xs: 2, sm: 2.5, md: 3 },
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: "0.85rem", sm: "0.9rem" },
              fontWeight: 800,
              color: "#0f172a",
            }}
          >
            Alert Summary
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            {onExport && (
              <Tooltip title="Export Alerts CSV">
                <IconButton
                  size="small"
                  onClick={onExport}
                  sx={{
                    color: "#94a3b8",
                    transition: "all 0.2s ease",
                    "&:hover": { color: "#2563eb", backgroundColor: "#eff6ff" },
                  }}
                >
                  <FileDownloadOutlinedIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
            )}
            <Button
              size="small"
              endIcon={
                <ArrowForwardIcon sx={{ fontSize: "0.85rem !important" }} />
              }
              onClick={() => navigate("/alerts")}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                borderRadius: "6px",
                py: 0.25,
                fontSize: "0.7rem",
              }}
            >
              View All
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "1fr 1fr",
            },
            gap: 1,
            mb: 2,
          }}
        >
          {/* Critical */}
          <Box
            onClick={(e) => {
              e.stopPropagation();
              navigate("/alerts", { state: { severity: "CRITICAL" } });
            }}
            sx={{
              flex: 1,
              p: 1,
              borderRadius: 2,
              textAlign: "center",
              cursor: "pointer",
              backgroundColor:
                apiAlertStats.criticalCount > 0 ? "#fef2f2" : "#f8fafc",
              border: `1px solid ${apiAlertStats.criticalCount > 0 ? "#fecaca" : "#e2e8f0"}`,
              transition: "all 0.2s ease",
              "&:hover": {
                transform: "translateY(-1px)",
                boxShadow:
                  apiAlertStats.criticalCount > 0
                    ? "0 4px 12px rgba(239,68,68,0.15)"
                    : "none",
              },
            }}
          >
            <CriticalIcon
              sx={{
                fontSize: 16,
                color: apiAlertStats.criticalCount > 0 ? "#ef4444" : "#cbd5e1",
                mb: 0.2,
              }}
            />
            <Typography
              sx={{
                fontSize: "1.1rem",
                fontWeight: 800,
                color: apiAlertStats.criticalCount > 0 ? "#dc2626" : "#94a3b8",
                lineHeight: 1.1,
              }}
            >
              {apiAlertStats.criticalCount}
            </Typography>
            <Typography
              sx={{
                fontSize: "0.6rem",
                color: "#64748b",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Critical
            </Typography>
          </Box>

          {/* Warning */}
          <Box
            onClick={(e) => {
              e.stopPropagation();
              navigate("/alerts", { state: { severity: "WARNING" } });
            }}
            sx={{
              flex: 1,
              p: 1,
              borderRadius: 2,
              textAlign: "center",
              cursor: "pointer",
              backgroundColor:
                apiAlertStats.warningCount > 0 ? "#fffbeb" : "#f8fafc",
              border: `1px solid ${apiAlertStats.warningCount > 0 ? "#fde68a" : "#e2e8f0"}`,
              transition: "all 0.2s ease",
              "&:hover": {
                transform: "translateY(-1px)",
                boxShadow:
                  apiAlertStats.warningCount > 0
                    ? "0 4px 12px rgba(245,158,11,0.15)"
                    : "none",
              },
            }}
          >
            <WarningIcon
              sx={{
                fontSize: 16,
                color: apiAlertStats.warningCount > 0 ? "#f59e0b" : "#cbd5e1",
                mb: 0.2,
              }}
            />
            <Typography
              sx={{
                fontSize: "1.1rem",
                fontWeight: 800,
                color: apiAlertStats.warningCount > 0 ? "#d97706" : "#94a3b8",
                lineHeight: 1.1,
              }}
            >
              {apiAlertStats.warningCount}
            </Typography>
            <Typography
              sx={{
                fontSize: "0.6rem",
                color: "#64748b",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Warning
            </Typography>
          </Box>
        </Box>

        {/* Recent Alerts List */}
        {alertStats.recentAlerts.length > 0 && (
          <Box
            sx={{
              borderTop: "1px solid #f1f5f9",
              pt: 1.5,
              height: 120,
              overflowY: "auto",
              minHeight: 0,

              "&::-webkit-scrollbar": {
                width: 4,
              },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: "#cbd5e1",
                borderRadius: 10,
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "0.65rem",
                fontWeight: 800,
                color: "#94a3b8",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                mb: 0.5,
              }}
            >
              Recent Alerts
            </Typography>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {alertStats.recentAlerts.slice(0, 2).map((alert, idx) => (
                <Box
                  key={
                    alert.id ?? `${alert.chargerId}_${alert.createdAt}_${idx}`
                  }
                  sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1,
                    py: 1,
                    borderBottom:
                      idx < alertStats.recentAlerts.length - 1
                        ? "1px solid #f8fafc"
                        : "none",
                  }}
                >
                  <DotIcon
                    sx={{
                      fontSize: 6,
                      mt: 0.6,
                      color:
                        alert.severity === "CRITICAL" ? "#ef4444" : "#f59e0b",
                      animation: "pulse 1.5s infinite",
                      "@keyframes pulse": {
                        "0%": { transform: "scale(1)", opacity: 1 },
                        "50%": { transform: "scale(1.5)", opacity: 0.5 },
                        "100%": { transform: "scale(1)", opacity: 1 },
                      },
                    }}
                  />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: "0.85rem",
                        color: "#334155",
                        fontWeight: 600,
                        wordBreak: "break-word",
                      }}
                    >
                      {alert.message}
                    </Typography>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5,
                        mt: 0.1,
                      }}
                    >
                      <TimeIcon sx={{ fontSize: 9, color: "#94a3b8" }} />
                      <Typography
                        sx={{
                          fontSize: "0.7rem",
                          color: "#94a3b8",
                          fontWeight: 500,
                        }}
                      >
                        {formatTimeOnlyIST(alert.createdAt)} • {alert.chargerId}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip
                    label={
                      alert.severity === "CRITICAL" ? "CRITICAL" : "WARNING"
                    }
                    size="small"
                    sx={{
                      fontSize: "0.6rem",
                      fontWeight: 800,
                      height: 16,
                      backgroundColor:
                        alert.severity === "CRITICAL" ? "#fee2e2" : "#fef3c7",
                      color:
                        alert.severity === "CRITICAL" ? "#dc2626" : "#b45309",
                      borderRadius: "4px",
                      px: 0.5,
                    }}
                  />
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {alertStats.recentAlerts.length === 0 && (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              py: 2,
            }}
          >
            <Typography
              sx={{ color: "#94a3b8", fontSize: "0.7rem", fontWeight: 500 }}
            >
              No active alerts
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
});
