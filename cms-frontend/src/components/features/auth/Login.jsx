import { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
import BoltIcon from '@mui/icons-material/Bolt';
import MonitorIcon from '@mui/icons-material/MonitorHeart';
import CableIcon from '@mui/icons-material/Cable';
import TrendingIcon from '@mui/icons-material/TrendingUp';
import CarIcon from '@mui/icons-material/DirectionsCar';
import LoginForm from './LoginForm';
import SignUpForm from './SignUpForm';
import SessionExpiredDialog from './SessionExpiredDialog';
import { useNavigate } from 'react-router-dom';
import authService from '../../../services/authService';
import logo from '../../../assets/logo.webp';

const FEATURES = [
    {
        icon: MonitorIcon,
        title: 'Real-time Monitoring',
        desc: 'Track charger status, sessions, and health in real-time',
    },
    {
        icon: CableIcon,
        title: 'OCPP Protocol Support',
        desc: 'Full OCPP 1.6J compliance for all major charger brands',
    },
    {
        icon: TrendingIcon,
        title: 'Revenue Analytics',
        desc: 'Comprehensive billing, invoicing, and revenue dashboards',
    },
    {
        icon: CarIcon,
        title: 'Fleet Management',
        desc: 'Manage multi-site charging infrastructure at scale',
    },
];

function Login() {
    const [view, setView] = useState('login');
    const [sessionExpiredOpen, setSessionExpiredOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (authService.isTokenValid()) {
            navigate('/sites', { replace: true });
        } else {
            const hasExpired = sessionStorage.getItem('session_expired') === 'true';
            if (hasExpired) {
                setSessionExpiredOpen(true);
                sessionStorage.removeItem('session_expired');
            }
        }
    }, [navigate]);

    return (
        <Box
            sx={{
                position: 'fixed',
                inset: 0,
                display: 'flex',
                overflow: 'hidden',
            }}
        >
            {/* ═══════════════ LEFT HERO (60%) ═══════════════ */}
            <Box
                sx={{
                    width: '58%',
                    background: 'linear-gradient(135deg, #0b1120 0%, #0f172a 30%, #1a1f4e 70%, #1e1b4b 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    px: 8,
                    py: 6,
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                {/* Background grid pattern */}
                <Box
                    sx={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage: `
                            linear-gradient(rgba(37, 99, 235, 0.03) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(37, 99, 235, 0.03) 1px, transparent 1px)
                        `,
                        backgroundSize: '60px 60px',
                    }}
                />

                {/* Glowing orbs */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: '10%',
                        right: '15%',
                        width: 300,
                        height: 300,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(37, 99, 235, 0.12) 0%, transparent 70%)',
                        filter: 'blur(60px)',
                        animation: 'float 6s ease-in-out infinite',
                    }}
                />
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: '15%',
                        left: '10%',
                        width: 250,
                        height: 250,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(124, 58, 237, 0.1) 0%, transparent 70%)',
                        filter: 'blur(50px)',
                        animation: 'float 8s ease-in-out infinite reverse',
                    }}
                />

                {/* Content */}
                <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 560 }}>
                    {/* Logo */}
                    <Box
                        className="animate-fade-in-down"
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            mb: 5,
                            height: 48,
                            width: '100%',
                            overflow: 'hidden'
                        }}
                    >

                    </Box>

                    {/* Headline */}
                    <Typography
                        className="animate-fade-in-up"
                        sx={{
                            color: '#ffffff',
                            fontWeight: 800,
                            fontSize: '2.8rem',
                            lineHeight: 1.1,
                            letterSpacing: '-0.03em',
                            mb: 2,
                        }}
                    >
                        Smart EV Charging{' '}
                        <Box
                            component="span"
                            sx={{
                                background: 'linear-gradient(135deg, #60a5fa, #a78bfa)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}
                        >
                            Infrastructure
                        </Box>{' '}
                        Management
                    </Typography>

                    <Typography
                        className="animate-fade-in-up stagger-2"
                        sx={{
                            color: 'rgba(148, 163, 184, 0.8)',
                            fontSize: '1.05rem',
                            lineHeight: 1.6,
                            mb: 5,
                            maxWidth: 480,
                        }}
                    >
                        Monitor, manage, and optimize your EV charging network with real-time insights and AI-powered analytics.
                    </Typography>

                    {/* Feature cards */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                        {FEATURES.map((feature, i) => {
                            const Icon = feature.icon;
                            return (
                                <Box
                                    key={feature.title}
                                    className={`animate-fade-in-up stagger-${i + 3}`}
                                    sx={{
                                        p: 2,
                                        borderRadius: '12px',
                                        background: 'rgba(255, 255, 255, 0.04)',
                                        border: '1px solid rgba(255, 255, 255, 0.06)',
                                        backdropFilter: 'blur(8px)',
                                        transition: 'all 0.3s ease',
                                        cursor: 'default',
                                        '&:hover': {
                                            background: 'rgba(255, 255, 255, 0.07)',
                                            border: '1px solid rgba(255, 255, 255, 0.12)',
                                            transform: 'translateY(-2px)',
                                        },
                                    }}
                                >
                                    <Icon sx={{ color: '#60a5fa', fontSize: 22, mb: 1 }} />
                                    <Typography sx={{ color: '#e2e8f0', fontWeight: 600, fontSize: '0.85rem', mb: 0.3 }}>
                                        {feature.title}
                                    </Typography>
                                    <Typography sx={{ color: 'rgba(148, 163, 184, 0.6)', fontSize: '0.73rem', lineHeight: 1.4 }}>
                                        {feature.desc}
                                    </Typography>
                                </Box>
                            );
                        })}
                    </Box>
                </Box>
            </Box>

            {/* ═══════════════ RIGHT LOGIN (40%) ═══════════════ */}
            <Box
                sx={{
                    width: '42%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#ffffff',
                    px: 4,
                }}
            >
                <Box
                    className="animate-fade-in-right"
                    sx={{ width: '100%', maxWidth: 400 }}
                >
                    {/* Logo for right side */}
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                        <Box
                            sx={{
                                height: 60,
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                            }}
                        >
                            <Box
                                component="img"
                                src={logo}
                                alt="CSTech Logo"
                                fetchPriority="high"
                                sx={{
                                    height: '100%',
                                    width: 'auto',
                                    objectFit: 'contain'
                                }}
                            />
                        </Box>
                    </Box>

                    {view === 'login' ? (
                        <LoginForm onSwitchToSignUp={() => setView('signup')} />
                    ) : (
                        <SignUpForm onSwitchToLogin={() => setView('login')} />
                    )}
                </Box>
            </Box>

            {/* Session Expiry Modal */}
            <SessionExpiredDialog
                open={sessionExpiredOpen}
                onClose={() => setSessionExpiredOpen(false)}
            />
        </Box>
    );
}

export default Login;
