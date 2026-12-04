import { createTheme } from '@mui/material/styles';

// ─── Design Tokens ───
const colors = {
    navy: {
        900: '#0b1120',
        800: '#0f172a',
        700: '#1e293b',
        600: '#334155',
    },
    blue: {
        50: '#eff6ff',
        100: '#dbeafe',
        200: '#bfdbfe',
        400: '#60a5fa',
        500: '#3b82f6',
        600: '#2563eb',
        700: '#1d4ed8',
        800: '#1e40af',
    },
    slate: {
        50: '#f8fafc',
        100: '#f1f5f9',
        200: '#e2e8f0',
        300: '#cbd5e1',
        400: '#94a3b8',
        500: '#64748b',
        600: '#475569',
    },
};

// ─── Premium MUI Theme ───
const theme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: colors.blue[600],
            light: colors.blue[500],
            dark: colors.blue[700],
            contrastText: '#ffffff',
        },
        secondary: {
            main: '#7c3aed',
            light: '#8b5cf6',
            dark: '#6d28d9',
            contrastText: '#ffffff',
        },
        success: {
            main: '#16a34a',
            light: '#22c55e',
            dark: '#15803d',
        },
        error: {
            main: '#dc2626',
            light: '#ef4444',
            dark: '#b91c1c',
        },
        warning: {
            main: '#ca8a04',
            light: '#eab308',
            dark: '#a16207',
        },
        info: {
            main: '#0891b2',
            light: '#06b6d4',
            dark: '#0e7490',
        },
        background: {
            default: colors.slate[50],
            paper: '#ffffff',
            sidebar: colors.navy[800],
            sidebarHover: colors.navy[700],
        },
        text: {
            primary: colors.navy[800],
            secondary: colors.slate[500],
        },
        divider: colors.slate[200],
    },
    typography: {
        fontFamily: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        h1: { fontWeight: 800, letterSpacing: '-0.025em' },
        h2: { fontWeight: 800, letterSpacing: '-0.025em' },
        h3: { fontWeight: 700, letterSpacing: '-0.015em' },
        h4: { fontWeight: 800, letterSpacing: '-0.015em' },
        h5: { fontWeight: 700 },
        h6: { fontWeight: 700 },
        subtitle1: { fontWeight: 500, color: colors.slate[500] },
        subtitle2: { fontWeight: 600, fontSize: '0.8rem' },
        button: { fontWeight: 600, textTransform: 'none' },
        body2: { color: colors.slate[500] },
    },
    shape: {
        borderRadius: 8,
    },
    transitions: {
        duration: {
            shortest: 120,
            shorter: 180,
            short: 220,
            standard: 280,
            complex: 350,
        },
        easing: {
            smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
            elastic: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
            decelerate: 'cubic-bezier(0, 0, 0.2, 1)',
        },
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    background: colors.slate[50],
                },
                '*::-webkit-scrollbar': {
                    width: '4px !important',
                    height: '4px !important',
                },
                '*::-webkit-scrollbar-track': {
                    background: 'transparent !important',
                },
                '*::-webkit-scrollbar-thumb': {
                    background: `${colors.slate[300]} !important`,
                    borderRadius: '9999px !important',
                },
                '*::-webkit-scrollbar-thumb:hover': {
                    background: `${colors.slate[400]} !important`,
                },
                '@supports not selector(::-webkit-scrollbar)': {
                    '*': {
                        scrollbarWidth: 'thin !important',
                        scrollbarColor: `${colors.slate[300]} transparent !important`,
                    },
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 8,
                    padding: '8px 18px',
                    boxShadow: 'none',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                        transform: 'translateY(-1px)',
                    },
                    '&:active': {
                        transform: 'translateY(0)',
                    },
                },
                contained: {
                    '&:hover': {
                        boxShadow: '0 4px 16px rgba(37, 99, 235, 0.35)',
                    },
                },
            },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    backgroundColor: '#fff',
                    transition: 'all 0.2s ease',
                    '& fieldset': {
                        borderColor: colors.slate[200],
                        transition: 'border-color 0.2s ease',
                    },
                    '&:hover fieldset': {
                        borderColor: colors.slate[300],
                    },
                    '&.Mui-focused fieldset': {
                        borderColor: colors.blue[600],
                        boxShadow: `0 0 0 3px ${colors.blue[100]}`,
                    },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    border: `1px solid ${colors.slate[200]}`,
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.04)',
                    transition: 'box-shadow 0.3s ease, transform 0.3s ease',
                },
                elevation0: { boxShadow: 'none' },
                elevation1: { boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)' },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04)',
                    border: `1px solid ${colors.slate[200]}`,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.08)',
                    },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 600,
                    transition: 'all 0.2s ease',
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    fontWeight: 700,
                    color: colors.slate[600],
                    textTransform: 'uppercase',
                    fontSize: '0.7rem',
                    letterSpacing: '0.05em',
                    backgroundColor: colors.slate[50],
                    borderBottom: `2px solid ${colors.slate[200]}`,
                },
                root: {
                    borderColor: colors.slate[100],
                    padding: '12px 16px',
                },
            },
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    transition: 'background-color 0.15s ease',
                    '&:hover': {
                        backgroundColor: `${colors.blue[50]}80`,
                    },
                },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    borderRadius: 16,
                    boxShadow: '0 24px 48px rgba(0, 0, 0, 0.12)',
                },
                backdrop: {
                    backdropFilter: 'blur(4px)',
                    backgroundColor: 'rgba(15, 23, 42, 0.4)',
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    backgroundColor: colors.navy[800],
                    borderRight: 'none',
                    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: '#ffffff',
                    color: colors.navy[800],
                    borderBottom: `1px solid ${colors.slate[200]}`,
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    transition: 'all 0.2s ease',
                    '&:hover': {
                        transform: 'translateX(2px)',
                    },
                },
            },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    backgroundColor: colors.navy[800],
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    borderRadius: 6,
                    padding: '6px 12px',
                },
            },
        },
        MuiSkeleton: {
            styleOverrides: {
                root: {
                    borderRadius: 6,
                },
            },
        },
    },
});

export default theme;
