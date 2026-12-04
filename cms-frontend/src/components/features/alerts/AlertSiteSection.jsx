import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Collapse,
  CircularProgress,
  Chip,
  Skeleton,
  TextField,
} from "@mui/material";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

import alertService from "../../../services/alerts/alertService";
import { handleApiError } from "../../../utils/errorHandler";
import AlertChargerTable from "./AlertChargerTable";

function SiteRow({ site, onResolve, resolvedAlertSignal }) {
  const [open, setOpen] = useState(false);
  const [chargers, setChargers] = useState([]);
  const [fetchingChargers, setFetchingChargers] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  const addressLine = site.address?.addressLine || "";
  const city = site.address?.city || "";
  const locationString =
    addressLine && city
      ? `${addressLine}, ${city}`
      : addressLine || city || "N/A";
  const siteStatus = site.status || "";

  useEffect(() => {
    if (resolvedAlertSignal && chargers.length > 0) {
      setChargers((prevChargers) =>
        prevChargers.map((charger) => {
          if (charger.chargerId === resolvedAlertSignal.chargerId) {
            return {
              ...charger,
              criticalCount:
                resolvedAlertSignal.severity === "CRITICAL"
                  ? Math.max(0, charger.criticalCount - 1)
                  : charger.criticalCount,
              warningCount:
                resolvedAlertSignal.severity === "WARNING"
                  ? Math.max(0, charger.warningCount - 1)
                  : charger.warningCount,
              resolvedCount: (charger.resolvedCount || 0) + 1,
              activeCount: Math.max(0, (charger.activeCount || 0) - 1),
            };
          }
          return charger;
        }),
      );
    }
  }, [resolvedAlertSignal]);

  const handleRowToggle = async () => {
    const nextOpenState = !open;
    setOpen(nextOpenState);

    if (nextOpenState && !hasLoaded) {
      setFetchingChargers(true);
      try {
        const resData = await alertService.getChargerBySite(site.id);
        setChargers(resData?.chargers || []);
        setHasLoaded(true);
      } catch (error) {
        handleApiError(error, "Failed to load chargers");
      } finally {
        setFetchingChargers(false);
      }
    }
  };

  return (
    <>
      <TableRow
        onClick={handleRowToggle}
        sx={{ "&:hover": { backgroundColor: "#f8fafc" } }}
      >
        <TableCell align="center" width="5%">
          <IconButton aria-label="action"  size="small" onClick={handleRowToggle}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell align="left" width="20%" sx={{ fontWeight: 600 }}>
          {site.siteName || "N/A"}
        </TableCell>
        <TableCell align="center" width="15%">
          <Chip
            label={site.status || "UNKNOWN"}
            size="small"
            sx={{
              backgroundColor: siteStatus === "ACTIVE" ? "#dcfce7" : "#fee2e2",
              color: siteStatus === "ACTIVE" ? "#15803d" : "#991b1b",
              fontWeight: 700,
            }}
          />
        </TableCell>
        <TableCell align="center" width="15%">
          <Chip
            label={site.siteType || ""}
            size="small"
            sx={{ backgroundColor: "#f1f5f9", fontWeight: 600 }}
          />
        </TableCell>
        <TableCell align="center" width="15%">
          {site.siteCode || "N/A"}
        </TableCell>
        <TableCell align="center" width="30%">
          {locationString}
        </TableCell>
      </TableRow>

      <TableRow>
        <TableCell colSpan={6} sx={{ p: 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box
              sx={{
                py: 2,
                px: 3,
                backgroundColor: "#f9fafb",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              {fetchingChargers ? (
                <Skeleton
                  variant="rectangular"
                  height={100}
                  sx={{ borderRadius: 2 }}
                />
              ) : (
                <AlertChargerTable
                  siteid={site.id}
                  chargers={chargers}
                  onResolve={onResolve}
                  resolvedAlertSignal={resolvedAlertSignal}
                />
              )}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}
export default function AlertSiteSection({
  sites,
  loading,
  onResolve,
  resolvedAlertSignal,
}) {
  const [searchTerm, setSearchTerm] = useState("");

  // This part is perfect!
  const filteredSites = sites.filter((site) =>
    `${site.siteName} ${site.siteCode} ${site.address?.city} ${site.address?.addressLine}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase()),
  );

  return (
    <Box sx={{ p: 1.5 }}>
      <TableContainer
        component={Paper}
        sx={{
          boxShadow: "none",
          border: "1px solid #e2e8f0",
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        {/* Header + Search */}
        <Box
          sx={{
            p: 1.5,
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.5,
            justifyContent: "space-between",
            alignItems: { xs: "stretch", sm: "center" },
            backgroundColor: "#fff",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1rem", color: "#0f172a" }}>
            All Sites Alerts
          </Typography>
          <TextField
            size="small"
            placeholder="Search sites..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{
              width: { xs: "100%", sm: 260 },
              "& .MuiOutlinedInput-root": {
                height: 34,
                fontSize: "0.85rem",
                borderRadius: 2,
                backgroundColor: "#f8fafc",
              },
            }}
          />
        </Box>
        <Table size="small">
          <TableHead sx={{ backgroundColor: "#f8fafc" }}>
            <TableRow>
              <TableCell align="center" width="5%" />
              <TableCell align="left" width="20%" sx={{ fontWeight: 700 }}>Site Name</TableCell>
              <TableCell align="center" width="15%" sx={{ fontWeight: 700 }}>Status</TableCell>
              <TableCell align="center" width="15%" sx={{ fontWeight: 700 }}>Type</TableCell>
              <TableCell align="center" width="15%" sx={{ fontWeight: 700 }}>Site Code</TableCell>
              <TableCell align="center" width="30%" sx={{ fontWeight: 700 }}>Location</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) : (
              // Fixed: Now mapping over filteredSites instead of sites
              filteredSites.map((site) => ( 
                <SiteRow
                  key={site.id}
                  site={site}
                  onResolve={onResolve}
                  resolvedAlertSignal={resolvedAlertSignal}
                />
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}