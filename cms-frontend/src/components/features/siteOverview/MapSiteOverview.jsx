import React, { useEffect, useMemo } from "react";
import { Box, Skeleton, Stack, Typography } from "@mui/material";
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from "react-leaflet";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import EvStationIcon from "@mui/icons-material/EvStation";
import ReactDOMServer from "react-dom/server";

// Helper component to fix Leaflet size issues in Dialogs
const MapUpdater = () => {
  const map = useMap();
  useEffect(() => {
    if (map) {
      // Immediate invalidate
      map.invalidateSize();
      // Delayed invalidate to catch Dialog animation end
      const timer = setTimeout(() => {
        map.invalidateSize();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [map]);
  return null;
};

const operationalIcon = new L.DivIcon({
  html: ReactDOMServer.renderToString(
    <EvStationIcon style={{ fill: "#0c973f", fontSize: 32 }} />,
  ),
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});
const faultedIcon = new L.DivIcon({
  html: ReactDOMServer.renderToString(
    <EvStationIcon style={{ fill: "#f53c0e", fontSize: 32 }} />,
  ),
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});
const offlineIcon = new L.DivIcon({
  html: ReactDOMServer.renderToString(
    <EvStationIcon style={{ fill: "#64748b", fontSize: 32 }} />,
  ),
  className: "",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

/**
 * MapSiteOverview
 * Renders charger locations from GET /api/v1/sites/telemetry/distribution
 *
 * @param {Array} props.distribution - Array from API:
 *   [{ siteId, siteName, chargerId, latitude, longitude, chargerState }]
 */
const MapSiteOverview = ({ distribution = [], sites = [], infrastructure = [], loading = false }) => {
  const navigate = useNavigate();
  // Group chargers by siteId to create site-level markers
  const siteMarkers = useMemo(() => {
    const siteMap = {};
    const items = Array.isArray(distribution) ? distribution : [];

    items.forEach((item) => {
      if (item.latitude == null || item.longitude == null) return;

      const key = item.siteId;
      if (!siteMap[key]) {
        siteMap[key] = {
          siteId: item.siteId,
          name: item.siteName || "Unknown Site",
          lat: Number(item.latitude),
          lng: Number(item.longitude),
          chargers: [],
          states: {},
        };
      }
      if (item.chargerId && item.chargerId !== 'LOCATION') {
        siteMap[key].chargers.push(item.chargerId);
        const state = item.chargerState || "UNKNOWN";
        siteMap[key].states[state] = (siteMap[key].states[state] || 0) + 1;
      }
    });

    return Object.values(siteMap).map((site) => {
      // Find the site object in the `infrastructure` telemetry or `sites` prop
      const matchedInfra = infrastructure.find((inf) => inf.siteId === site.siteId);
      const matchedSite = sites.find((s) => s.id === site.siteId);

      const hasFaulted = site.states["FAULTED"] > 0 || site.states["PARTIALLY_FAULTED"] > 0;
      const allOffline = site.states["OFFLINE"] === site.chargers.length && site.chargers.length > 0;

      let status = "operational";

      if (matchedInfra && matchedInfra.status) {
        const infraStatus = matchedInfra.status.toUpperCase();
        if (["CRITICAL", "FAULTED", "WARNING", "DEGRADED", "MAINTENANCE"].includes(infraStatus)) {
          status = "issue";
        } else if (["INACTIVE", "OFFLINE"].includes(infraStatus)) {
          status = "offline";
        } else {
          // If ACTIVE or HEALTHY, check live charger states as fallback/validation
          status = hasFaulted ? "issue" : allOffline ? "offline" : "operational";
        }
      } else if (matchedSite && matchedSite.status) {
        const siteStatus = String(matchedSite?.status || "").toUpperCase();
        if (siteStatus === "MAINTENANCE") {
          status = "issue";
        } else if (siteStatus === "INACTIVE") {
          status = "offline";
        } else { // ACTIVE
          status = hasFaulted ? "issue" : allOffline ? "offline" : "operational";
        }
      } else {
        // Fall back to original charger-based logic
        const hasFaulted = site.states["FAULTED"] > 0 || site.states["PARTIALLY_FAULTED"] > 0;
        const allOffline =
          site.states["OFFLINE"] === site.chargers.length && site.chargers.length > 0;
        status = hasFaulted ? "maintenance" : allOffline ? "offline" : "operational";
      }

      return { ...site, status };
    });
  }, [distribution, sites, infrastructure]);

  // Calculate map center from marker positions
  const mapCenter = useMemo(() => {
    if (siteMarkers.length === 0) return [20.5937, 78.9629]; // Default: India center
    const avgLat = siteMarkers.reduce((sum, s) => sum + s.lat, 0) / siteMarkers.length;
    const avgLng = siteMarkers.reduce((sum, s) => sum + s.lng, 0) / siteMarkers.length;
    return [avgLat, avgLng];
  }, [siteMarkers]);

  const getMarkerIcon = (status) => {
    if (status === "maintenance") return faultedIcon;
    if (status === "offline") return offlineIcon;
    return operationalIcon;
  };

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2, md: 3 },
        borderRadius: 3,
        width: "100%",
        backgroundColor: "#fff",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        overflow: "hidden",
        height: { xs: 320, sm: 400, md: 500, lg: 516 },
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
          mb: 2,
        }}
      >
        <Typography variant="body1" sx={{ fontWeight: 700 }}>
          Site Distribution
        </Typography>
        <Stack direction="row" spacing={2} flexWrap="wrap">
          {[
            { label: "Operational", color: "#16a34a" },
            { label: "Maintenance", color: "#f53c0e" },
            { label: "Offline", color: "#64748b" },
          ].map((legend) => (
            <Stack key={legend.label} direction="row" alignItems="center" spacing={0.5}>
              <EvStationIcon sx={{ fontSize: 18, color: legend.color }} />
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontWeight: 600 }}
              >
                {legend.label}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      {loading ? (
        <Skeleton
          variant="rounded"
          height="calc(100% - 48px)"
          sx={{ bgcolor: "rgba(0,0,0,0.04)", borderRadius: "12px" }}
        />
      ) : siteMarkers.length === 0 ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "calc(100% - 48px)",
          }}
        >
          <Typography variant="body2" color="text.secondary">
            No site distribution data available
          </Typography>
        </Box>
      ) : (
        <MapContainer
          center={mapCenter}
          zoom={siteMarkers.length === 1 ? 12 : 5}
          style={{
            height: "calc(100% - 48px)",
            width: "100%",
            borderRadius: "12px",
          }}
        >
          <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
          <MapUpdater center={mapCenter} />
          {siteMarkers.map((site) => (
            <Marker
              key={site.siteId}
              position={[site.lat, site.lng]}
              icon={getMarkerIcon(site.status)}
              eventHandlers={{
                click: () => navigate(`/sites/${site.siteId}`),
              }}
            >
              <Tooltip direction="top" offset={[0, -20]} opacity={1}>
                <div style={{ fontSize: "0.75rem", lineHeight: "1.4" }}>
                  <strong style={{ fontSize: "0.8rem" }}>{site.name}</strong>
                  <br />
                  <span>{site.chargers.length} charger(s)</span>
                  <br />
                  {Object.entries(site.states).map(([state, count]) => (
                    <span key={state} style={{ display: "block" }}>
                      {state}: {count}
                    </span>
                  ))}
                </div>
              </Tooltip>
            </Marker>
          ))}
        </MapContainer>
      )}
    </Box>
  );
};

export default MapSiteOverview;
