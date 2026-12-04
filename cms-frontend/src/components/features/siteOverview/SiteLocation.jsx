import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  CircularProgress,
} from "@mui/material";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate, useLocation } from "react-router-dom";
import siteOverviewService from "../../../services/sites/siteOverviewService";

const MapSiteOverview = React.lazy(() => import("./MapSiteOverview"));

const SiteLocation = ({ site: siteProp, sx = {} }) => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [distribution, setDistribution] = useState([]);
  const [sites, setSites] = useState([]);

  const site = siteProp || state?.site;

  const handleOpenMap = async () => {
    setOpen(true);
    setLoading(true);
    try {
      const distData = await siteOverviewService.getDistribution().catch(() => []);
      
      const currentId = String(site?.id);
      // Filter distribution to only include this site's chargers
      let siteDist = Array.isArray(distData) 
        ? distData.filter(d => d && String(d.siteId) === currentId)
        : [];
      
      // Extract coordinates from site object - check multiple possible locations
      const lat = site?.latitude || site?.address?.latitude || (typeof site?.address === 'object' ? site.address.latitude : null);
      const lng = site?.longitude || site?.address?.longitude || (typeof site?.address === 'object' ? site.address.longitude : null);

      // If no chargers found in distribution, use site's own lat/lng to show at least one marker
      if (siteDist.length === 0 && lat != null && lng != null) {
        siteDist = [{
          siteId: site.id,
          siteName: site.name,
          latitude: Number(lat),
          longitude: Number(lng),
          chargerId: 'LOCATION',
          chargerState: 'UNKNOWN'
        }];
      }
      
      setDistribution(siteDist);
      
      // Pass the single current site as the sites array to MapSiteOverview
      setSites([site]);
    } catch (error) {
      console.error("Failed to fetch map data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <Card
        sx={{
          p: { xs: 2, sm: 0.5 },
          borderRadius: 3,
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "translateY(-2px)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
          },
          ...sx,
        }}
      >
        <CardContent
          sx={{
            p: { xs: 2, sm: 2, md: 2 },
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
          }}
        >
          <Typography variant="body1" fontWeight={700} mb={0.5} >
            Site Location
          </Typography>

          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              backgroundColor: "#f8fafc",
              border: "1px solid #e5e7eb",
              textAlign: "center",
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'stretch',
            }}
          >
            <Box sx={{ mb: 1 }}>
              <LocationOnIcon color="primary" sx={{ fontSize: 48 }} />
            </Box>

            <Typography fontWeight={700}>{site?.name}</Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.5 }}>
              {site?.address}
            </Typography>

            <Button
              sx={{ mt: 'auto' }}
              variant="outlined"
              fullWidth
              onClick={handleOpenMap}
            >
              View on Map
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight="bold">
            Site Map: {site?.name}
          </Typography>
          <IconButton
            aria-label="close"
            onClick={handleClose}
            sx={{
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
              <CircularProgress />
            </Box>
          ) : (
            <React.Suspense fallback={
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
                <CircularProgress />
              </Box>
            }>
              <MapSiteOverview 
                distribution={distribution} 
                sites={sites} 
                sx={{ 
                  boxShadow: 'none', 
                  p: 2, 
                  height: '400px',
                  width: '100%',
                  backgroundColor: 'transparent'
                }}
              />
            </React.Suspense>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SiteLocation;
