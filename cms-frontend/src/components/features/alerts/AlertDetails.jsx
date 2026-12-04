import React, { useState, useEffect } from 'react';
import {
    Box, Chip, CircularProgress, FormControl, InputLabel,
    MenuItem, Pagination, Select, TextField, Tooltip, Typography, Button, IconButton
} from '@mui/material';
import ResolveIcon from '@mui/icons-material/CheckCircleOutline';
import DownloadIcon from '@mui/icons-material/FileDownload';
import SearchIcon from '@mui/icons-material/Search';
import alertService from '../../../services/alerts/alertService';
import ExportDialogCSV from './exportDialogCSV';
import { handleApiError } from '../../../utils/errorHandler';
import { TYPE_CONFIG } from './alertConstants';

export default function AlertDetails({
    chargerId, onResolve, criticalCounts = 0, WarningCounts = 0, resolvedCounts = 0, alertsPerPage = 10, siteid, resolvedAlertSignal
}) {
    const [exportDialogOpen, setExportDialogOpen] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const [activeSeverity, setActiveSeverity] = useState('CRITICAL');
    const [search, setSearch] = useState('');
    const [activeType, setActiveType] = useState('all');

    const [dateRange, setDateRange] = useState({ from: '', to: '' });
    const [refreshTick, setRefreshTick] = useState(0);

    const [alertsList, setAlertsList] = useState([]);
    const [totalAlertsCount, setTotalAlertsCount] = useState(0);

    const fetchAlertData = async () => {
        if (!chargerId) return;
        setDetailsLoading(true);

        try {
            const payload = {
                chargerId: chargerId,
                page: currentPage - 1,
                size: alertsPerPage,
                sortBy: 'createdAt',
                sortDirection: 'DESC'
            };

            if (activeSeverity === 'RESOLVED') {
                payload.resolved = true;
            } else {
                payload.severity = activeSeverity;
                payload.resolved = false;
            }
            if (search.trim()) {
                payload.keyword = search.trim();
            }
            if (activeType !== 'all') {
                payload.types = [activeType];
            }
            if (dateRange.from || dateRange.to) {
                payload.createdAtRangeValid = true;
                if (dateRange.from) { payload.startDate = `${dateRange.from}T00:00:00.000Z`; }
                if (dateRange.to) { payload.endDate = `${dateRange.to}T23:59:59.999Z`; }
            }

            const responseData = await alertService.searchAlerts(siteid, payload);
            const contentArray = responseData?.content || responseData || [];
            setAlertsList(contentArray);
            setTotalAlertsCount(responseData?.totalElements || contentArray.length || 0);

        } catch (error) {
            console.error(`Failed to execute alert search query for ${chargerId}`, error);
            handleApiError(error, 'Failed to load detailed alert data');
        } finally {
            setDetailsLoading(false);
        }
    };

    useEffect(() => {
        fetchAlertData();
    }, [chargerId, currentPage, activeSeverity, activeType, refreshTick]);

    useEffect(() => {
        if (resolvedAlertSignal && alertsList.length > 0) {
            setAlertsList(prevList => {
                if (activeSeverity !== 'RESOLVED') {
                    return prevList.filter(alert => alert.id !== resolvedAlertSignal.id);
                } 
                return prevList.map(alert => alert.id === resolvedAlertSignal.id ? { ...alert, resolved: true } : alert);
            });

            if (activeSeverity !== 'RESOLVED') {
                setTotalAlertsCount(prev => Math.max(0, prev - 1));
            }
        }
    }, [resolvedAlertSignal]);

    const handleManualSearch = () => {
        if (currentPage !== 1) {
            setCurrentPage(1);
        } else {
            setRefreshTick(tick => tick + 1);
        }
    };

    const handleSearchSubmit = (e) => { if (e.key === 'Enter') { handleManualSearch(); } };
    const handleSeverityChange = (severity) => { setActiveSeverity(severity); setCurrentPage(1); };
    const handleExport = () => { setExportDialogOpen(true); };
    const totalPages = Math.ceil(totalAlertsCount / alertsPerPage);

    return (
        <Box sx={{ m: 2, borderRadius: 1.5, overflow: 'hidden', border: '1px solid #cbd5e1', backgroundColor: '#F8FAFC' }}>
            <Box sx={{ px: 3, py: 2, borderBottom: '1px solid #cbd5e1', backgroundColor: '#F8FAFC', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography fontWeight={800} sx={{ fontSize: '0.9rem', color: '#0f172a' }}>{chargerId} Alert Details</Typography>
                <Button variant="outlined" size="small" startIcon={<DownloadIcon />} onClick={handleExport} sx={{ textTransform: 'none', borderRadius: 2 }}>
                    Export CSV
                </Button>
            </Box>

            <Box sx={{ px: 3, py: 3, backgroundColor: '#F8FAFC' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2.2} flexWrap="wrap" gap={2}>
                    <Box display="flex" alignItems="center" gap={1.2} flexWrap="wrap">
                        <TextField
                            size="small"
                            placeholder="Press Enter to search..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={handleSearchSubmit}
                            sx={{ width: 220, backgroundColor: '#fff', borderRadius: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 }, '& .MuiInputBase-input': { fontSize: '0.8rem' } }}
                        />

                        <FormControl size="small" sx={{ minWidth: 150, backgroundColor: '#fff', borderRadius: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}>
                            <InputLabel sx={{ fontSize: '0.8rem', color: '#64748b' }}>Type</InputLabel>
                            <Select inputProps={{ 'aria-label': 'Select option' }} 
                                value={activeType}
                                label="Type"
                                onChange={(e) => {
                                    setActiveType(e.target.value);
                                    setCurrentPage(1);
                                }}
                                sx={{ fontSize: '0.8rem', borderRadius: 2 }}
                            >
                                <MenuItem value="all">All Types</MenuItem>
                                {Object.entries(TYPE_CONFIG).map(([key, config]) => (
                                    <MenuItem key={key} value={key}>
                                        {config.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Chip
                            label={`Critical (${criticalCounts})`}
                            size="small"
                            onClick={() => handleSeverityChange('CRITICAL')}
                            sx={{
                                px: 0.75, height: 24, borderRadius: '10px', backgroundColor: '#fee2e2', color: '#dc2626',
                                fontWeight: 700, fontSize: '0.7rem', cursor: 'pointer', opacity: activeSeverity === 'CRITICAL' ? 1 : 0.5,
                                transition: 'all 0.2s ease', '&:hover': { opacity: 1, backgroundColor: '#fee2e2', filter: 'brightness(1.12)' }
                            }}
                        />
                        <Chip
                            label={`Warning (${WarningCounts})`}
                            size="small"
                            onClick={() => handleSeverityChange('WARNING')}
                            sx={{
                                px: 0.75, height: 24, borderRadius: '10px', backgroundColor: '#ffedd5', color: '#ea580c',
                                fontWeight: 700, fontSize: '0.7rem', cursor: 'pointer', opacity: activeSeverity === 'WARNING' ? 1 : 0.5,
                                transition: 'all 0.2s ease', '&:hover': { opacity: 1, backgroundColor: '#ffedd5', filter: 'brightness(1.12)' }
                            }}
                        />
                        <Chip
                            label={`Resolved (${resolvedCounts})`}
                            size="small"
                            onClick={() => handleSeverityChange('RESOLVED')}
                            sx={{
                                px: 0.75, height: 24, borderRadius: '10px', backgroundColor: '#dcfce7', color: '#16a34a',
                                fontWeight: 700, fontSize: '0.7rem', cursor: 'pointer', opacity: activeSeverity === 'RESOLVED' ? 1 : 0.5,
                                transition: 'all 0.2s ease', '&:hover': { opacity: 1, backgroundColor: '#dcfce7', filter: 'brightness(1.12)' }
                            }}
                        />
                    </Box>

                    <Box display="flex" gap={1.5} flexWrap="wrap" alignItems="center">
                        <TextField
                            label="START DATE"
                            type="date"
                            size="small"
                            InputLabelProps={{ shrink: true }}
                            value={dateRange.from}
                            onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                            onKeyDown={handleSearchSubmit}
                            sx={{
                                minWidth: 170, backgroundColor: '#fff', borderRadius: 2,
                                '& .MuiInputLabel-root': { fontSize: '0.8rem', color: '#64748b' },
                                '& .MuiOutlinedInput-root': { borderRadius: 2 },
                                '& .MuiInputBase-input': { fontSize: '0.8rem' }
                            }}
                        />
                        <TextField
                            label="END DATE"
                            type="date"
                            size="small"
                            InputLabelProps={{ shrink: true }}
                            value={dateRange.to}
                            onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                            onKeyDown={handleSearchSubmit}
                            sx={{
                                minWidth: 170, backgroundColor: '#fff', borderRadius: 2,
                                '& .MuiInputLabel-root': { fontSize: '0.8rem', color: '#64748b' },
                                '& .MuiOutlinedInput-root': { borderRadius: 2 },
                                '& .MuiInputBase-input': { fontSize: '0.8rem' }
                            }}
                        />

                        <Tooltip title="Apply Date Filter">
                            <Button
                                onClick={handleManualSearch}
                                size="small"
                                sx={{
                                    backgroundColor: '#eff6ff',
                                    color: '#2563eb',
                                    border: '1px solid #bfdbfe',
                                    borderRadius: 1,
                                    height:'30px',
                                    width: '110px',
                                    '&:hover': { backgroundColor: '#dbeafe' }
                                }}
                            >
                                Apply Filter
                            </Button>
                        </Tooltip>
                    </Box>
                </Box>

                {detailsLoading ? (
                    <Box display="flex" justifyContent="center" py={4}><CircularProgress size={26} /></Box>
                ) : (
                    <>
                        <Box sx={{ backgroundColor: '#fff', borderRadius: 3, overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                            <Box sx={{ display: 'flex', px: 2.2, py: 1.3, backgroundColor: '#eff6ff', borderBottom: '1px solid #dbeafe' }}>
                                <Typography fontWeight={800} sx={{ width: 120, fontSize: '0.75rem' }}>Severity</Typography>
                                <Typography align="center" fontWeight={800} sx={{ flex: 1, fontSize: '0.75rem' }}>Alert Type</Typography>
                                <Typography align="center" fontWeight={800} sx={{ width: 220, fontSize: '0.75rem' }}>Error Code</Typography>
                                <Typography align="center" fontWeight={800} sx={{ flex: 3, fontSize: '0.75rem' }}>Message</Typography>
                                <Typography align="center" fontWeight={800} sx={{ width: 150, fontSize: '0.75rem' }}>Status</Typography>
                                <Typography fontWeight={800} sx={{ width: 180, fontSize: '0.75rem', textAlign: 'center' }}>Created At</Typography>
                                {activeSeverity !== 'RESOLVED' && (
                                    <Typography fontWeight={800} sx={{ width: 110, fontSize: '0.75rem', textAlign: 'center' }}>Acknowledge</Typography>
                                )}
                            </Box>

                            {alertsList.map((alert) => {
                                const displayStatus = alert.resolved || activeSeverity === 'RESOLVED' ? 'RESOLVED' : 'UNRESOLVED';

                                return (
                                    <Box key={alert.id} sx={{ display: 'flex', px: 2.2, py: 1.2, alignItems: 'center', borderBottom: '1px solid #eef2f7', '&:hover': { backgroundColor: '#f8fafc' } }}>
                                        <Box sx={{ width: 120 }}>
                                            <Chip
                                                label={alert.severity || '—'}
                                                size="small"
                                                sx={{
                                                    backgroundColor: alert.severity === 'CRITICAL' ? '#fee2e2' : alert.severity === 'WARNING' ? '#ffedd5' : '#f1f5f9',
                                                    color: alert.severity === 'CRITICAL' ? '#dc2626' : alert.severity === 'WARNING' ? '#ea580c' : '#475569',
                                                    fontWeight: 700, fontSize: '0.68rem', height: 22
                                                }}
                                            />
                                        </Box>

                                        <Typography align="center" fontWeight={600} color="#334155" sx={{ flex: 1, fontSize: '0.78rem', minWidth: 0 }}>
                                            {alert.type || '—'}
                                        </Typography>

                                        <Tooltip title={alert.errorCode || '—'}>
                                            <Box align="center" sx={{ width: 220 }}>
                                                <Chip
                                                    label={alert.errorCode || '—'}
                                                    size="small"
                                                    sx={{
                                                        maxWidth: '100%', backgroundColor: '#f1f5f9', color: '#334155', fontWeight: 600, fontSize: '0.68rem', height: 22,
                                                        '& .MuiChip-label': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }
                                                    }}
                                                />
                                            </Box>
                                        </Tooltip>

                                        <Tooltip title={alert.message || '—'}>
                                            <Typography align="center" color="#64748b" sx={{
                                                flex: 3, fontSize: '0.76rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.45, maxHeight: '2.9em', wordBreak: 'break-word', pr: 2
                                            }}>
                                                {alert.message || '—'}
                                            </Typography>
                                        </Tooltip>

                                        <Box align="center" sx={{ width: 150 }}>
                                            <Chip
                                                label={displayStatus}
                                                size="small"
                                                sx={{
                                                    backgroundColor: displayStatus === 'RESOLVED' ? '#dcfce7' : '#fee2e2',
                                                    color: displayStatus === 'RESOLVED' ? '#16a34a' : '#dc2626',
                                                    fontWeight: 700, fontSize: '0.68rem', height: 22
                                                }}
                                            />
                                        </Box>

                                        <Typography align="center" color="#64748b" sx={{ width: 180, fontSize: '0.75rem' }}>
                                            {alert.createdAt ? new Date(alert.createdAt).toLocaleString() : '—'}
                                        </Typography>

                                        {activeSeverity !== 'RESOLVED' && (
                                            <Box sx={{ width: 110, display: 'flex', justifyContent: 'center' }}>
                                                {displayStatus !== 'RESOLVED' ? (
                                                    <Tooltip title="Resolve Alert">
                                                        <IconButton aria-label="action"  size="small" onClick={(e) => { e.stopPropagation(); onResolve(alert, siteid); }} sx={{ color: '#16a34a' }}>
                                                            <ResolveIcon sx={{ fontSize: 17 }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                ) : (
                                                    <Chip label="Resolved" size="small" sx={{ backgroundColor: '#dcfce7', color: '#16a34a', fontWeight: 700, fontSize: '0.68rem', height: 22 }} />
                                                )}
                                            </Box>
                                        )}
                                    </Box>
                                );
                            })}

                            {alertsList.length === 0 && (
                                <Box py={5} textAlign="center">
                                    <Typography color="#64748b" fontWeight={600} sx={{ fontSize: '0.8rem' }}>No alerts found</Typography>
                                </Box>
                            )}
                        </Box>
                        
                        <ExportDialogCSV
                            open={exportDialogOpen}
                            onClose={() => setExportDialogOpen(false)}
                            alerts={alertsList}
                            chargerId={chargerId}
                            siteid={siteid}
                        />

                        {totalPages > 1 && (
                            <Box display="flex" justifyContent="center" mt={2.5}>
                                <Pagination
                                    count={totalPages}
                                    page={currentPage}
                                    onChange={(_, value) => setCurrentPage(value)}
                                    shape="rounded"
                                    size="small"
                                />
                            </Box>
                        )}
                    </>
                )}
            </Box>
        </Box>
    );
}