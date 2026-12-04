import { Box, Card, CardContent, Typography, Skeleton } from '@mui/material';
import AlertActiveIcon from '@mui/icons-material/NotificationsActive';
import ErrorIcon from '@mui/icons-material/Error';
import ResolveIcon from '@mui/icons-material/CheckCircleOutline';
import WarningIcon from '@mui/icons-material/Warning';
import ChargerIcon from '@mui/icons-material/EvStation';
import { CARD_STYLE } from '../../../config/constants';

const cards = [
    { key: 'total', label: 'Active Alerts', color: '#dc2626', gradient: 'linear-gradient(135deg, #dc2626, #ef4444)', Icon: AlertActiveIcon, },
    { key: 'critical', label: 'Critical', color: '#b91c1c', gradient: 'linear-gradient(135deg, #b91c1c, #ef4444)', Icon: ErrorIcon, },
    { key: 'warning', label: 'Warnings', color: '#d97706', gradient: 'linear-gradient(135deg, #d97706, #eab308)', Icon: WarningIcon, },
    { key: 'resolved', label: 'Resolved Alerts', color: '#22c55e', gradient: 'linear-gradient(135deg, #22c55e, #4ade80)', Icon: ResolveIcon, },
    { key: 'uniqueChargers', label: 'Affected Chargers', color: '#2563eb', gradient: 'linear-gradient(135deg, #2563eb, #3b82f6)', Icon: ChargerIcon, },
];

export default function AlertStatsCards({
    stats = {},
    loading = false,
}) {
    const critical = stats?.critical ?? 0;
    const warning = stats?.warning ?? 0;
    const resolved = stats?.resolved ?? 0;
    const uniqueChargers = stats?.uniqueChargers ?? 0;
    const activeAlerts = critical + warning;

    const getCardValue = (key) => {
        switch (key) {
            case 'total': return activeAlerts;
            case 'critical': return critical;
            case 'warning': return warning;
            case 'resolved': return resolved;
            case 'uniqueChargers': return uniqueChargers;
            default: return 0;
        }
    };

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)', lg: 'repeat(5, 1fr)', }, gap: 2,
            }}
        >
            {cards.map(({ key, label, color, gradient, Icon }) => (
                <Card
                    key={key}
                    sx={{
                        ...CARD_STYLE,
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 30px rgba(0,0,0,0.1)', },
                        '&::before': { content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: gradient, },
                    }}
                >
                    <CardContent sx={{ p: 2.5, pb: '20px !important' }}>
                        <Box
                            display="flex"
                            justifyContent="space-between"
                            alignItems="flex-start"
                        >
                            <Box>
                                <Typography
                                    sx={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', mb: 0.5, }}
                                >
                                    {label}
                                </Typography>
                                <Typography
                                    sx={{ fontWeight: 800, color, fontSize: '1.8rem', lineHeight: 1.1, letterSpacing: '-0.02em', }}
                                >
                                    {loading ? (<Skeleton width={60} height={40} />) : (getCardValue(key))}
                                </Typography>
                            </Box>

                            <Box
                                sx={{
                                    width: 48, height: 48, borderRadius: '12px', background: `${color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}
                            >
                                <Icon
                                    sx={{
                                        fontSize: 24, color,
                                    }}
                                />
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            ))}
        </Box>
    );
}