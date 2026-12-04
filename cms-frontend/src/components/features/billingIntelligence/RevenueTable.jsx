import React, { useMemo, useState, useEffect } from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  TextField,
  InputAdornment,
  TablePagination,
  Select,
  MenuItem,
  FormControl,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import SettingsIcon from "@mui/icons-material/Settings";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import billingIntelligenceService from "../../../services/billingIntelligence/billingIntelligenceService";
import { useGlobalWebSocket } from "../../../contexts/WebSocketContext";
import { isTodayDateRange } from "../../../utils/rangeUtils";

export default function RevenueTable({
  startDate,
  endDate,
  selectedState,
  selectedCity,
  selectedSite,
  selectedCharger,
  selectedConnector,
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [apiRows, setApiRows] = useState([]);
  const { wsHierarchyDetails } = useGlobalWebSocket();

  const columns = selectedCharger
    ? [
        "Connector",
        "Connector_Id",
        "Status",
        "Revenue",
        "EnergyConsumed (MWh)",
        "Avg Revenue / Session",
        "Growth",
        "Sessions",
      ]
    : selectedSite
      ? [
          "Charger",
          "Status",
          "Revenue",
          "EnergyConsumed (MWh)",
          "Sessions",
          "Avg Revenue / Session",
          "Growth",
          "Connectors",
        ]
      : selectedCity
        ? [
            "Site",
            "Site_Id",
            "Revenue",
            "EnergyConsumed (MWh)",
            "Sessions",
            "Avg Revenue / Session",
            "Growth",
            "Chargers",
            "Connectors",
          ]
        : selectedState
          ? [
              "City",
              "Revenue",
              "EnergyConsumed (MWh)",
              "Sessions",
              "Avg Revenue / Session",
              "Growth",
              "Sites",
              "Chargers",
              "Connectors",
            ]
          : [
              "State",
              "Revenue",
              "EnergyConsumed (MWh)",
              "Sessions",
              "Avg Revenue / Session",
              "Growth",
              "Chargers",
              "Connectors",
            ];
  const fetchHierarchyDetails = async () => {
    try {
      const payload = {
        startDate,
        endDate,
      };

      if (selectedConnector) {
        payload.connectorId = selectedConnector.connectorId;
      } else if (selectedCharger) {
        payload.chargerId = selectedCharger.chargerId;
      } else if (selectedSite) {
        payload.siteName = selectedSite.siteName;
      } else if (selectedCity) {
        payload.city = selectedCity;
      } else if (selectedState) {
        payload.state = selectedState;
      }

      const response =
        await billingIntelligenceService.getHierarchyDetails(payload);

      if (response.status) {
        setApiRows(response.data.content || []);
      }
      console.log(response);
    } catch (error) {
      console.error(error);
    }
  };

  const isLive = isTodayDateRange(startDate, endDate);
  const effectiveApiRows = useMemo(() => {
    // _envelopeSiteId is null for company-wide pushes, a number for site-scoped pushes.
    const isCompanyWide = wsHierarchyDetails?._envelopeSiteId === null;
    if (!isLive || !wsHierarchyDetails || !isCompanyWide || search) return apiRows;
    const wsContent = wsHierarchyDetails.content || wsHierarchyDetails.data?.content || wsHierarchyDetails;
    const rows = Array.isArray(wsContent) ? wsContent : apiRows;

    if (selectedSite && rows.length > 0) {
      const siteNameTarget = selectedSite.siteName || selectedSite.name;
      const siteIdTarget = selectedSite.siteId;
      const matchingRows = rows.filter((r) =>
        (siteIdTarget && String(r.siteId) === String(siteIdTarget)) ||
        (siteNameTarget && r.siteName === siteNameTarget)
      );
      if (matchingRows.length > 0) return matchingRows;
    }
    return rows;
  }, [apiRows, wsHierarchyDetails, isLive, search, selectedSite]);

  const filteredRows = useMemo(() => {
    if (selectedCharger) {
      // Table shows connectors
      return effectiveApiRows.filter((r) => r.level?.toUpperCase() === "CONNECTOR");
    }

    if (selectedSite) {
      // Table shows chargers
      return effectiveApiRows.filter((r) => r.level?.toUpperCase() === "CHARGER");
    }

    if (selectedCity) {
      // Table shows sites
      return effectiveApiRows.filter((r) => r.level?.toUpperCase() === "SITE");
    }

    if (selectedState) {
      // Table shows cities
      return effectiveApiRows.filter((r) => r.level?.toUpperCase() === "CITY");
    }

    // Initial page
    return effectiveApiRows.filter((r) => r.level?.toUpperCase() === "STATE");
  }, [effectiveApiRows, selectedState, selectedCity, selectedSite, selectedCharger]);

  useEffect(() => {
    fetchHierarchyDetails();
  }, [
    startDate,
    endDate,
    search,
    selectedState,
    selectedCity,
    selectedSite,
    selectedCharger,
    selectedConnector,
  ]);

  return (
    <Box
      sx={{
        bgcolor: "#fff",
        border: "1px solid #E5E7EB",
        borderRadius: 3,
        p: 2,
        height: 400,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Typography fontWeight={700} mb={2}>
        Details
      </Typography>

      {/* Table */}

      <TableContainer
        sx={{
          flex: 1,
          overflow: "auto",
          minHeight: 0,
        }}
      >
        <Table
          stickyHeader
          sx={{
            minWidth: {
              xs: 700,
              md: "100%",
            },
          }}
        >
          <TableHead>
            <TableRow
              sx={{
                bgcolor: "#F8FAFC",
              }}
            >
              {columns.map((head) => (
                <TableCell
                  key={head}
                  sx={{
                    fontWeight: 700,
                    color: "#475569",
                    whiteSpace: "nowrap",
                  }}
                >
                  {head}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredRows
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row) => (
                <TableRow key={row.nodeId} hover>
                  {selectedCharger ? (
                    <>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.connectorId}</TableCell>
                      <TableCell>
                        <Typography
                          fontWeight={600}
                          sx={{
                            fontSize: 16,
                            color:
                              row.status?.toUpperCase() === "CHARGING"
                                ? "#16A34A"
                                : row.status?.toUpperCase() === "AVAILABLE"
                                  ? "#2563EB"
                                  : row.status?.toUpperCase() === "OFFLINE"
                                    ? "#DC2626"
                                    : "#6B7280",
                          }}
                        >
                          {row.status}
                        </Typography>
                      </TableCell>
                      <TableCell>{row.revenue}</TableCell>
                      <TableCell>{row.energyConsumedMwh}</TableCell>
                      <TableCell>{row.avgRevenuePerSession}</TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          {row.growth >= 0 ? (
                            <ArrowUpwardIcon
                              sx={{
                                fontSize: 16,
                                color: "#16A34A",
                              }}
                            />
                          ) : (
                            <ArrowDownwardIcon
                              sx={{
                                fontSize: 16,
                                color: "#DC2626",
                              }}
                            />
                          )}

                          <Typography
                            fontWeight={600}
                            sx={{
                              color: row.growth >= 0 ? "#16A34A" : "#DC2626",
                            }}
                          >
                            {Math.abs(row.growth)}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{row.sessions}</TableCell>
                    </>
                  ) : selectedSite ? (
                    <>
                      <TableCell>
                        <Typography
                          fontWeight={700}
                          sx={{
                            cursor: "pointer",
                            color: "#2563EB",
                            "&:hover": {
                              textDecoration: "underline",
                            },
                          }}
                        >
                          {row.chargerId}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          fontWeight={600}
                          sx={{
                            color:
                              row.status === "CHARGING"
                                ? "#16A34A"
                                : row.status === "AVAILABLE"
                                  ? "#2563EB"
                                  : row.status === "OFFLINE"
                                    ? "#DC2626"
                                    : "#6B7280",
                          }}
                        >
                          {row.status}
                        </Typography>
                      </TableCell>
                      <TableCell>{row.revenue}</TableCell>
                      <TableCell>{row.energyConsumedMwh}</TableCell>
                      <TableCell>{row.sessions}</TableCell>
                      <TableCell>{row.avgRevenuePerSession}</TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          {row.growth >= 0 ? (
                            <ArrowUpwardIcon
                              sx={{
                                fontSize: 16,
                                color: "#16A34A",
                              }}
                            />
                          ) : (
                            <ArrowDownwardIcon
                              sx={{
                                fontSize: 16,
                                color: "#DC2626",
                              }}
                            />
                          )}

                          <Typography
                            fontWeight={600}
                            sx={{
                              color: row.growth >= 0 ? "#16A34A" : "#DC2626",
                            }}
                          >
                            {Math.abs(row.growth)}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{row.connectors}</TableCell>
                    </>
                  ) : selectedCity ? (
                    <>
                      <TableCell>
                        <Typography fontWeight={700} color="#111827">
                          {row.siteName}
                        </Typography>
                      </TableCell>
                      <TableCell>{row.siteId}</TableCell>
                      <TableCell>{row.revenue}</TableCell>
                      <TableCell>{row.energyConsumedMwh}</TableCell>
                      <TableCell>{row.sessions}</TableCell>
                      <TableCell>{row.avgRevenuePerSession}</TableCell>

                      <TableCell>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          {row.growth >= 0 ? (
                            <ArrowUpwardIcon
                              sx={{
                                fontSize: 16,
                                color: "#16A34A",
                              }}
                            />
                          ) : (
                            <ArrowDownwardIcon
                              sx={{
                                fontSize: 16,
                                color: "#DC2626",
                              }}
                            />
                          )}

                          <Typography
                            fontWeight={600}
                            sx={{
                              color: row.growth >= 0 ? "#16A34A" : "#DC2626",
                            }}
                          >
                            {Math.abs(row.growth)}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{row.chargers}</TableCell>
                      <TableCell>{row.connectors}</TableCell>
                    </>
                  ) : selectedState ? (
                    <>
                      <TableCell>
                        <Typography fontWeight={700}>{row.city}</Typography>
                      </TableCell>

                      <TableCell>{row.revenue}</TableCell>
                      <TableCell>{row.energyConsumedMwh}</TableCell>
                      <TableCell>{row.sessions}</TableCell>
                      <TableCell>{row.avgRevenuePerSession}</TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          {row.growth >= 0 ? (
                            <ArrowUpwardIcon
                              sx={{
                                fontSize: 16,
                                color: "#16A34A",
                              }}
                            />
                          ) : (
                            <ArrowDownwardIcon
                              sx={{
                                fontSize: 16,
                                color: "#DC2626",
                              }}
                            />
                          )}

                          <Typography
                            fontWeight={600}
                            sx={{
                              color: row.growth >= 0 ? "#16A34A" : "#DC2626",
                            }}
                          >
                            {Math.abs(row.growth)}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{row.sites ?? row.siteCount}</TableCell>
                      <TableCell>{row.chargers}</TableCell>
                      <TableCell>{row.connectors}</TableCell>
                    </>
                  ) : (
                    <>
                      {/* Initial State Table */}
                      <TableCell>
                        <Typography fontWeight={700}>{row.name}</Typography>
                      </TableCell>

                      <TableCell>{row.revenue}</TableCell>
                      <TableCell>{row.energyConsumedMwh}</TableCell>
                      <TableCell>{row.sessions}</TableCell>
                      <TableCell>{row.avgRevenuePerSession}</TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          {row.growth >= 0 ? (
                            <ArrowUpwardIcon
                              sx={{
                                fontSize: 16,
                                color: "#16A34A",
                              }}
                            />
                          ) : (
                            <ArrowDownwardIcon
                              sx={{
                                fontSize: 16,
                                color: "#DC2626",
                              }}
                            />
                          )}

                          <Typography
                            fontWeight={600}
                            sx={{
                              color: row.growth >= 0 ? "#16A34A" : "#DC2626",
                            }}
                          >
                            {Math.abs(row.growth)}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{row.chargers}</TableCell>
                      <TableCell>{row.connectors}</TableCell>
                    </>
                  )}
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filteredRows.length}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[5, 10]}
        onPageChange={(e, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        sx={{
          flexShrink: 0,
          borderTop: "1px solid #E5E7EB",
          bgcolor: "#fff",

          "& .MuiToolbar-root": {
            minHeight: 40,
            height: 40,
          },
        }}
      />
    </Box>
  );
}
