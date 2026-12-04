import React from "react";
import {
  Card,
  Stack,
  Typography,
  Link,
  Box,
  LinearProgress,
} from "@mui/material";
import BoltIcon from "@mui/icons-material/Bolt";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { useNavigate } from "react-router-dom";

/**
 * Format relative time (e.g. "12 minutes ago")
 */
const getRelativeTime = (dateString) => {
  if (!dateString) return "Unknown";
  const now = new Date();
  const past = new Date(dateString);
  const diffInMinutes = Math.floor((now - past) / (1000 * 60));

  if (diffInMinutes < 1) return "Just now";
  if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24)
    return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;

  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
};

/**
 * CriticalAlertsCard
 * Renders site health degradation alerts & active charger alerts.
 * Unifies data from:
 * 1. Health Degradation: GET /api/v1/sites/telemetry/health-degradation
 * 2. Active Alerts: GET /api/alerts/active
 *
 * @param {Array} props.alerts - Array of active charger alerts
 * @param {Array} props.healthDegradation - Array of site health degradation events
 */
const CriticalAlertsCard = ({
  alerts = [],
  healthDegradation = [],
  loading = false,
}) => {
  const navigate = useNavigate();
  // Merge and sort alerts chronologically
  const unifiedAlerts = React.useMemo(() => {
    const siteHealthAlerts = healthDegradation.map((item) => ({
      id: `degradation-${item.siteId}-${item.createdAt}`,
      siteId: item.siteId,
      siteName: item.siteName || `Site ${item.siteId}`,
      type: "SITE_HEALTH",
      severity: "CRITICAL",
      title: "Critical Health Drop",
      message: `Health dropped to ${item.currentHealthScore}% (was ${item.previousHealthScore}%) due to ${
        item.reason ? item.reason.replace(/_/g, " ") : "Offline Chargers"
      }`,
      createdAt: item.createdAt,
    }));

    const chargerAlerts = alerts
      .filter((a) => a.severity === "CRITICAL" || a.severity === "HIGH")
      .map((a) => ({
        id: `charger-${a.id}`,
        siteId: a.siteId,
        siteName: a.siteName || `Site ${a.siteId || "Unknown"}`,
        type: "CHARGER",
        severity: a.severity,
        title: `Charger ${a.chargerId}`,
        message: a.message || a.errorCode || "Charger issue",
        createdAt: a.createdAt,
      }));

    return [...siteHealthAlerts, ...chargerAlerts]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 2);
  }, [alerts, healthDegradation]);

  return (
    <Card
      sx={{
        p: { xs: 1, sm: 2, md: 2 },
        borderRadius: 3,
        backgroundColor: "#fff",
        border: "1px solid #e2e8f0",

        display: "flex",
        flexDirection: "column",

        overflow: "hidden",

        height: { xs: 320, sm: 400, md: 500, lg: 300 },
      }}
    >
      {/* Header */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={1}
        sx={{ mb: 2 }}
      >
        <Typography variant="body1" sx={{ fontWeight: 800, color: "#0f172a" }}>
          Critical Alerts for Sites
        </Typography>
        <Link
          id="view-all-alerts-link"
          href="/alerts"
          underline="hover"
          sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#2563eb" }}
        >
          View All Alerts
        </Link>
      </Stack>

      {loading && <LinearProgress sx={{ width: "100%", mb: 1 }} />}

      {/* Alerts list */}
      {loading && unifiedAlerts.length === 0 ? (
        <Box
          sx={{
            py: 2,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            my: "auto",
          }}
        >
          <LinearProgress sx={{ width: "50%" }} />
        </Box>
      ) : unifiedAlerts.length === 0 ? (
        <Box sx={{ py: 5, textAlign: "center", my: "auto" }}>
          <Typography variant="body2" color="text.secondary">
            No critical alerts for any sites.
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            pr: 0.5,

            "&::-webkit-scrollbar": {
              width: "4px",
            },

            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "#cbd5e1",
              borderRadius: "10px",
            },

            "&::-webkit-scrollbar-track": {
              backgroundColor: "transparent",
            },
          }}
        >
          {unifiedAlerts.length === 0 ? (
            <Box sx={{ py: 5, textAlign: "center", my: "auto" }}>
              <Typography variant="body2" color="text.secondary">
                No critical alerts for any sites.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1} sx={{ mt: 0.2 }}>
              {unifiedAlerts.map((alert) => {
                const isCritical = alert.severity === "CRITICAL";
                const accentColor = isCritical ? "#ef4444" : "#f97316";
                const bgHoverColor = isCritical ? "#fff5f5" : "#fffbeb";
                const borderCol = isCritical ? "#fee2e2" : "#ffedd5";

                return (
                  <Box
                    key={alert.id}
                    id={`critical-alert-item-${alert.id}`}
                    onClick={() =>
                      alert.siteId && navigate(`/sites/${alert.siteId}`)
                    }
                    sx={{
                      p: 1,
                      borderRadius: 2.5,
                      backgroundColor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderLeft: `4.5px solid ${accentColor}`,
                      display: "flex",
                      gap: 1,
                      cursor: "pointer",
                      transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                      "&:hover": {
                        transform: "translateY(-2px)",
                        boxShadow: "0 6px 16px rgba(0, 0, 0, 0.05)",
                        borderColor: borderCol,
                        backgroundColor: bgHoverColor,
                      },
                    }}
                  >
                    {/* Icon Badge */}
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        flexShrink: 0,
                        background: isCritical
                          ? "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)"
                          : "linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%)",
                      }}
                    >
                      {isCritical ? (
                        <BoltIcon sx={{ color: "#ef4444", fontSize: 15 }} />
                      ) : (
                        <WarningAmberIcon
                          sx={{ color: "#f97316", fontSize: 18 }}
                        />
                      )}
                    </Box>

                    {/* Content */}
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        flex: 1,
                        minWidth: 0,
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        gap={1}
                        sx={{ mb: 0.1 }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 800,
                            color: "#64748b",
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                            fontSize: "0.7rem",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {alert.siteName}
                        </Typography>
                        <Box
                          sx={{
                            px: 0.75,
                            py: 0.2,
                            borderRadius: 1,
                            fontSize: "0.6rem",
                            fontWeight: 700,
                            textTransform: "uppercase",
                            backgroundColor:
                              alert.type === "SITE_HEALTH"
                                ? "#e0f2fe"
                                : "#f1f5f9",
                            color:
                              alert.type === "SITE_HEALTH"
                                ? "#0369a1"
                                : "#475569",
                            flexShrink: 0,
                          }}
                        >
                          {alert.type === "SITE_HEALTH" ? "Site" : "Charger"}
                        </Box>
                      </Stack>

                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 700,
                          color: "#1e293b",
                          fontSize: "0.85rem",
                          lineHeight: 1.3,
                          mb: 0.25,
                        }}
                      >
                        {alert.title}
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{
                          color: "#475569",
                          fontSize: "0.72rem",
                          lineHeight: 1.2,
                          wordBreak: "break-word",
                        }}
                      >
                        {alert.message}
                      </Typography>

                      {/* Relative Time */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                          mt: 0.4,
                          color: "#64748b",
                        }}
                      >
                        <AccessTimeIcon sx={{ fontSize: 12 }} />
                        <Typography
                          variant="caption"
                          sx={{ fontSize: "0.7rem", fontWeight: 500 }}
                        >
                          {getRelativeTime(alert.createdAt)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          )}
        </Box>
      )}
    </Card>
  );
};

export default CriticalAlertsCard;
