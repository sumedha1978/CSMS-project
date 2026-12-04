import { Box, IconButton, Stack, Typography, Chip, Button, Tooltip } from '@mui/material';
import ArrowBack from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import DotIcon from '@mui/icons-material/FiberManualRecord';
import { useNavigate } from 'react-router-dom';

// Import the SiteSelector dropdown
import SiteSelector from '../../layout/AppLayout/SiteSelector';

// Import the custom DateRangeFilter we created
import DateRangeFilter from '../../common/DateRangeFilter'; 

/**
 * Site Detail page header: back button, site name + status chip, date filter, edit button.
 */
export default function SiteDetailHeader({ 
    siteData, 
    onEditClick, 
    connectionStatus, 
    startDate, 
    endDate, 
    onDateChange 
}) {
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: { xs: 'column', lg: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'stretch', lg: 'center' },
                gap: 2,
            }}
        >
            {/* LEFT SIDE: Back Button & Site Info */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0, flex: 1 }}>
                <IconButton aria-label="action" 
                    onClick={() => navigate('/sites')}
                    sx={{
                        bgcolor: '#fff',
                        boxShadow: 1,
                        flexShrink: 0,
                        '&:hover': { bgcolor: '#f8fafc' },
                    }}
                >
                    <ArrowBack />
                </IconButton>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
                        <Typography variant="h5" fontWeight="bold" noWrap sx={{ maxWidth: '100%' }}>
                            {siteData.name}
                        </Typography>
                        <Chip
                            label={siteData.status.label}
                            color={siteData.status.color}
                            size="small"
                            sx={{ fontWeight: 'bold', height: '24px' }}
                        />
                        {connectionStatus && (
                            <Tooltip title={`Live data: ${connectionStatus === 'OPEN' ? 'Connected' : connectionStatus === 'CONNECTING' ? 'Connecting...' : 'Disconnected'}`} arrow>
                                <DotIcon sx={{ fontSize: 12, color: connectionStatus === 'OPEN' ? '#22c55e' : connectionStatus === 'CONNECTING' ? '#f59e0b' : '#ef4444' }} />
                            </Tooltip>
                        )}
                    </Stack>
                    <Typography variant="body2" color="text.secondary" noWrap>
                        {siteData.address}
                    </Typography>
                </Box>
            </Box>

            {/* RIGHT SIDE: Dropdown, Date Range Filter, and Edit Button */}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                
                {/* INLINE SITE SELECTOR DROPDOWN */}
                <Box sx={{ display: 'flex', alignItems: 'center', minWidth: '220px' }}>
                    <SiteSelector />
                </Box>

                {/* CUSTOM DATE RANGE FILTER */}
                <Box sx={{ flexShrink: 0 }}>
                    <DateRangeFilter 
                        startDate={startDate}
                        endDate={endDate}
                        onDateChange={onDateChange}
                    />
                </Box>

                <Button
                    variant="contained"
                    startIcon={<EditIcon />}
                    onClick={onEditClick}
                    sx={{
                        bgcolor: '#6366f1',
                        '&:hover': { bgcolor: '#4f46e5' },
                        textTransform: 'none',
                        fontWeight: 600,
                        borderRadius: '10px',
                        px: 3,
                        py: 1,
                        height: 38, // Matched height with DateRangeFilter trigger for visual alignment
                        width: { xs: '100%', sm: 'auto' },
                        whiteSpace: 'nowrap',
                    }}
                >
                    Edit Site
                </Button>
            </Stack>
        </Box>
    );
}