import { Box, Skeleton } from '@mui/material';
import ChargerIcon from '@mui/icons-material/EvStation';
import PowerIcon from '@mui/icons-material/Power';
import RevenueIcon from '@mui/icons-material/AttachMoney';
import EnergyIcon from '@mui/icons-material/Bolt';
import AlertIcon from '@mui/icons-material/ErrorOutline';
import { StatsCard } from '../../common';

/**
 * The 5 KPI stat cards shown at the top of the Site Detail page.
 */
export default function SiteDetailKPICards({
    totalChargers,
    activeCharging,
    revenue,
    totalEnergyUsed,
    activeAlerts,
    activeFaulted,
    onCardClick,
    loading = false,
}) {
    const alertCount = activeAlerts ?? activeFaulted ?? 0;
    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                    md: 'repeat(auto-fit, minmax(240px, 1fr))',
                },
                gap: { xs: 1.5, md: 2 },
            }}
        >
            <StatsCard
                title="Total Chargers"
                value={loading ? <Skeleton width={60} /> : String(totalChargers)}
                icon={<ChargerIcon />}
                color="#eab308"
                iconGradient="linear-gradient(135deg, #fefce8 0%, #fef9c3 100%)"
                delay={0}
                onClick={onCardClick ? () => onCardClick('total') : undefined}
                 height={100}
            />
            <StatsCard
                title="Active Sessions"
                value={loading ? <Skeleton width={60} /> : String(activeCharging)}
                icon={<PowerIcon />}
                color="#22c55e"
                iconGradient="linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)"
                delay={1}
                 height={100}
            />
            <StatsCard
                title="Revenue"
                value={loading ? <Skeleton width={60} /> : revenue}
                icon={<RevenueIcon />}
                color="#3b82f6"
                iconGradient="linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)"
                delay={2}
                 height={100}
            />
            <StatsCard
                title="Energy Used"
                value={loading ? <Skeleton width={60} /> : `${totalEnergyUsed.toLocaleString()} kWh`}
                icon={<EnergyIcon />}
                color="#8b5cf6"
                iconGradient="linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)"
                delay={3}
                 height={100}
            />
            <StatsCard
                title="Active Alerts"
                value={loading ? <Skeleton width={60} /> : String(alertCount)}
                icon={<AlertIcon />}
                color="#ef4444"
                iconGradient="linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)"
                delay={4}
                 height={100}
            />
        </Box>
    );
}
