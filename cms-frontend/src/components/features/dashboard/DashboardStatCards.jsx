import { Box, Typography } from '@mui/material';
import { STAT_CARDS } from './dashboardUtils';

/**
 * The 4 KPI stat cards row on the Dashboard.
 *
 * @param {object}   props
 * @param {object}   props.stats        - { total, active, revenue, alerts }
 * @param {Function} props.onCardClick  - (key: string) => void
 */
export default function DashboardStatCards({ stats, onCardClick }) {
    return (
        <Box sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)', lg: 'repeat(4, 1fr)' },
            gap: 2,
        }}>
            {STAT_CARDS.map((card, i) => {
                const count = stats[card.key];
                const color = card.iconColor;
                return (
                    <Box
                        key={card.key}
                        onClick={() => onCardClick(card.key)}
                        sx={{
                            p: 2.5,
                            pb: '20px',
                            borderRadius: '16px',
                            backgroundColor: '#fff',
                            boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
                            cursor: 'pointer',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            animation: `fadeInUp 0.4s ease ${i * 0.08}s both`,
                            position: 'relative',
                            overflow: 'hidden',
                            '&:hover': {
                                transform: 'translateY(-3px)',
                                boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
                            },
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: 3,
                                background: `linear-gradient(135deg, ${color}, ${color}90)`,
                            },
                        }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Box>
                                <Typography sx={{
                                    fontSize: '0.72rem', fontWeight: 600, color: '#64748b',
                                    textTransform: 'uppercase', letterSpacing: '0.05em', mb: 0.5,
                                }}>
                                    {card.label}
                                </Typography>
                                <Typography sx={{ fontSize: '1.8rem', fontWeight: 800, color: color, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                                    {count}
                                </Typography>
                            </Box>
                            <Box sx={{
                                width: 48, height: 48, borderRadius: '12px',
                                background: card.iconBg || `${color}10`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'transform 0.3s ease',
                                '&:hover': { transform: 'rotate(8deg) scale(1.1)' }
                            }}>
                                <card.Icon sx={{ fontSize: 24, color }} />
                            </Box>
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}
