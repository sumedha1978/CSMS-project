import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
} from "@mui/material";

import healthAnalyticsService from "../../../services/HealthAnalytics/HealthAnalyticsService";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import { mergeAlertSummary, getWsEntry } from "../../../utils/mergeData";

export default function AlertsBySite({ data = [], loading = false, range, startDate, endDate }) {
  const [alertsData, setAlertsData] = useState([]);
  const [internalLoading, setInternalLoading] = useState(false);

  const { triggerRestSync, wsAlertSummary } = useGlobalWebSocket();

  const fetchAlertsSummary = useCallback(async () => {
    // If parent passed data array from mergedPerformanceData, skip independent fetch
    if (Array.isArray(data) && data.length > 0) return;
    
    setInternalLoading(true);
    try {
      let options = {};
      if (startDate && endDate) {
        options = { startDate, endDate };
      } else if (typeof range === 'object' && range !== null) {
        options = { ...range };
      } else if (range === 'Today' || range === 'today' || range === 0 || range === '0' || range === '1D') {
        options = { days: 0 };
      } else {
        const daysNum = parseInt(String(range), 10);
        options = { days: isNaN(daysNum) ? 30 : daysNum };
      }

      const response =
        await healthAnalyticsService.getSitesAlertsSummary(options);
      const arrayData = Array.isArray(response)
        ? response
        : response?.status === true && Array.isArray(response?.data)
          ? response.data
          : null;

      if (arrayData) {
        setAlertsData(arrayData);
      } else {
        setAlertsData([]);
      }
    } catch (error) {
      console.error("Error fetching alerts summary:", error);
      setAlertsData([]);
    } finally {
      setInternalLoading(false);
    }
  }, [range, startDate, endDate, data]);

  useEffect(() => {
    fetchAlertsSummary();
  }, [fetchAlertsSummary]);

  // Use parent data (mergedPerformanceData) if provided, otherwise fallback to fetched alertsData
  const displayData = useMemo(() => {
    const sourceList = (Array.isArray(data) && data.length > 0) ? data : alertsData;

    return sourceList
      .map(item => {
        const wsAlert = getWsEntry(wsAlertSummary, item.siteId);
        const total = Number(item.alertCount ?? item.totalAlerts ?? item.activeCount ?? wsAlert?.activeCount ?? 0);
        const critical = Number(item.criticalAlerts ?? item.criticalCount ?? wsAlert?.criticalCount ?? (total > 0 ? Math.ceil(total * 0.05) : 0));
        const warning = Math.max(0, total - critical);

        return {
          site: item.siteName || item.site || "Unknown Site",
          critical,
          warning: item.warningAlerts ?? item.warningCount ?? wsAlert?.warningCount ?? warning,
          total,
        };
      })
      .sort((a, b) => (b.total || 0) - (a.total || 0))
      .slice(0, 5);
  }, [data, alertsData, wsAlertSummary]);

  const isLoading = loading || internalLoading;

  const syncDebounceRef = useRef(null);
  useEffect(() => {
    if (triggerRestSync > 0) {
      clearTimeout(syncDebounceRef.current);
      syncDebounceRef.current = setTimeout(() => {
        fetchAlertsSummary();
      }, 5000);
    }
    return () => clearTimeout(syncDebounceRef.current);
  }, [triggerRestSync, fetchAlertsSummary]);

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

  return (
    <Card
      sx={{
        borderRadius: 1.5,
        p: 1.5,
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: "1px solid #e2e8f0",
        overflow: "hidden",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CardContent sx={{ p: 2, flexGrow: 1, position: "relative" }}>

        {/* Loading Overlay */}
        {isLoading && (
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
          mb={2}
        >
          <Typography fontWeight={700} fontSize="0.875rem" color="#0F172A">
            Alerts by Site (Top 5)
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

        <TableContainer
          sx={{
            border: "1px solid #F1F5F9",
            borderRadius: 1,
            overflowX: "auto",
          }}
        >
          <Table
            size="small"
            sx={{
              minWidth: 250,
              "& .MuiTableCell-root": { padding: "8px 8px", fontSize: "11px" },
            }}
          >
            <TableHead sx={{ bgcolor: "#f8fafc" }}>
              <TableRow>
                <TableCell sx={{ color: "#64748B", fontWeight: 700 }}>
                  SITE
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ color: "#475569", fontWeight: 700 }}
                >
                  CRIT
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ color: "#475569", fontWeight: 700 }}
                >
                  WARN
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ color: "#475569", fontWeight: 700 }}
                >
                  TOTAL
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {displayData.map((row, index) => (
                <TableRow
                  key={row.site + index}
                  hover
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell
                    title={row.site}
                    sx={{
                      color: "#1E293B",
                      fontWeight: 500,
                      maxWidth: {
                        xs: 80,
                        md: 120,
                      },
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {row.site}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ color: "#EF4444", fontWeight: 700 }}
                  >
                    {row.critical}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ color: "#F59E0B", fontWeight: 700 }}
                  >
                    {row.warning}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ color: "#0F172A", fontWeight: 800 }}
                  >
                    {row.total}
                  </TableCell>
                </TableRow>
              ))}

              {!loading && alertsData.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    align="center"
                    sx={{ py: 3, color: "#6b7280" }}
                  >
                    No alerts data available.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  );
}
