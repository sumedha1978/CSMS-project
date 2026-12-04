import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  LinearProgress,
  Typography,
  Box,
  TextField,
  TablePagination,
  FormControl,
  Select,
  MenuItem,
} from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

/**
 * Maps API status to MUI chip color
 */
const getStatusColor = (status) => {
  switch (status?.toUpperCase()) {
    case "HEALTHY":
    case "OPERATIONAL":
    case "ACTIVE":
      return "success";
    case "WARNING":
    case "DEGRADED":
    case "MAINTENANCE":
      return "warning";
    case "CRITICAL":
    case "FAULTED":
      return "error";
    case "INACTIVE":
      return "default";
    default:
      return "default";
  }
};

// Static styles to avoid recreation and garbage collection
const CONTAINER_STYLE = {
  p: { xs: 1.5, sm: 2, md: 0.5 },
  borderRadius: 2,
  width: "100%",
  backgroundColor: "#fff",
  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  overflow: "hidden",
  height: { xs: "auto", lg: 460 },
  display: "flex",
  flexDirection: "column",
};

const HEADER_STYLE = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  p: { xs: 2, sm: 2.5, md: 2 },
  pb: 1,
  borderBottom: "1px solid #f1f5f9",
  backgroundColor: "#fff",
  zIndex: 2,
  flexShrink: 0,
  flexDirection: { xs: "column", sm: "row" },
  gap: { xs: 1.5, sm: 0 },
};

const FILTER_BOX_STYLE = {
  display: 'flex',
  gap: 1.5,
  alignItems: 'center',
  width: { xs: "100%", sm: "auto" },
  justifyContent: { xs: "space-between", sm: "flex-end" }
};

const SEARCH_BOX_STYLE = {
  display: "flex",
  alignItems: "center",
  backgroundColor: "#f1f5f9",
  borderRadius: "10px",
  px: 2,
  height: 38,
  width: { xs: 180, sm: 240, md: 280 },
  border: "1px solid transparent",
  transition: "all 0.25s ease",
  "&:focus-within": {
    backgroundColor: "#fff",
    borderColor: "#2563eb",
    boxShadow: "0 0 0 3px rgba(37, 99, 235, 0.1)",
  },
};

const TABLE_BOX_STYLE = {
  flex: { xs: "none", lg: 1 },
  minHeight: 0,
  width: "100%",
  overflowX: "auto",
  overflowY: { xs: "visible", lg: "auto" },
  WebkitOverflowScrolling: "touch",
};

const ROW_STYLE = {
  height: 72,
  "&:last-child td, &:last-child th": { border: 0 },
};

const SITE_NAME_CELL_STYLE = {
  py: 2,
  whiteSpace: "nowrap",
  cursor: "pointer",
  "&:hover": {
    textDecoration: "underline",
    opacity: 0.85,
  },
};

const AVAILABLE_TEXT_STYLE = {
  color: "#15803d", // Darker green for WCAG contrast compliance
  fontWeight: 600
};

const OCCUPIED_TEXT_STYLE = {
  color: "#f59e0b",
  fontWeight: 600
};

const FAULTED_TEXT_STYLE = {
  color: "#dc2626",
  fontWeight: 600
};

const OFFLINE_TEXT_STYLE = {
  color: "#64748b",
  fontWeight: 600
};

const SiteInfrastructureRow = React.memo(({ site, onSiteClick }) => {
  const statusColor = getStatusColor(site.status);
  const occupancy = site.occupancyPercentage ?? 0;

  return (
    <TableRow sx={ROW_STYLE}>
      {/* Site Name */}
      <TableCell sx={SITE_NAME_CELL_STYLE} onClick={() => onSiteClick(site)}>
        <Typography variant="body2" fontWeight="bold" color="primary">
          {site.siteName}
        </Typography>
      </TableCell>

      {/* Status */}
      <TableCell sx={{ py: 2, whiteSpace: "nowrap" }}>
        <Chip
          label={site.status}
          color={statusColor}
          size="small"
          sx={{ fontWeight: 600, fontSize: "0.75rem" }}
        />
      </TableCell>

      {/* Total Chargers */}
      <TableCell sx={{ py: 2 }}>
        <Typography variant="body2" fontWeight={600}>
          {site.totalChargers}
        </Typography>
      </TableCell>

      {/* Available */}
      <TableCell sx={{ py: 2 }}>
        <Typography variant="body2" sx={AVAILABLE_TEXT_STYLE}>
          {site.available}
        </Typography>
      </TableCell>

      {/* Occupied */}
      <TableCell sx={{ py: 2 }}>
        <Typography variant="body2" sx={OCCUPIED_TEXT_STYLE}>
          {site.occupied}
        </Typography>
      </TableCell>

      {/* Faulted */}
      <TableCell sx={{ py: 2 }}>
        <Typography variant="body2" sx={FAULTED_TEXT_STYLE}>
          {site.faulted}
        </Typography>
      </TableCell>

      {/* Offline */}
      <TableCell sx={{ py: 2 }}>
        <Typography variant="body2" sx={OFFLINE_TEXT_STYLE}>
          {typeof site.offline === 'number'
            ? Math.round(site.offline)
            : (String(site.offline || 0).includes('%')
              ? Math.round(parseFloat(site.offline))
              : (site.offline || 0))}
        </Typography>
      </TableCell>

      {/* Uptime */}
      <TableCell sx={{ py: 2, whiteSpace: "nowrap" }}>
        <Typography variant="body2">
          {(site.uptimePercentage ?? 0).toFixed(1)}%
        </Typography>
      </TableCell>

      {/* Occupancy */}
      <TableCell sx={{ minWidth: 120, py: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
          <Typography variant="caption" sx={{ fontWeight: 600 }}>
            {occupancy.toFixed(0)}%
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={Math.min(occupancy, 100)}
          color={statusColor}
          sx={{ height: 4, borderRadius: 2 }}
        />
      </TableCell>

      {/* Revenue */}
      <TableCell sx={{ py: 2, whiteSpace: "nowrap" }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          ₹
          {(site.revenue ?? 0).toLocaleString("en-IN", {
            maximumFractionDigits: 0,
          })}
        </Typography>
      </TableCell>
    </TableRow>
  );
});

/**
 * SiteInfrastructureTable
 * Renders infrastructure breakdown from GET /api/v1/sites/telemetry/infrastructure
 *
 * @param {Array} props.infrastructure - Array of site infrastructure objects from the API
 * Each item: { siteId, siteName, status, totalChargers, available, occupied, faulted, offline,
 *              uptimePercentage, occupancyPercentage, healthScore, revenue }
 */
const SiteInfrastructureTable = ({
  infrastructure = [],
  loading = false,
  searchQuery = "",
  onSearchChange,
  statusFilter = "all",
  onStatusFilterChange,
  page = 1,
  rowsPerPage = 10,
  totalElements = 0,
  onPageChange,
  onRowsPerPageChange,
}) => {
  const navigate = useNavigate();

  const handleSiteClick = React.useCallback((site) => {
    navigate(`/sites/${site.siteId}`);
  }, [navigate]);

  return (
    <Box sx={CONTAINER_STYLE}>
      {/* FIXED CARD HEADER */}
      <Box sx={HEADER_STYLE}>
        <Typography variant="body1" sx={{ fontWeight: 700, width: { xs: "100%", sm: "auto" } }}>
          Site Infrastructure
        </Typography>

        <Box sx={FILTER_BOX_STYLE}>
          {onStatusFilterChange && (
            <FormControl
              size="small"
              sx={{
                minWidth: 140,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  height: 38,
                  backgroundColor: '#f1f5f9',
                  border: '1px solid transparent',
                  transition: 'all 0.25s ease',
                  '& fieldset': { border: 'none' },
                  '&:hover': {
                    backgroundColor: '#e2e8f0',
                  },
                  '&.Mui-focused': {
                    backgroundColor: '#fff',
                    borderColor: '#2563eb',
                    boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)',
                  },
                },
                '& .MuiSelect-select': {
                  py: 0,
                  pl: 1.8,
                  pr: '36px !important',
                  display: 'flex',
                  alignItems: 'center',
                  height: '100%',
                  color: statusFilter === 'all' ? '#64748b' : '#0f172a',
                  fontWeight: statusFilter === 'all' ? 500 : 600,
                },
                '& .MuiSelect-icon': {
                  color: '#64748b',
                  right: '10px',
                  transition: 'transform 0.2s ease',
                },
                '& .MuiSelect-iconOpen': {
                  transform: 'rotate(180deg)',
                }
              }}
            >
              <Select inputProps={{ 'aria-label': 'Select option' }}
                value={statusFilter || 'all'}
                onChange={(e) => onStatusFilterChange(e.target.value)}
                displayEmpty
                IconComponent={KeyboardArrowDownIcon}
                renderValue={(selected) => {
                  if (selected === 'all') {
                    return 'All Statuses';
                  }
                  return selected.charAt(0) + selected.slice(1).toLowerCase();
                }}
              >
                <MenuItem value="all" sx={{ fontSize: '0.85rem' }}>All Statuses</MenuItem>
                <MenuItem value="ACTIVE" sx={{ fontSize: '0.85rem' }}>Active</MenuItem>
                <MenuItem value="MAINTENANCE" sx={{ fontSize: '0.85rem' }}>Maintenance</MenuItem>
                <MenuItem value="INACTIVE" sx={{ fontSize: '0.85rem' }}>Inactive</MenuItem>
              </Select>
            </FormControl>
          )}

          {onSearchChange && (
            <Box sx={SEARCH_BOX_STYLE}>
              <SearchIcon sx={{ color: "#64748b", fontSize: 18, mr: 0.8 }} />
              <TextField
                variant="standard"
                placeholder="Search sites..."
                size="small"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                InputProps={{ disableUnderline: true }}
                sx={{
                  flex: 1,
                  "& .MuiInputBase-input": {
                    fontSize: "0.82rem",
                    padding: "4px 0",
                    color: "#0f172a",
                  },
                }}
              />
            </Box>
          )}
        </Box>
      </Box>

      {loading && <LinearProgress sx={{ width: "100%" }} />}

      <Box sx={TABLE_BOX_STYLE}>
        {loading && infrastructure.length === 0 ? (
          <Box
            sx={{
              py: 8,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <LinearProgress sx={{ width: "50%" }} />
          </Box>
        ) : infrastructure.length === 0 ? (
          <Box sx={{ py: 4, textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              No infrastructure data available
            </Typography>
          </Box>
        ) : (
          <Table sx={{ minWidth: { xs: 800, md: 1000 } }}>
            <TableHead sx={{ backgroundColor: "#f8fafc" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, py: 2 }}>Site Name</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 2 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 2 }}>Total</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 2 }}>Available</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 2 }}>Occupied</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 2 }}>Faulted</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 2 }}>Offline</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 2 }}>Uptime</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 2 }}>Occupancy</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 2 }}>Revenue</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {infrastructure.map((site) => (
                <SiteInfrastructureRow
                  key={site.siteId}
                  site={site}
                  onSiteClick={handleSiteClick}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </Box>

      {onPageChange && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25, 50]}
          component="div"
          count={totalElements}
          rowsPerPage={rowsPerPage}
          page={page - 1}
          onPageChange={(e, newPage) => onPageChange(newPage + 1)}
          onRowsPerPageChange={(e) =>
            onRowsPerPageChange(parseInt(e.target.value, 10))
          }
          sx={{
            borderTop: "1px solid #e2e8f0",
            flexShrink: 0,

            "& .MuiTablePagination-toolbar": {
              minHeight: 48,
              padding: "0 8px",
              display: "flex",
              alignItems: "center",
              flexWrap: "nowrap",
            },

            "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
            {
              margin: 0,
              fontSize: "0.78rem",
              color: "#64748b",
            },

            "& .MuiTablePagination-select": {
              paddingTop: 0,
              paddingBottom: 0,
              fontSize: "0.78rem",
            },

            "& .MuiTablePagination-actions": {
              marginLeft: "4px",
            },

            "& .MuiIconButton-root": {
              padding: "4px",
            },
          }}
        />
      )}
    </Box>
  );
};

export default SiteInfrastructureTable;
