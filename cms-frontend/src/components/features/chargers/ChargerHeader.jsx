import { Box, Typography, Button, CircularProgress } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import DownloadIcon from '@mui/icons-material/FileDownload';

export default function ChargerHeader({ onAddClick, onRefreshClick, isRefreshing, onExportClick, isExporting, connectionStatus }) {
    const isConnected = connectionStatus === 'OPEN';

    return (
        <Box
            className="animate-fade-in-down"
            display="flex"
            justifyContent="space-between"
            alignItems="center"
        >
            <Box>
                <Box display="flex" alignItems="center" gap={1.5}>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 800,
                            color: '#0f172a',
                            letterSpacing: '-0.02em',
                            lineHeight: 1.2,
                        }}
                    >
                        Charger Management
                    </Typography>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.6,
                            backgroundColor: isConnected ? '#f0fdf4' : '#fef2f2',
                            px: 1,
                            py: 0.3,
                            borderRadius: 1.5,
                            border: `1px solid ${isConnected ? '#bbf7d0' : '#fecaca'}`,
                        }}
                    >
                        <Box
                            sx={{
                                width: 6,
                                height: 6,
                                borderRadius: '50%',
                                backgroundColor: isConnected ? '#22c55e' : '#ef4444',
                                animation: isConnected ? 'pulse 2s infinite ease-in-out' : 'none',
                                '@keyframes pulse': {
                                    '0%': { opacity: 1, transform: 'scale(1)' },
                                    '50%': { opacity: 0.5, transform: 'scale(1.3)' },
                                    '100%': { opacity: 1, transform: 'scale(1)' },
                                },
                            }}
                        />
                        <Typography
                            sx={{
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                color: isConnected ? '#166534' : '#991b1b',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em',
                            }}
                        >
                            {isConnected ? 'Live' : 'Offline'}
                        </Typography>
                    </Box>
                </Box>
                <Typography sx={{ color: '#64748b', fontSize: '0.875rem', mt: 0.3 }}>
                    Monitor and manage your EV charging stations
                </Typography>
            </Box>
            <Box display="flex" gap={1.5}>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={onAddClick}
                    sx={{
                        background: 'linear-gradient(135deg, #16a34a, #22c55e)',
                        borderRadius: '10px',
                        px: 2.5,
                        py: 1,
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        boxShadow: '0 4px 14px rgba(22, 163, 74, 0.3)',
                        transition: 'all 0.25s ease',
                        '&:hover': {
                            background: 'linear-gradient(135deg, #15803d, #16a34a)',
                            boxShadow: '0 6px 20px rgba(22, 163, 74, 0.4)',
                            transform: 'translateY(-1px)',
                        },
                    }}
                >
                    Add Charger
                </Button>
                <Button
                    variant="outlined"
                    startIcon={
                        isExporting ? (
                            <CircularProgress size={18} color="inherit" />
                        ) : (
                            <DownloadIcon />
                        )
                    }
                    onClick={onExportClick}
                    disabled={isExporting}
                    sx={{
                        borderColor: '#e2e8f0',
                        color: '#64748b',
                        borderRadius: '10px',
                        px: 2.5,
                        py: 1,
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        transition: 'all 0.25s ease',
                        '&:hover': {
                            borderColor: '#cbd5e1',
                            color: '#1e293b',
                            backgroundColor: '#f1f5f9',
                            transform: 'translateY(-1px)',
                        },
                    }}
                >
                    {isExporting ? 'Exporting...' : 'Export CSV'}
                </Button>
                <Button
                    variant="outlined"
                    startIcon={
                        isRefreshing ? (
                            <CircularProgress size={18} color="inherit" />
                        ) : (
                            <RefreshIcon sx={{ transition: 'transform 0.3s ease' }} />
                        )
                    }
                    onClick={onRefreshClick}
                    disabled={isRefreshing}
                    sx={{
                        borderColor: '#e2e8f0',
                        color: '#64748b',
                        borderRadius: '10px',
                        px: 2.5,
                        py: 1,
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        transition: 'all 0.25s ease',
                        '&:hover': {
                            borderColor: '#cbd5e1',
                            color: '#1e293b',
                            backgroundColor: '#f1f5f9',
                            transform: 'translateY(-1px)',
                            '& .MuiSvgIcon-root': {
                                transform: 'rotate(180deg)',
                            },
                        },
                    }}
                >
                    {isRefreshing ? 'Refreshing...' : 'Refresh'}
                </Button>
            </Box>
        </Box>
    );
}
