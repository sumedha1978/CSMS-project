import React from 'react';
import { 
    Box, 
    FormControl, 
    Select, 
    MenuItem, 
    Typography, 
    CircularProgress,
    InputBase
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { styled } from '@mui/material/styles';
import { useSiteContext } from '../../../contexts/SiteContext';
import { useNavigate, useLocation } from 'react-router-dom';

const StyledInput = styled(InputBase)(({ theme }) => ({
    '& .MuiInputBase-input': {
        borderRadius: 8,
        position: 'relative',
        backgroundColor: 'rgba(37, 99, 235, 0.08)',
        border: '1px solid transparent',
        fontSize: '0.875rem',
        padding: '6px 26px 6px 12px',
        display: 'flex',
        alignItems: 'center',
        transition: theme.transitions.create(['border-color', 'box-shadow', 'background-color']),
        fontFamily: theme.typography.fontFamily,
        fontWeight: 600,
        color: '#1e293b',
        '&:focus': {
            borderRadius: 8,
            borderColor: '#3b82f6',
            boxShadow: '0 0 0 0.2rem rgba(59, 130, 246, 0.25)',
            backgroundColor: '#ffffff',
        },
        '&:hover': {
            backgroundColor: 'rgba(37, 99, 235, 0.12)',
        }
    },
}));

const SiteSelector = () => {
    const { sites, selectedSiteId, changeSite, loadingSites } = useSiteContext();
    const navigate = useNavigate();
    const location = useLocation();

    const handleChange = (e) => {
        const val = e.target.value;
        changeSite(val);
        if (location.pathname.startsWith('/sites/') && location.pathname !== '/sites' && location.pathname !== '/sites/') {
            navigate(`/sites/${val}`);
        }
    };

    if (loadingSites) {
        return (
            <Box display="flex" alignItems="center" gap={1} px={2}>
                <CircularProgress size={16} thickness={5} sx={{ color: '#94a3b8' }} />
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Loading sites...
                </Typography>
            </Box>
        );
    }

    if (sites.length === 0) {
        return (
            <Box display="flex" alignItems="center" gap={0.5} px={2}>
                <LocationOnIcon sx={{ fontSize: 18, color: '#94a3b8' }} />
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    No sites available
                </Typography>
            </Box>
        );
    }

    return (
        <Box display="flex" alignItems="center" gap={1} ml={2}>
            <LocationOnIcon sx={{ fontSize: 20, color: '#3b82f6' }} />
            <FormControl variant="standard" sx={{ minWidth: 160 }}>
                <Select
                    value={selectedSiteId || ''}
                    onChange={handleChange}
                    input={<StyledInput />}
                    displayEmpty
                    MenuProps={{
                        PaperProps: {
                            sx: {
                                mt: 1,
                                borderRadius: 2,
                                boxShadow: '0px 10px 25px rgba(0,0,0,0.1)',
                                border: '1px solid #e2e8f0',
                                '& .MuiMenuItem-root': {
                                    fontSize: '0.875rem',
                                    py: 1,
                                    px: 2,
                                    borderRadius: 1,
                                    mx: 0.5,
                                    mb: 0.5,
                                    '&.Mui-selected': {
                                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                                        color: '#1d4ed8',
                                        fontWeight: 600,
                                        '&:hover': {
                                            backgroundColor: 'rgba(37, 99, 235, 0.15)',
                                        }
                                    },
                                    '&:hover': {
                                        backgroundColor: '#f1f5f9',
                                    }
                                }
                            }
                        }
                    }}
                >
                    {sites.map((site) => (
                        <MenuItem key={site.id || site.siteId} value={site.id || site.siteId}>
                            {site.name || site.siteName || `Site ${site.id || site.siteId}`}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
        </Box>
    );
};

export default SiteSelector;
