import { Box } from '@mui/material';
import TransactionIcon from '@mui/icons-material/Receipt';
import CompletedIcon from '@mui/icons-material/CheckCircleOutline';
import EnergyIcon from '@mui/icons-material/ElectricBolt';
import DurationIcon from '@mui/icons-material/Schedule';
import { StatsCard } from '../../common';
import { formatDuration, formatEnergy } from './transactionUtils';

/**
 * Transaction Statistics Cards
 * Displays KPI summary cards for transaction data
 */
export default function TransactionStatsCards({ stats = {}, totalRevenue }) {
    const { total = 0, completed = 0, totalEnergy = 0, avgDuration = 0 } = stats;

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                    md: 'repeat(3, 1fr)',
                    lg: 'repeat(4, 1fr)'
                },
                gap: { xs: 1.5, md: 2 },
            }}
        >
            <StatsCard
                title="Total Transactions"
                value={total}
                icon={<TransactionIcon />}
                color="#6366f1"
                cardGradient="linear-gradient(135deg, #ffffff 0%, #eef2ff 100%)"
                iconGradient="linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)"
                iconBoxSize={56}
                iconSize={28}
                 height={100}
            />


            <StatsCard
                title="Completed"
                value={completed}
                icon={<CompletedIcon />}
                color="#16a34a"
                cardGradient="linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)"
                iconGradient="linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)"
                iconBoxSize={56}
                iconSize={28}
                 height={100}
            />

            <StatsCard
                title="Total Energy"
                value={formatEnergy(totalEnergy)}
                icon={<EnergyIcon />}
                color="#2563eb"
                cardGradient="linear-gradient(135deg, #ffffff 0%, #eff6ff 100%)"
                iconGradient="linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)"
                iconBoxSize={56}
                iconSize={28}
                 height={100}
            />

            <StatsCard
                title="Avg Duration"
                value={stats.formattedAverageDuration || formatDuration(avgDuration)}
                icon={<DurationIcon />}
                color="#8b5cf6"
                cardGradient="linear-gradient(135deg, #ffffff 0%, #f5f3ff 100%)"
                iconGradient="linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%)"
                iconBoxSize={56}
                iconSize={28}
                 height={100}
            />
        </Box>
    );
}
