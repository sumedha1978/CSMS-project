import { cloneElement } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';

/**
 * Reusable statistics card component used for displaying key metrics.
 * Supports customizable gradients, icons, and entrance animations.
 * 
 * @component
 * @param {Object} props
 * @param {string} props.title - The title or label of the statistic
 * @param {string|number} props.value - The main metric value
 * @param {React.ReactElement} props.icon - The Material UI icon to display
 * @param {string} props.color - CSS color string for the icon and top border
 * @param {string} [props.cardGradient] - Optional CSS background gradient for the card
 * @param {string} [props.iconGradient] - Optional CSS background gradient for the icon container
 * @param {string} [props.subtitle] - Optional subtitle or description text
 * @param {number} [props.iconBoxSize=48] - Dimensions (width/height) of the icon container in pixels
 * @param {number} [props.iconSize=24] - Font size of the icon in pixels
 * @param {number} [props.delay=0] - Stagger delay step for entrance animation
 * @returns {JSX.Element}
 */
export default function StatsCard({
    title,
    value,
    icon,
    color,
    cardGradient,
    iconGradient,
    subtitle,
    iconBoxSize = 48,
    iconSize = 24,
    delay = 0,
    onClick,
    height = 135,
}) {
    return (
        <Card
            onClick={onClick}
            className={`animate-fade-in-up stagger-${delay + 1}`}
            sx={{
                height,
                background: cardGradient || '#fff',
                position: 'relative',
                overflow: 'hidden',
                cursor: onClick ? 'pointer' : 'default',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                    transform: onClick ? 'translateY(-5px) scale(1.01)' : 'translateY(-3px)',
                    boxShadow: onClick ? '0 12px 35px rgba(0,0,0,0.15)' : '0 8px 30px rgba(0,0,0,0.1)',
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
            <CardContent sx={{ p: 2.5, pb: '20px !important' }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                        <Typography
                            sx={{
                                fontSize: '0.72rem',
                                fontWeight: 600,
                                color: '#64748b',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em',
                                mb: 0.5,
                            }}
                        >
                            {title}
                        </Typography>
                        <Typography
                            sx={{
                                fontWeight: 800,
                                color,
                                fontSize: '1.8rem',
                                lineHeight: 1.1,
                                letterSpacing: '-0.02em',
                            }}
                        >
                            {value}
                        </Typography>
                        {subtitle && (
                            <Typography
                                sx={{
                                    fontSize: '0.65rem',
                                    color: '#64748b',
                                    mt: 0.5,
                                    maxWidth: '120px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                }}
                                title={subtitle}
                            >
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                    <Box
                        sx={{
                            width: iconBoxSize,
                            height: iconBoxSize,
                            borderRadius: '12px',
                            background: iconGradient || `${color}10`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'transform 0.3s ease',
                            '&:hover': { transform: 'rotate(8deg) scale(1.1)' },
                        }}
                    >
                        {cloneElement(icon, { sx: { fontSize: iconSize, color } })}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
}
