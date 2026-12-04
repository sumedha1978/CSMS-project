import { Box, Skeleton } from "@mui/material";
import LocationIcon from '@mui/icons-material/LocationOn';
import ChargerIcon from '@mui/icons-material/EvStation';
import AvailableIcon from '@mui/icons-material/CheckCircleOutline';
import ChargingIcon from '@mui/icons-material/FlashOn';
import FaultedIcon from '@mui/icons-material/Warning';
import EnergyIcon from '@mui/icons-material/ElectricBolt';
import { StatsCard } from "../../common";

/**
 * Site Overview Stats Cards Component
 * Displays the key performance indicators from /api/v1/sites/telemetry/overview
 *
 * @param {Object} props.stats - { totalSites, totalChargers, availableNow, occupied, faulted, energyKwh }
 */
export default function SiteOverviewStateCards({ stats, onTotalSitesClick, onTotalChargersClick, onAvailableClick, onOccupiedClick, onFaultedClick, loading = false }) {
  const formatEnergy = (kwh) => {
    if (kwh == null || kwh === 0) return "0 kWh";
    if (kwh >= 1000) return `${(kwh / 1000).toFixed(1)} MWh`;
    return `${kwh.toFixed(1)} kWh`;
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, 1fr)",
          md: "repeat(3, 1fr)",
          lg: "repeat(6, 1fr)",
        },
        gap: { xs: 1.5, md: 2 },
      }}
    >
      <StatsCard
        title="TOTAL SITES"
        value={loading ? <Skeleton width={60} /> : (stats.totalSites ?? 0)}
        icon={<LocationIcon />}
        color="#6366f1"
        iconGradient="linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)"
        onClick={onTotalSitesClick}
        delay={0}
        height={100}
      />
      <StatsCard
        title="TOTAL CHARGERS"
        value={loading ? <Skeleton width={60} /> : (stats.totalChargers ?? 0)}
        icon={<ChargerIcon />}
        color="#2563eb"
        iconGradient="linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)"
        onClick={onTotalChargersClick}
        delay={0}
        height={100}
      />
      <StatsCard
        title="AVAILABLE NOW"
        value={loading ? <Skeleton width={60} /> : (stats.availableNow ?? 0)}
        icon={<AvailableIcon />}
        color="#22c55e"
        iconGradient="linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)"
        onClick={onAvailableClick}
        delay={0}
        height={100}
      />
      <StatsCard
        title="OCCUPIED"
        value={loading ? <Skeleton width={60} /> : (stats.occupied ?? 0)}
        icon={<ChargingIcon />}
        color="#3b82f6"
        iconGradient="linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)"
        onClick={onOccupiedClick}
        delay={0}
        height={100}
      />
      <StatsCard
        title="FAULTED"
        value={loading ? <Skeleton width={60} /> : (stats.faulted ?? 0)}
        icon={<FaultedIcon />}
        color="#ef4444"
        iconGradient="linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)"
        onClick={onFaultedClick}
        delay={0}
        height={100}
      />
      <StatsCard
        title="ENERGY"
        value={loading ? <Skeleton width={80} /> : formatEnergy(stats.energyKwh)}
        icon={<EnergyIcon />}
        color="#8b5cf6"
        iconGradient="linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)"
        delay={0}
        height={100}
      />
    </Box>
  );
}
