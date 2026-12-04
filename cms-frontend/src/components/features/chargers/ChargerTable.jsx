import { useState, Fragment, useMemo } from "react";
import {
  Box, Card, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, CircularProgress,
  IconButton, Tooltip, Collapse, Skeleton, TablePagination, Switch,
  TextField, InputAdornment, Button,
} from "@mui/material";
import ViewIcon from "@mui/icons-material/Visibility";
import ExpandIcon from "@mui/icons-material/ExpandMore";
import CollapseIcon from "@mui/icons-material/ExpandLess";
import SearchIcon from "@mui/icons-material/Search";
import DownloadIcon from "@mui/icons-material/FileDownloadOutlined";
import ConnectorIcon from "@mui/icons-material/Cable";
import EditIcon from "@mui/icons-material/EditOutlined";
import ChargerStateChip from "./ChargerStateChip";
import { formatTimestamp, connectorStatusColors } from "./chargerUtils";
import Icon from '@mdi/react';
import { mdiEvPlugCcs2 } from '@mdi/js';

/**
 * Get health badge color from a health score
 */
const getHealthColor = (score) => {
  if (score >= 90) return { dot: '#22c55e', bg: '#f0fdf4', text: '#166534', border: '#bbf7d0' };
  if (score >= 70) return { dot: '#f59e0b', bg: '#fffbeb', text: '#92400e', border: '#fde68a' };
  return { dot: '#ef4444', bg: '#fef2f2', text: '#991b1b', border: '#fecaca' };
};

export default function ChargerTable({
  chargers,
  connectors = [],
  loading,
  searchQuery = '',
  onSearchChange,
  page,
  rowsPerPage,
  totalElements,
  onPageChange,
  onRowsPerPageChange,
  selectedChargerId,
  showSiteColumn = false,
  onChargerSelect,
  onToggleStatus,
  onExport,
  onRefresh,
  sx = {},
  isNested = false,
  siteHealthMap = {},
  siteNameMap = {},
  filters,
  onEditCharger,
}) {
  const [expandedRowId, setExpandedRowId] = useState(null);

  const toggleRow = (chargerId) => {
    setExpandedRowId((prev) => (prev === chargerId ? null : chargerId));
  };

  const connectorMap = {};
  connectors.forEach((c) => {
    if (!connectorMap[c.chargerId]) connectorMap[c.chargerId] = [];
    connectorMap[c.chargerId].push(c);
  });

  const sortedChargers = useMemo(() => {
    if (!chargers) return [];
    const sorted = [...chargers].sort((a, b) => {
      if (!!a.enabled === !!b.enabled) return 0;
      return a.enabled ? -1 : 1;
    });
    return sorted.map((c) => ({
      ...c,
      formattedHeartbeat: formatTimestamp(c.lastHeartbeat),
    }));
  }, [chargers]);

  const colCount = showSiteColumn ? 12 : 11;

  return (
    <Card
      className="animate-fade-in-up stagger-3"
      sx={{
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        height: {
          xs: "auto",
          sm: "auto",
          md: 550,
          lg: 500,
        },
        ...sx
      }}
    >
      <Box
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 2,
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          flexDirection: { xs: "column", lg: "row" },
          alignItems: { xs: "flex-start", lg: "center" },
          gap: 2,
          flexShrink: 0,
        }}
      >
        <Box>
          <Typography sx={{ fontWeight: 700, color: "#0f172a", fontSize: "1.1rem" }}>
            All Chargers
          </Typography>
          <Typography sx={{ fontSize: "0.8rem", color: "#64748b" }}>
            {totalElements} chargers total
          </Typography>
        </Box>

        {filters ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              width: { xs: "100%", lg: "auto" },
              justifyContent: { xs: "stretch", lg: "flex-end" },
            }}
          >
            {filters}
          </Box>
        ) : (
          (onSearchChange || onExport) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: { xs: '100%', sm: 'auto' } }}>
              {onSearchChange && (
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search by ID, Vendor, Model, Location..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: "#64748b", fontSize: 18 }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    minWidth: { xs: '100%', sm: 340 },
                    maxWidth: 400,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      fontSize: "0.85rem",
                      height: 40,
                      backgroundColor: "#f8fafc",
                      transition: "all 0.2s",
                      "&:hover": { backgroundColor: "#f1f5f9" },
                      "&.Mui-focused": { backgroundColor: "#fff" },
                    },
                  }}
                />
              )}
              {onExport && (
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadIcon sx={{ fontSize: '16px !important' }} />}
                  onClick={(e) => { e.stopPropagation(); onExport(); }}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    borderRadius: '8px',
                    borderColor: '#e2e8f0',
                    color: '#475569',
                    height: 40,
                    px: 2.5,
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: '#2563eb',
                      color: '#2563eb',
                      backgroundColor: '#eff6ff',
                    },
                  }}
                >
                  Export CSV
                </Button>
              )}
            </Box>
          )
        )}
      </Box>

      {/* Table Content */}
      <TableContainer
        sx={{
          width: "100%",
          overflowX: "auto",
          flex: 1,
        }}
      >
        <Table
          sx={{
            minWidth: { xs: 900, md: 1100, lg: 1200 },
            tableLayout: "auto",
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell scope="col" component="th" sx={{ width: 40, minWidth: 40 }}></TableCell>
              <TableCell scope="col" component="th" sx={{ minWidth: 130 }}>Charger ID</TableCell>
              {showSiteColumn && <TableCell scope="col" component="th" sx={{ minWidth: 160 }}>Site</TableCell>}
              <TableCell scope="col" component="th" sx={{ minWidth: 100 }}>Vendor</TableCell>
              <TableCell scope="col" component="th" sx={{ minWidth: 100 }}>Model</TableCell>
              <TableCell scope="col" component="th" sx={{ minWidth: 80 }}>Capacity</TableCell>
              <TableCell scope="col" component="th" sx={{ minWidth: 70 }}>Enabled</TableCell>
              <TableCell scope="col" component="th" sx={{ minWidth: 110 }}>Charger Status</TableCell>
              <TableCell scope="col" component="th" sx={{ minWidth: 110 }}>Connectors</TableCell>
              <TableCell scope="col" component="th" sx={{ minWidth: 120 }}>Last Heartbeat</TableCell>
              <TableCell scope="col" component="th" align="center" sx={{ width: 60, minWidth: 60 }}>Edit</TableCell>
              <TableCell scope="col" component="th" align="center" sx={{ width: 60, minWidth: 60 }}>Logs</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={colCount} align="center" sx={{ py: 8 }}>
                  <CircularProgress size={36} />
                  <Typography sx={{ mt: 1.5, color: "#64748b", fontSize: "0.85rem" }}>
                    Loading chargers...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : sortedChargers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colCount} align="center" sx={{ py: 8, color: "#64748b" }}>
                  No chargers found
                </TableCell>
              </TableRow>
            ) : (
              sortedChargers.map((charger, index) => {
                const chargerConns = (connectorMap[charger.chargerId] || [])
                  .slice()
                  .sort((a, b) => a.connectorId - b.connectorId);
                const isExpanded = expandedRowId === charger.chargerId;
                const siteHealth = siteHealthMap[String(charger.siteId)];
                const siteName = siteNameMap[String(charger.siteId)] || `Site #${charger.siteId}`;
                const healthColors = siteHealth ? getHealthColor(siteHealth.healthScore) : null;

                return (
                  <Fragment key={charger.chargerId}>
                    <TableRow
                      className={`animate-fade-in stagger-${Math.min(index + 1, 8)}`}
                      sx={{
                        cursor: "pointer",
                        backgroundColor: selectedChargerId === charger.chargerId ? "#eff6ff" : "transparent",
                        "&:hover": {
                          backgroundColor: selectedChargerId === charger.chargerId ? "#dbeafe" : "#f8fafc",
                        },
                        transition: "all 0.2s ease",
                        borderLeft: selectedChargerId === charger.chargerId ? "3px solid #2563eb" : "3px solid transparent",
                      }}
                      onClick={() => chargerConns.length > 0 && toggleRow(charger.chargerId)}
                    >
                      <TableCell sx={{ width: 40, px: 1 }}>
                        {chargerConns.length > 0 && (
                          <IconButton aria-label="Expand charger connectors" size="small" sx={{ color: "#64748b" }}>
                            {isExpanded ? <CollapseIcon fontSize="small" /> : <ExpandIcon fontSize="small" />}
                          </IconButton>
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={charger.chargerId}
                          size="small"
                          sx={{
                            backgroundColor: "#eff6ff",
                            color: "#1e40af",
                            fontWeight: 700,
                            fontFamily: '"JetBrains Mono", monospace',
                            fontSize: "0.78rem",
                            height: 20,
                          }}
                        />
                      </TableCell>
                      {showSiteColumn && (
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography sx={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>
                              {siteName}
                            </Typography>
                            {healthColors && siteHealth && (
                              <Chip
                                size="small"
                                label={`${siteHealth.healthScore}%`}
                                sx={{
                                  height: 20,
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  backgroundColor: healthColors.bg,
                                  color: healthColors.text,
                                  border: `1px solid ${healthColors.border}`,
                                  '& .MuiChip-label': { px: 0.8 },
                                }}
                                icon={
                                  <Box
                                    sx={{
                                      width: 6,
                                      height: 6,
                                      borderRadius: '50%',
                                      backgroundColor: healthColors.dot,
                                      ml: 0.5,
                                    }}
                                  />
                                }
                              />
                            )}
                          </Box>
                        </TableCell>
                      )}
                      <TableCell
                        sx={{
                          color: "#334155",
                          fontWeight: 600,
                          fontSize: { xs: "0.72rem", sm: "0.75rem", md: "0.8rem" },
                          whiteSpace: "normal",
                          wordBreak: "break-word",
                          py: 1,
                        }}
                      >
                        {charger.vendor}
                      </TableCell>
                      <TableCell sx={{ color: "#64748b", fontSize: "0.85rem" }}>
                        {charger.model}
                      </TableCell>
                      <TableCell sx={{ color: "#475569", fontSize: "0.82rem", fontWeight: 600 }}>
                        {charger.capacityKw || charger.maxPower ? `${charger.capacityKw || charger.maxPower} kW` : "—"}
                      </TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Switch inputProps={{ 'aria-label': 'Toggle charger status' }}
                          size="small"
                          checked={!!charger.enabled}
                          onChange={(e) => onToggleStatus?.(charger.chargerId, e.target.checked)}
                          sx={{
                            "& .MuiSwitch-switchBase.Mui-checked": {
                              color: "#15803d",
                              "&:hover": { backgroundColor: "rgba(21, 128, 61, 0.08)" },
                            },
                            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                              backgroundColor: "#15803d",
                            },
                          }}
                        />
                        <Typography
                          component="span"
                          sx={{
                            fontSize: "0.75rem",
                            color: charger.enabled ? "#15803d" : "#64748b",
                            fontWeight: 600,
                            ml: 0.5,
                            verticalAlign: "middle",
                          }}
                        >
                          {charger.enabled ? "Enabled" : "Disabled"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <ChargerStateChip state={charger.state} />
                      </TableCell>
                      <TableCell>
                        {chargerConns.length > 0 ? (
                          <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                            {chargerConns.map((conn) => {
                              const s = connectorStatusColors[conn.status];
                              if (!s) {
                                return (
                                  <Skeleton
                                    key={conn.connectorId}
                                    variant="rounded"
                                    width={32}
                                    height={18}
                                    sx={{ borderRadius: 4 }}
                                  />
                                );
                              }
                              return (
                                <Chip
                                  key={conn.connectorId}
                                  label={`#${conn.connectorId}`}
                                  size="small"
                                  sx={{
                                    fontSize: "0.65rem",
                                    fontWeight: 700,
                                    height: 22,
                                    backgroundColor: s.bg,
                                    color: s.color,
                                    border: `1px solid ${s.border}`,
                                  }}
                                />
                              );
                            })}
                          </Box>
                        ) : (
                          <Typography sx={{ color: "#cbd5e1", fontSize: "0.8rem" }}>—</Typography>
                        )}
                      </TableCell>
                      <TableCell sx={{ color: "#64748b", fontSize: "0.82rem" }}>
                        {formatTimestamp(charger.lastHeartbeat || charger.lastUpdated || charger.updatedAt || charger.timestamp) || "—"}
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Edit Charger">
                          <IconButton aria-label="edit charger"
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditCharger?.(charger);
                            }}
                            sx={{
                              color: '#64748b',
                              transition: 'all 0.2s ease',
                              '&:hover': {
                                color: '#f59e0b',
                                backgroundColor: '#fffbeb',
                              },
                            }}
                          >
                            <EditIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Stream OCPP Logs">
                          <IconButton aria-label="Stream OCPP logs"
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              onChargerSelect?.(charger.chargerId);
                            }}
                            sx={{
                              color: selectedChargerId === charger.chargerId ? "#2563eb" : "#64748b",
                              transition: "all 0.2s ease",
                              "&:hover": {
                                color: "#2563eb",
                                backgroundColor: "#eff6ff",
                              },
                            }}
                          >
                            <ViewIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>

                    {/* Expandable connector detail row */}
                    {chargerConns.length > 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={colCount}
                          sx={{
                            py: 0,
                            px: 0,
                            border: isExpanded ? undefined : "none",
                          }}
                        >
                          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                            <Box
                              sx={{
                                mx: 1,
                                my: 0.5,
                                p: 1.2,
                                backgroundColor: "#f8fafc",
                                borderRadius: 2,
                                border: "1px solid #e2e8f0",
                              }}
                            >
                              <Box display="flex" alignItems="center" gap={1.5} mb={1.5}>
                                <ConnectorIcon sx={{ fontSize: 18, color: "#2563eb" }} />
                                <Typography sx={{ fontWeight: 700, fontSize: '0.82rem', color: '#334155' }}>
                                  Connector Details — {charger.chargerId}
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  display: "grid",
                                  gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                                  gap: 1.5,
                                }}
                              >
                                {chargerConns.map((conn) => {
                                  const s = connectorStatusColors[conn.status];
                                  if (!s) {
                                    return (
                                      <Box
                                        key={conn.connectorId}
                                        sx={{
                                          p: 1.2,
                                          borderRadius: 2,
                                          backgroundColor: "#fff",
                                          border: "1px solid #e2e8f0",
                                        }}
                                      >
                                        <Skeleton variant="rounded" width="100%" height={40} />
                                      </Box>
                                    );
                                  }
                                  return (
                                    <Box
                                      key={conn.connectorId}
                                      sx={{
                                        p: 2,
                                        borderRadius: 2,
                                        backgroundColor: "#fff",
                                        border: `1px solid ${s.border}`,
                                        transition: "all 0.2s ease",
                                        "&:hover": { boxShadow: "0 2px 8px rgba(0,0,0,0.06)" },
                                      }}
                                    >
                                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                        <Typography sx={{ fontWeight: 700, fontSize: "0.85rem", color: "#0f172a" }}>
                                          Connector #{conn.connectorId}
                                        </Typography>
                                        <Chip
                                          label={conn.status}
                                          size="small"
                                          sx={{
                                            fontWeight: 700,
                                            fontSize: "0.7rem",
                                            height: 24,
                                            backgroundColor: s.bg,
                                            color: s.color,
                                            border: `1px solid ${s.border}`,
                                          }}
                                        />
                                      </Box>
                                      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                                        <Box display="flex" justifyContent="space-between">
                                          <Typography sx={{ fontSize: "0.75rem", color: "#64748b" }}>
                                            Error Code
                                          </Typography>
                                          <Typography
                                            sx={{
                                              fontSize: "0.75rem",
                                              fontWeight: 600,
                                              color: conn.errorCode === "NoError" ? "#16a34a" : "#dc2626",
                                            }}
                                          >
                                            {conn.errorCode || "—"}
                                          </Typography>
                                        </Box>
                                        {conn.vendorErrorCode && (
                                          <Box display="flex" justifyContent="space-between">
                                            <Typography sx={{ fontSize: "0.75rem", color: "#64748b" }}>
                                              Vendor Error
                                            </Typography>
                                            <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: "#dc2626" }}>
                                              {conn.vendorErrorCode}
                                            </Typography>
                                          </Box>
                                        )}
                                        {conn.connectorType && (
                                          <Box display="flex" justifyContent="space-between">
                                            <Typography sx={{ fontSize: "0.75rem", color: "#64748b" }}>
                                              Type
                                            </Typography>
                                            <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: "#334155" }}>
                                              {conn.connectorType}
                                            </Typography>
                                          </Box>
                                        )}
                                        <Box display="flex" justifyContent="space-between">
                                          <Typography sx={{ fontSize: "0.75rem", color: "#64748b" }}>
                                            Last Update
                                          </Typography>
                                          <Typography sx={{ fontSize: "0.75rem", fontWeight: 500, color: "#64748b" }}>
                                            {formatTimestamp(conn.lastStatusUpdate)}
                                          </Typography>
                                        </Box>
                                      </Box>
                                    </Box>
                                  );
                                })}
                              </Box>
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={totalElements}
        page={page}
        onPageChange={(e, newPage) => onPageChange(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => onRowsPerPageChange(parseInt(e.target.value, 10))}
        rowsPerPageOptions={[5, 10, 25, 50]}
        sx={{
          borderTop: "1px solid #e2e8f0",
          "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
            fontSize: "0.8rem",
            color: "#475569",
          },
          "& .MuiTablePagination-toolbar": { minHeight: 60 },
        }}
      />
    </Card>
  );
}