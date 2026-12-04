import { Box, Card, CardContent, Typography, Skeleton } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import CalendarIcon from '@mui/icons-material/CalendarToday';
import { CARD_STYLE } from '../../../config/constants';

const cards = [
    { key: 'total',     label: 'Total Customers',  color: '#2563eb', gradient: 'linear-gradient(135deg, #2563eb, #3b82f6)', iconGrad: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', Icon: PeopleIcon     },
    { key: 'active',    label: 'Active',            color: '#16a34a', gradient: 'linear-gradient(135deg, #16a34a, #22c55e)', iconGrad: 'linear-gradient(135deg, #dcfce7, #bbf7d0)', Icon: PersonAddIcon  },
    { key: 'thisMonth', label: 'New This Month',    color: '#7c3aed', gradient: 'linear-gradient(135deg, #7c3aed, #8b5cf6)', iconGrad: 'linear-gradient(135deg, #ede9fe, #ddd6fe)', Icon: CalendarIcon   },
];

/**
 * Customer KPI stat cards.
 *
 * @param {object}  props
 * @param {object}  props.stats   - { total, active, thisMonth }
 * @param {boolean} props.loading
 */
export default function CustomerStatsCards({ stats, loading }) {
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
            {cards.map(({ key, label, color, gradient, iconGrad, Icon }, i) => (
                <Card
                    key={key}
                    className={`animate-fade-in-up stagger-${i + 1}`}
                    sx={{
                        ...CARD_STYLE,
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' },
                        '&::before': { content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: gradient },
                    }}
                >
                    <CardContent sx={{ p: 2.5, pb: '20px !important' }}>
                        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                            <Box>
                                <Typography sx={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', mb: 0.5 }}>
                                    {label}
                                </Typography>
                                <Typography sx={{ fontWeight: 800, color, fontSize: '1.8rem', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                                    {loading ? <Skeleton width={50} height={40} /> : stats[key]}
                                </Typography>
                            </Box>
                            <Box sx={{ width: 48, height: 48, borderRadius: '12px', background: iconGrad || `${color}10`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.3s ease', '&:hover': { transform: 'rotate(8deg) scale(1.1)' } }}>
                                <Icon sx={{ fontSize: 24, color }} />
                            </Box>
                        </Box>
                    </CardContent>
                </Card>
            ))}
        </Box>
    );
}
