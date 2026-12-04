import { Box, TextField, InputAdornment, Select, MenuItem, FormControl, InputLabel, Button, Chip } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterIcon from '@mui/icons-material/FilterList';
import ResetIcon from '@mui/icons-material/RestartAlt';

const STATUS_OPTIONS = [
    { value: 'all', label: 'All Statuses' },
    { value: 'available', label: 'Available' },
    { value: 'online', label: 'Online' },
    { value: 'offline', label: 'Offline' },
    { value: 'active', label: 'Charging' },
    { value: 'faulted', label: 'Faulted' },
];

const SITE_HEALTH_OPTIONS = [
    { value: 'all', label: 'All Health' },
    { value: 'HEALTHY', label: 'Healthy (≥90)' },
    { value: 'WARNING', label: 'Warning (70-89)' },
    { value: 'CRITICAL', label: 'Critical (<70)' },
];

const SITE_STATUS_OPTIONS = [
    { value: 'all', label: 'All Site Statuses' },
    { value: 'ACTIVE', label: 'Available (Active)' },
    { value: 'MAINTENANCE', label: 'Maintenance' },
    { value: 'INACTIVE', label: 'Inactive' },
];

const selectSx = {
    minWidth: 150,
    '& .MuiOutlinedInput-root': {
        borderRadius: 2,
        fontSize: '0.85rem',
        height: 38,
        backgroundColor: '#f8fafc',
        transition: 'all 0.2s',
        '&:hover': { backgroundColor: '#f1f5f9' },
        '&.Mui-focused': { backgroundColor: '#fff' },
    },
    '& .MuiInputLabel-root': {
        fontSize: '0.8rem',
        fontWeight: 600,
        color: '#64748b',
    },
    '& .MuiInputLabel-shrink': {
        fontSize: '0.75rem',
    },
};

export default function ChargerFilters({
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusChange,
    siteHealthFilter,
    siteStatusFilter,
    vendorFilter,
    onVendorChange,
    vendorOptions = [],
    onResetFilters,
    siteFilter,
    onSiteChange,
    sites = [],
}) {
    const hasActiveFilters =
        searchQuery ||
        (statusFilter && statusFilter !== 'all') ||
        (siteHealthFilter && siteHealthFilter !== 'all') ||
        (siteStatusFilter && siteStatusFilter !== 'all') ||
        (vendorFilter && vendorFilter !== 'all') ||
        (siteFilter && siteFilter !== 'ALL');

    return (
        <Box
            className="animate-fade-in-up stagger-2"
            sx={{
                p: 0,
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'stretch', sm: 'center' },
                gap: 1.5,
                flexWrap: 'wrap',
            }}
        >

            {/* Search input */}
            <TextField
                size="small"
                placeholder="Search by ID, Vendor, Model..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon sx={{ color: '#64748b', fontSize: 18 }} />
                        </InputAdornment>
                    ),
                }}
                sx={{
                    flex: { xs: 'auto', sm: '1 1 200px' },
                    maxWidth: { sm: 300 },
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        fontSize: '0.85rem',
                        height: 38,
                        backgroundColor: '#f8fafc',
                        transition: 'all 0.2s',
                        '&:hover': { backgroundColor: '#f1f5f9' },
                        '&.Mui-focused': { backgroundColor: '#fff' },
                    },
                }}
            />

            {/* Status filter */}
            <FormControl size="small" sx={selectSx}>
                <InputLabel>Status</InputLabel>
                <Select inputProps={{ 'aria-label': 'Select option' }} 
                    value={statusFilter || 'all'}
                    label="Status"
                    onChange={(e) => onStatusChange(e.target.value)}
                >
                    {STATUS_OPTIONS.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: '0.85rem' }}>
                            {opt.label}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>         

            {/* Selected Site filter */}
            <FormControl size="small" sx={selectSx}>
                <InputLabel>Site</InputLabel>
                <Select inputProps={{ 'aria-label': 'Select option' }} 
                    value={siteFilter || 'ALL'}
                    label="Site"
                    onChange={(e) => onSiteChange(e.target.value)}
                >
                    <MenuItem value="ALL" sx={{ fontSize: '0.85rem' }}>All Sites</MenuItem>
                    {sites.map((site) => (
                        <MenuItem key={site.id || site.siteId} value={site.id || site.siteId} sx={{ fontSize: '0.85rem' }}>
                            {site.name || site.siteName || `Site ${site.id || site.siteId}`}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>

            {/* Vendor filter */}
            {vendorOptions.length > 0 && (
                <FormControl size="small" sx={selectSx}>
                    <InputLabel>Vendor</InputLabel>
                    <Select inputProps={{ 'aria-label': 'Select option' }} 
                        value={vendorFilter || 'all'}
                        label="Vendor"
                        onChange={(e) => onVendorChange(e.target.value)}
                    >
                        <MenuItem value="all" sx={{ fontSize: '0.85rem' }}>All Vendors</MenuItem>
                        {vendorOptions.map((v) => (
                            <MenuItem key={v} value={v} sx={{ fontSize: '0.85rem' }}>
                                {v}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            )}

            {/* Spacer */}
            <Box sx={{ flex: 1 }} />

            {/* Reset button */}
            {hasActiveFilters && (
                <Button
                    size="small"
                    startIcon={<ResetIcon sx={{ fontSize: '16px !important' }} />}
                    onClick={onResetFilters}
                    sx={{
                        textTransform: 'none',
                        fontWeight: 700,
                        fontSize: '0.78rem',
                        borderRadius: 2,
                        color: '#ef4444',
                        px: 1.5,
                        py: 0.5,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            backgroundColor: '#fef2f2',
                        },
                    }}
                >
                    Reset Filters
                </Button>
            )}
        </Box>
    );
}
