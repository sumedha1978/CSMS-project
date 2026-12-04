import React, { useMemo, useState } from 'react';
import { Box, Card, CardContent, Typography, TextField, InputAdornment, Select, MenuItem } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterIcon from '@mui/icons-material/FilterList';
import { CARD_STYLE } from '../../../config/constants';
/**
 * Search + date-range + status filter bar for the Billing page.
 * Start/End date pickers + Apply Filter control what the TABLE shows.
 */
export default function BillingFilters({
    search, onSearchChange,
    startDate, onStartDateChange,
    endDate, onEndDateChange,
    onApplyFilter,
    filteredCount,
    statusFilter, onStatusFilterChange,
}) {
    return (
        
                <Box display="flex" alignItems="flex-end" gap={2} flexWrap="wrap">
                    <Box display="flex" alignItems="center" gap={2}>

                        {/* Search */}
                        <TextField
                            placeholder="Search by Invoice, Txn, Customer ID or Name..."
                            size="small"
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            sx={{ minWidth: 280 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon sx={{ fontSize: 18, color: '#64748b' }} />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        {/* Status Filter */}
                        {statusFilter !== undefined && (
                            <Select inputProps={{ 'aria-label': 'Select option' }} 
                                value={statusFilter || 'all'}
                                onChange={(e) => onStatusFilterChange(e.target.value)}
                                size="small"
                                sx={{
                                    minWidth: 140,
                                    fontSize: '0.8rem',
                                    height: 40,
                                    borderRadius: 1.5,
                                    backgroundColor: '#fff',
                                    '& .MuiSelect-select': { fontWeight: 600, color: '#475569' },
                                }}
                            >
                                <MenuItem value="all">All Statuses</MenuItem>
                                <MenuItem value="GENERATED">Generated</MenuItem>
                                <MenuItem value="PAID">Paid</MenuItem>
                                <MenuItem value="PENDING">Pending</MenuItem>
                            </Select>
                        )}
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, ml: 'auto', flexWrap: 'wrap' }}>
                        {/* Table Filter Date Range */}
                        <Box>
                            <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.5, display: 'block' }}>
                                Start Date
                            </Typography>
                            <TextField
                                type="date"
                                size="small"
                                value={startDate}
                                onChange={(e) => onStartDateChange(e.target.value)}
                                InputLabelProps={{ shrink: true }}
                                sx={{ width: 150, '& .MuiInputBase-root': { fontSize: '0.8rem', height: 36, borderRadius: 1.5, backgroundColor: '#fff' } }}
                            />
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.5, display: 'block' }}>
                                End Date
                            </Typography>
                            <TextField
                                type="date"
                                size="small"
                                value={endDate}
                                onChange={(e) => onEndDateChange(e.target.value)}
                                InputLabelProps={{ shrink: true }}
                                sx={{ width: 150, '& .MuiInputBase-root': { fontSize: '0.8rem', height: 36, borderRadius: 1.5, backgroundColor: '#fff' } }}
                            />
                        </Box>

                        <Box
                            onClick={onApplyFilter}
                            sx={{
                                display: 'flex', alignItems: 'center', gap: 1,
                                px: 2, py: 0.8, borderRadius: '10px',
                                cursor: 'pointer',
                                border: '1px solid #e2e8f0', backgroundColor: '#fff',
                                color: '#64748b', height: 36, transition: 'all 0.25s ease',
                                '&:hover': { borderColor: '#cbd5e1', color: '#1e293b', backgroundColor: '#f1f5f9', transform: 'translateY(-1px)' },
                            }}
                        >
                            <FilterIcon sx={{ fontSize: 18 }} />
                            <Typography sx={{ fontSize: '0.82rem', fontWeight: 600 }}>
                                Apply Filter
                            </Typography>
                        </Box>

                        <Typography variant="body2" color="#64748b" sx={{ alignSelf: 'flex-end', pb: 0.5, ml: 1 }}>
                            {filteredCount} invoices
                        </Typography>
                    </Box>
                </Box>
           
    );
}
