import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  Box,
  Typography,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  LinearProgress,
  InputAdornment,
  CircularProgress,
  Chip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useSiteContext } from "../../../contexts/SiteContext";

// Data is pre-merged by parent (SiteAnalyticsDashboard) — no WS access needed
export default function AllSitesPerformance({
  data = [],
  loading = false,
  searchQuery,
  onSearchChange,
  range,
}) {
  const navigate = useNavigate();
  const { changeSite } = useSiteContext();
  const [internalSearch, setInternalSearch] = useState("");

  const searchValue = searchQuery !== undefined ? searchQuery : internalSearch;
  const handleSearchChange = (val) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setInternalSearch(val);
    }
  };

  const formattedData = useMemo(() => {
    if (!Array.isArray(data)) return [];

    return data.map((item) => {
      const score = item.healthScore ?? 0;
      const uptime = item.uptimePercentage ?? 0;
      const occupancy = item.occupancyPercentage ?? 0;
      const status = item.status ?? 'HEALTHY';
      const alerts = item.alertCount ?? 0;
      const revenue = item.revenue ?? 0;
      const energy = item.energyConsumed ?? 0;

      const alertType = (status === 'CRITICAL' || score < 50) ? 'critical'
        : (status === 'WARNING' || score < 80) ? 'warning'
          : 'healthy';

      return {
        siteId: item.siteId || "-",
        name: item.siteName || "Unknown Site",
        score: parseFloat(Number(score).toFixed(1)),
        uptime: `${parseFloat(Number(uptime).toFixed(1))}%`,
        occupancy: parseFloat(Number(occupancy).toFixed(1)),
        revenue: `₹${Number(revenue || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
        energy: Number(energy || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 }),
        alerts,
        alertType,
        status,
      };
    });
  }, [data]);



  const handleSiteClick = (siteId) => {
    changeSite(siteId);
    navigate(`/analytics/site/${siteId}`);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return { bg: "#dcfce7", color: "#16a34a" };
    if (score >= 50) return { bg: "#fef3c7", color: "#d97706" };
    return { bg: "#fee2e2", color: "#ef4444" };
  };

  return (
    <Card
      sx={{
        borderRadius: 1.5,
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: "1px solid #e2e8f0",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <CardContent
        sx={{
          p: 1.5,
          flex: 1,
          minHeight: 0,
          position: "relative",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          "&:last-child": { pb: 1.5 },
        }}
      >
        {/* --- Header & Controls --- */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1,
            justifyContent: "space-between",
            alignItems: "center",
            p: 1,
            borderTop: "1px solid #f3f4f6",
            bgcolor: "#fafafa",
            flexShrink: 0,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, color: "#111827", fontSize: "14px" }}>
              All Sites Performance
            </Typography>
            {/* Live indicator dot */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Box
                sx={{
                  width: 7, height: 7, borderRadius: "50%", bgcolor: "#22c55e",
                  animation: "pulse 2s infinite",
                  "@keyframes pulse": { "0%, 100%": { opacity: 1 }, "50%": { opacity: 0.4 } },
                }}
              />
              <Typography sx={{ fontSize: "10px", color: "#64748b", fontWeight: 500 }}>LIVE</Typography>
            </Box>

          </Box>

          <TextField
            placeholder="Search site..."
            size="small"
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#9ca3af", fontSize: 18 }} />
                </InputAdornment>
              ),
              sx: { borderRadius: 1, fontSize: "12px", bgcolor: "#fafafa", height: "30px" },
            }}
            sx={{ width: { xs: "100%", sm: 220 } }}
          />
        </Box>

        {/* --- Table Section --- */}
        <Box sx={{ overflowX: "auto", overflowY: "auto", width: "100%", flexGrow: 1, minHeight: 0 }}>
          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
              <CircularProgress size={32} />
            </Box>
          ) : (
            <Table
              stickyHeader
              size="small"
              sx={{
                minWidth: 650,
                tableLayout: "auto",
                "& .MuiTableCell-root": {
                  padding: "8px 12px",
                  fontSize: "0.75rem",
                  borderBottom: "1px solid #f1f5f9",
                  whiteSpace: "nowrap",
                },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell scope="col" component="th" align="left" sx={{ fontWeight: 700, bgcolor: "#f8fafc" }}>
                    SITE
                  </TableCell>
                  <TableCell scope="col" component="th" align="left" sx={{ fontWeight: 700, bgcolor: "#f8fafc" }}>
                    HEALTH SCORE
                  </TableCell>
                  <TableCell scope="col" component="th" align="left" sx={{ fontWeight: 700, bgcolor: "#f8fafc" }}>
                    UPTIME
                  </TableCell>
                  <TableCell scope="col" component="th" align="left" sx={{ fontWeight: 700, bgcolor: "#f8fafc" }}>
                    OCCUPANCY
                  </TableCell>
                  <TableCell scope="col" component="th" align="left" sx={{ fontWeight: 700, bgcolor: "#f8fafc" }}>
                    REVENUE
                  </TableCell>
                  <TableCell scope="col" component="th" align="left" sx={{ fontWeight: 700, bgcolor: "#f8fafc" }}>
                    ENERGY (kWh)
                  </TableCell>
                  <TableCell scope="col" component="th" align="left" sx={{ fontWeight: 700, bgcolor: "#f8fafc" }}>
                    ALERTS
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {formattedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4, color: "#64748b" }}>
                      No matching sites found
                    </TableCell>
                  </TableRow>
                ) : (
                  formattedData.map((row) => {
                    const scoreStyle = getScoreColor(row.score);
                    return (
                      <TableRow
                        key={row.siteId}
                        hover
                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                      >
                        {/* Site name + ID */}
                        <TableCell align="left">
                          <Box>
                            <Typography
                              onClick={() => handleSiteClick(row.siteId)}
                              sx={{
                                fontWeight: 600,
                                color: "#2563eb",
                                cursor: "pointer",
                                fontSize: "0.75rem",
                                "&:hover": { textDecoration: "underline", color: "#1d4ed8" },
                              }}
                            >
                              {row.name}
                            </Typography>
                            <Typography sx={{ fontSize: "0.65rem", color: "#94a3b8" }}>
                              #{row.siteId}
                            </Typography>
                          </Box>
                        </TableCell>

                        {/* Health Score */}
                        <TableCell align="left">
                          <Box
                            sx={{
                              bgcolor: scoreStyle.bg,
                              color: scoreStyle.color,
                              fontWeight: 700,
                              px: 1,
                              py: 0.4,
                              borderRadius: 1,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 0.5,
                              minWidth: 55,
                            }}
                          >
                            {row.score}
                            {row.isLive && (
                              <Box
                                sx={{
                                  width: 5,
                                  height: 5,
                                  borderRadius: "50%",
                                  bgcolor: scoreStyle.color,
                                  opacity: 0.7,
                                  animation: "pulse 2s infinite",
                                }}
                              />
                            )}
                          </Box>
                        </TableCell>

                        {/* Uptime */}
                        <TableCell align="left" sx={{ fontWeight: 600, color: "#111827" }}>
                          {row.uptime}
                        </TableCell>

                        {/* Occupancy with progress bar */}
                        <TableCell align="left" sx={{ minWidth: 100 }}>
                          <Typography sx={{ fontWeight: 600, color: "#111827", mb: 0.5, fontSize: "0.7rem" }}>
                            {Math.min(row.occupancy, 100).toFixed(1)}%
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(row.occupancy, 100)}
                            sx={{
                              height: 6,
                              borderRadius: 3,
                              bgcolor: "#f3f4f6",
                              "& .MuiLinearProgress-bar": {
                                bgcolor: row.occupancy >= 70 ? "#22c55e" : row.occupancy >= 40 ? "#f59e0b" : "#ef4444",
                                borderRadius: 3,
                              },
                            }}
                          />
                        </TableCell>

                        {/* Revenue */}
                        <TableCell align="left" sx={{ fontWeight: 600 }}>
                          {row.revenue}
                        </TableCell>

                        {/* Energy */}
                        <TableCell align="left" sx={{ fontWeight: 600 }}>
                          {row.energy}
                        </TableCell>

                        {/* Alerts */}
                        <TableCell align="left">
                          <Box
                            sx={{
                              bgcolor: row.alertType === "critical" ? "#fee2e2" : row.alertType === "warning" ? "#fef3c7" : "#f0fdf4",
                              color: row.alertType === "critical" ? "#ef4444" : row.alertType === "warning" ? "#d97706" : "#16a34a",
                              fontWeight: 700,
                              px: 1.5,
                              py: 0.5,
                              borderRadius: 1,
                              display: "inline-block",
                            }}
                          >
                            {row.alerts}
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
