import React from 'react';
import {
    Box,
    Typography,
    Button,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import DownloadIcon from '@mui/icons-material/FileDownload';
import { useNavigate } from 'react-router-dom';

// Import the custom DateRangeFilter we created
import DateRangeFilter from '../../common/DateRangeFilter'; 

/**
 * Site Analytics Header Component
 * 
 * @param {Object} props
 * @param {boolean} props.refreshing - Loading state of the refresh action
 * @param {Function} props.onRefresh - Callback for refresh action
 * @param {Function} props.onDownload - Callback for download report action
 * @param {string} props.startDate - Start date string (YYYY-MM-DD)
 * @param {string} props.endDate - End date string (YYYY-MM-DD)
 * @param {Function} props.onDateChange - Callback for date change (start, end)
 */
const SiteAnalyticsHeader = ({ 
    refreshing, 
    onRefresh, 
    onDownload, 
    startDate, 
    endDate, 
    onDateChange 
}) => {
    const navigate = useNavigate();

    return (
        <Box 
            display="flex" 
            flexDirection={{ xs: 'column', md: 'row' }}
            justifyContent="space-between" 
            alignItems={{ xs: 'stretch', md: 'center' }}
            gap={2}
            sx={{ mb: 3 }}
        >
            {/* LEFT SIDE: Titles */}
            <Box display="flex" alignItems="center" gap={2}>
                <Box>
                    <Typography 
                        variant="h4" 
                        sx={{ 
                            fontWeight: 800, 
                            color: '#0f172a',
                            fontSize: { xs: '1.5rem', sm: '2.125rem' }
                        }}
                    >
                       Site Health Analytics
                    </Typography>
                    <Typography sx={{ color: '#64748b', fontSize: '0.875rem' }}>
                        Overview of all sites performance and health across the network
                    </Typography>
                </Box>
            </Box>

            {/* RIGHT SIDE: Date Filter & Actions */}
            <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
                
                {/* CUSTOM DATE RANGE FILTER */}
                <Box sx={{ flexShrink: 0 }}>
                    <DateRangeFilter 
                        startDate={startDate}
                        endDate={endDate}
                        onDateChange={onDateChange}
                    />
                </Box>

                <Box display="flex" gap={1.5}>
                    <Button
                        variant="outlined"
                        startIcon={<DownloadIcon />}
                        onClick={onDownload}
                        sx={{ 
                            borderRadius: 2, 
                            textTransform: 'none', 
                            fontWeight: 600,
                            height: '40px', // Matches the date filter trigger height approximately
                            px: 3,
                            borderColor: '#e2e8f0',
                            color: '#64748b',
                            '&:hover': {
                                borderColor: '#cbd5e1',
                                backgroundColor: '#f1f5f9'
                            }
                        }}
                    >
                        Download
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon sx={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />}
                        onClick={onRefresh}
                        disabled={refreshing}
                        sx={{ 
                            borderRadius: 2, 
                            textTransform: 'none', 
                            fontWeight: 600,
                            height: '40px',
                            px: 3
                        }}
                    >
                        {refreshing ? 'Refreshing...' : 'Refresh'}
                    </Button>
                </Box>
            </Box>
        </Box>
    );
};

export default SiteAnalyticsHeader;