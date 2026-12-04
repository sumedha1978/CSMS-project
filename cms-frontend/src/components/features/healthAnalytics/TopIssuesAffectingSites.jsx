import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Link,
  CircularProgress,
  TablePagination,
} from "@mui/material";

import PowerOffIcon from "@mui/icons-material/PowerOff";
import GppBadIcon from "@mui/icons-material/GppBad";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import healthAnalyticsService from "../../../services/HealthAnalytics/HealthAnalyticsService";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";

// Helper function to map API text to UI styles
const getIssueUIStyles = (issueCause) => {
  const name = (issueCause || "").toLowerCase();

  if (name.includes("offline") || name.includes("reboot")) {
    return {
      icon: <PowerOffIcon sx={{ fontSize: 18 }} />,
      iconBg: "#EFF6FF",
      iconColor: "#3B82F6",
      badgeBg: "#FEF2F2",
      badgeColor: "#EF4444",
    };
  }
  if (name.includes("websocket") || name.includes("disconnect")) {
    return {
      icon: <GppBadIcon sx={{ fontSize: 18 }} />,
      iconBg: "#FEF2F2",
      iconColor: "#EF4444",
      badgeBg: "#FEF2F2",
      badgeColor: "#EF4444",
    };
  }
  if (name.includes("utilization")) {
    return {
      icon: <TrendingDownIcon sx={{ fontSize: 18 }} />,
      iconBg: "#ECFDF5",
      iconColor: "#10B981",
      badgeBg: "#FFFBEB",
      badgeColor: "#F59E0B",
    };
  }
  if (name.includes("payment")) {
    return {
      icon: <CurrencyRupeeIcon sx={{ fontSize: 16 }} />,
      iconBg: "#FFFBEB",
      iconColor: "#F59E0B",
      badgeBg: "#FFFBEB",
      badgeColor: "#F59E0B",
    };
  }

  return {
    icon: <WarningAmberIcon sx={{ fontSize: 18 }} />,
    iconBg: "#FEF2F2",
    iconColor: "#EF4444",
    badgeBg: "#FFFBEB",
    badgeColor: "#F59E0B",
  };
};

export default function TopIssuesAffectingSites({
  startDate,
  endDate,
  refreshTrigger = 0,
}) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(4);

  const paginatedIssues = issues.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const { triggerRestSync } = useGlobalWebSocket();

  const fetchTopIssues = useCallback(async () => {
    setLoading(true);
    try {
      const options = {
        startDate,
        endDate,
      };

      const response = await healthAnalyticsService.getTopIssues(null, options);

      if (response?.status === true && Array.isArray(response?.data?.content)) {
        const mappedIssues = response.data.content.map((item) => {
          const issueName = item.cause || item.errorCode || "Unknown Issue";
          const styles = getIssueUIStyles(issueName);

          return {
            name: issueName,
            affected: item.affectedSitesCount || 0,
            count: item.count || 0,
            ...styles,
          };
        });
        setIssues(mappedIssues);
      } else {
        setIssues([]);
      }
    } catch (error) {
      console.error("Error fetching top issues:", error);
      setIssues([]);
    } finally {
      setLoading(false);
    }
 }, [startDate, endDate]);

  useEffect(() => {
    fetchTopIssues();
  }, [fetchTopIssues, refreshTrigger]);

  const syncDebounceRef = useRef(null);
  useEffect(() => {
    if (triggerRestSync > 0) {
      clearTimeout(syncDebounceRef.current);
      syncDebounceRef.current = setTimeout(() => {
        fetchTopIssues();
      }, 5000);
    }
    return () => clearTimeout(syncDebounceRef.current);
  }, [triggerRestSync, fetchTopIssues]);

  return (
    <Card
      sx={{
        borderRadius: 3,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: "1px solid #e2e8f0",
        width: "100%",
      }}
    >
      <CardContent
        sx={{
          p: 2,
          flex: 1,
          minHeight: 0,
          position: "relative",

          display: "flex",
          flexDirection: "column",

          "&:last-child": {
            pb: 1.5,
          },
        }}
      >
        {/* Loading Overlay */}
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

        {/* Header */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Typography
            sx={{ fontWeight: 600, fontSize: "14px", color: "#0F172A" }}
          >
            Top Issues Affecting Sites
          </Typography>
          {/* <Link
            underline="none"
            sx={{
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "12px",
              color: "#2563EB",
            }}
          >
            View All
          </Link> */}
        </Box>

        {/* List Rows */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: 1.5, sm: 2 },
            flex: 1,
            minHeight: 0,

            overflowY: "auto",
            pr: 1,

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
          {paginatedIssues.map((issue, index) => (
            <Box
              key={index}
              sx={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                gap: 2, // Added gap between text and badge
              }}
            >
              {/* Left side: Icon + Text Group */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "flex-start",
                  gap: 2,
                  flexGrow: 1,
                  minWidth: 0,
                }}
              >
                <Box
                  sx={{
                    bgcolor: issue.iconBg,
                    color: issue.iconColor,
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    flexShrink: 0,
                    mt: 0.5,
                  }}
                >
                  {issue.icon}
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    flexGrow: 1,
                    minWidth: 0,
                    mr: 1,
                  }}
                >
                  <Typography
                    title={issue.name}
                    sx={{
                      fontWeight: 600,
                      fontSize: {
                        xs: "12px",
                        sm: "13px",
                        md: "14px",
                      },
                      color: "#0F172A",
                      lineHeight: 1.3,
                      whiteSpace: "normal",
                      wordBreak: "break-word",
                    }}
                  >
                    {issue.name}
                  </Typography>
                  <Typography
                    sx={{ fontSize: "11px", color: "#64748B", mt: 0.5 }}
                  >
                    {issue.affected} sites affected
                  </Typography>
                </Box>
              </Box>

              {/* Badge Count */}
              <Box
                sx={{
                  bgcolor: issue.badgeBg,
                  color: issue.badgeColor,

                  px: { xs: 0.8, sm: 1 },
                  py: 0.8,

                  borderRadius: 1.5,

                  fontWeight: 700,

                  fontSize: {
                    xs: "11px",
                    sm: "12px",
                    md: "13px",
                  },

                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",

                  flexShrink: 0,

                  minWidth: {
                    xs: "24px",
                    sm: "28px",
                  },
                }}
              >
                {issue.count}
              </Box>
            </Box>
          ))}

          {/* Fallback if no issues are returned */}
          {!loading && issues.length === 0 && (
            <Typography
              variant="body2"
              color="text.secondary"
              align="center"
              sx={{ mt: 1 }}
            >
              No active issues found.
            </Typography>
          )}
        </Box>
      </CardContent>
      <TablePagination
        component="div"
        count={issues.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[4, 8, 12]}
        sx={{
          borderTop: "1px solid #e2e8f0",
          "& .MuiTablePagination-toolbar": {
            minHeight: 44,
            px: 1.5,
          },
          "& .MuiTablePagination-spacer": {
            flex: 1,
          },
          "& .MuiTablePagination-displayedRows": {
            fontSize: "0.75rem",
            color: "#64748b",
          },
          "& .MuiIconButton-root": {
            padding: "4px",
          },
        }}
      />
    </Card>
  );
}
