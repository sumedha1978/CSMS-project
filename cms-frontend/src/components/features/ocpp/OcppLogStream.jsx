import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteContext } from '../../../contexts/SiteContext';
import {
    Box,
    Card,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Chip,
    CircularProgress,
    Tooltip,
    MenuItem,
    Select,
    FormControl,
    Checkbox,
    InputLabel,      
    TextField,   
    ListItemText,
    Pagination,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import DotIcon from '@mui/icons-material/FiberManualRecord';
import ExportIcon from '@mui/icons-material/FileDownload';
import chargerService from '../../../services/chargers/chargerService';
import SiteSelector from '../../layout/AppLayout/SiteSelector';
import { cardStyle } from '../chargers/chargerConstants';
import {
    ALL_MESSAGE_TYPES,
    getMessageTypeStyle,
    tableHeaderStyle,
    formatLogTimestamp,
    extractRequestTimestamp,
} from './ocppLogConstants';
import useOcppLogs from './useOcppLogs';
import OcppLogRow from './OcppLogRow';
import FilterIcon from '@mui/icons-material/FilterAlt';

// Import your custom DateRangeFilter
import DateRangeFilter from '../../common/DateRangeFilter';

// ═════════════════════════════════════════════════════════════════════════════
export default function OcppLogStream() {
    const location = useLocation();
    const initialChargerId = location.state?.chargerId || '';

    const { selectedSiteId } = useSiteContext();

    const [chargerId, setChargerId] = useState(initialChargerId);
    const [availableChargers, setAvailableChargers] = useState([]);
    const [polling] = useState(true);

    const chargerIdRef = useRef(chargerId);
    useEffect(() => {
        chargerIdRef.current = chargerId;
    }, [chargerId]);

    // Expanded MeterValues rows
    const [expandedRows, setExpandedRows] = useState(new Set());
    // Inline payload expansion
    const [openPayloadRows, setOpenPayloadRows] = useState(new Set());

    // ─── Use the shared hook ─────────────────────────────────────────────────
    const {
        logs,
        loading,
        error,
        filteredLogs,
        fetchLogs,
        page, setPage,
        totalPages,
        totalElements,
        filterMsgTypes, setFilterMsgTypes,
        startDate, setStartDate,
        endDate, setEndDate,
        handleApplyFilters,
    } = useOcppLogs(chargerId, polling);

    // ─── AUTO-APPLY FILTERS ──────────────────────────────────────────────────
    const isPendingFilterApply = useRef(false);

    useEffect(() => {
        if (isPendingFilterApply.current) {
            isPendingFilterApply.current = false;
            if (handleApplyFilters) {
                handleApplyFilters();
            }
        }
    }, [startDate, endDate, filterMsgTypes, handleApplyFilters]);


    // ─── Fetch Chargers ──────────────────────────────────────────────────────
    useEffect(() => {
        const fetchChargers = async () => {
            try {
                const response = selectedSiteId && selectedSiteId !== 'ALL'
                    ? await chargerService.getChargersBySite(selectedSiteId)
                    : await chargerService.getAllChargers();
                const chargerData = Array.isArray(response) ? response : (response.data?.data || response.data || []);
                setAvailableChargers(chargerData);

                const currentId = chargerIdRef.current;
                const hasInitial = initialChargerId && chargerData.some(c => (c.chargerId || c.id) === initialChargerId);

                if (hasInitial) {
                    setChargerId(initialChargerId);
                } else {
                    const chargerExists = chargerData.some(c => (c.chargerId || c.id) === currentId);
                    if (!chargerExists) {
                        if (chargerData.length > 0) {
                            setChargerId(chargerData[0].chargerId || chargerData[0].id);
                        } else {
                            setChargerId('');
                        }
                    }
                }
            } catch (err) {
                console.error('Failed to load chargers:', err);
            }
        };
        fetchChargers();
    }, [selectedSiteId, initialChargerId]);

    const handlePageChange = (event, value) => {
        setPage(value - 1);
        fetchLogs(true, value - 1);
    };

    // ─── Row toggles ─────────────────────────────────────────────────────────
    const toggleMeterRow = useCallback((logId) => {
        setExpandedRows(prev => {
            const next = new Set(prev);
            if (next.has(logId)) next.delete(logId); else next.add(logId);
            return next;
        });
    }, []);

    const togglePayload = useCallback((logId, type) => {
        setOpenPayloadRows(prev => {
            const next = new Set(prev);
            const key = `${logId}-${type}`;
            if (next.has(key)) next.delete(key); else next.add(key);
            return next;
        });
    }, []);

    // ─── CSV Export ──────────────────────────────────────────────────────────
    const handleExportCSV = () => {
        const headers = [
            'Message Type', 'Direction', 'Request Payload', 'Request Timestamp', 'Response Payload', 'Response Timestamp'
        ];
        const rows = filteredLogs.map(log => {
            const reqTsString = extractRequestTimestamp(log.requestPayload);
            return [
                log.messageType,
                log.direction || '',
                `"${(log.requestPayload || '').replace(/"/g, '""')}"`,
                reqTsString ? formatLogTimestamp(reqTsString) : '—',
                `"${(log.responsePayload || '').replace(/"/g, '""')}"`,
                formatLogTimestamp(log.createdAt),
            ];
        });
        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ocpp_logs_${chargerId}_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    // ─── Render ──────────────────────────────────────────────────────────────
    return (
        <Box sx={{
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
            height: 'calc(100vh - 60px)',
            width: '100%',
            boxSizing: 'border-box',
        }}>
            <Box sx={{
                display: 'flex',
                flexDirection: { xs: 'column', lg: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'stretch', lg: 'center' },
                gap: 2,
            }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: '#1e293b', letterSpacing: '-0.02em', mb: 1 }}>
                        OCPP Log Stream
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Monitor real-time OCPP traffic and system communications.
                    </Typography>
                </Box>
            </Box>

            <Card sx={{
                ...cardStyle,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 24px rgba(0, 0, 0, 0.04)',
                minHeight: 0
            }}>
                
                {/* ─── Unified Filter Bar ─── */}
                <Box sx={{
                    p: 2, px: 3,
                    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2,
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                    borderBottom: '1px solid #e2e8f0',
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <FormControl size="small" sx={{ minWidth: 200 }}>
                            <InputLabel id="charger-select-label" sx={{ fontSize: '0.85rem' }}>Select Charger</InputLabel>
                            <Select inputProps={{ 'aria-label': 'Select option' }} 
                                labelId="charger-select-label"
                                value={chargerId}
                                label="Select Charger"
                                onChange={(e) => setChargerId(e.target.value)}
                                sx={{ fontSize: '0.85rem', backgroundColor: '#fff', '& .MuiSelect-select': { py: 1 } }}
                            >
                                {availableChargers.map(c => (
                                    <MenuItem key={c.chargerId || c.id} value={c.chargerId || c.id}>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.chargerId || c.id}</Typography>
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* 2. Real Time Tag */}
                        {polling && chargerId && (
                            <Box sx={{
                                display: 'flex', alignItems: 'center', gap: 0.5,
                                px: 1.5, height: 28, borderRadius: 1,
                                backgroundColor: 'rgba(34,197,94,0.1)',
                                border: '1px solid rgba(34,197,94,0.25)',
                                mb: '6px' // Correctly floats it exactly center with the 40px inputs
                            }}>
                                <DotIcon sx={{
                                    fontSize: 10, color: '#22c55e',
                                    animation: 'pulse 1.5s ease-in-out infinite',
                                    '@keyframes pulse': { '0%, 100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
                                }} />
                                <Typography variant="caption" sx={{ color: '#16a34a', fontWeight: 700, fontSize: '0.65rem', letterSpacing: '0.1em' }}>
                                    REAL TIME
                                </Typography>
                            </Box>
                        )}
                    </Box>

                    {/* ── RIGHT GROUP: Filters & Actions ── */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
                        {/* 3. Message Type */}
                        <Box sx={{ minWidth: 220 }}>
                            <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.5, display: 'block' }}>
                                Message Type
                            </Typography>
                            <FormControl size="small" fullWidth>
                                <Select
                                    multiple
                                    value={filterMsgTypes}
                                    onChange={(e) => {
                                        setFilterMsgTypes(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value);
                                        isPendingFilterApply.current = true;
                                    }}
                                    displayEmpty
                                    renderValue={(selected) => {
                                        if (selected.length === 0) return <Typography sx={{ color: '#94a3b8', fontSize: '0.8rem' }}>All Messages</Typography>;
                                        if (selected.length <= 2) return (
                                            <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                                {selected.map(s => {
                                                    const style = getMessageTypeStyle(s);
                                                    return <Chip key={s} label={s} size="small" sx={{ backgroundColor: style.bg, color: style.color, fontWeight: 600, fontSize: 10, height: 22 }} />;
                                                })}
                                            </Box>
                                        );
                                        return <Chip label={`${selected.length} types selected`} size="small" sx={{ backgroundColor: '#e0e7ff', color: '#3730a3', fontWeight: 600, fontSize: 10, height: 22 }} />;
                                    }}
                                    sx={{ fontSize: '0.8rem', height: 40, boxSizing: 'border-box', backgroundColor: '#fff', borderRadius: 1.5 }}
                                    MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                                >
                                    {ALL_MESSAGE_TYPES.map(t => {
                                        const style = getMessageTypeStyle(t);
                                        return (
                                            <MenuItem key={t} value={t} sx={{ py: 0.5 }}>
                                                <Checkbox checked={filterMsgTypes.includes(t)} size="small" sx={{ py: 0 }} />
                                                <ListItemText primary={
                                                    <Chip label={t} size="small" sx={{ backgroundColor: style.bg, color: style.color, fontWeight: 600, fontSize: 11 }} />
                                                } />
                                            </MenuItem>
                                        );
                                    })}
                                </Select>
                            </FormControl>
                        </Box>

                        {/* 4. Site Selector */}
                        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: '200px', height: 40 }}>
                            <SiteSelector />
                        </Box>

                        {/* 5. Date Range Filter */}
                        <Box sx={{ flexShrink: 0 }}>
                            <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.5, display: 'block' }}>
                                Date Range
                            </Typography>
                            <DateRangeFilter
                                startDate={startDate}
                                endDate={endDate}
                                onDateChange={(start, end) => {
                                    setStartDate(start);
                                    setEndDate(end);
                                    isPendingFilterApply.current = true;
                                }}
                            />
                        </Box>

                        {/* 6. Export CSV */}
                        <Box
                            onClick={handleExportCSV}
                            sx={{
                                display: 'flex', alignItems: 'center', gap: 0.75,
                                px: 2, height: 40, borderRadius: 1.5, cursor: 'pointer',
                                backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1',
                                color: '#475569', transition: 'all 0.2s ease', boxSizing: 'border-box',
                                '&:hover': { backgroundColor: '#e2e8f0', color: '#1e293b' },
                            }}
                        >
                            <ExportIcon sx={{ fontSize: 16 }} />
                            <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.75rem' }}>Export CSV</Typography>
                        </Box>
                        <Tooltip title="Refresh now">
                            <IconButton aria-label="action"  size="small" onClick={() => fetchLogs(true, 0)} sx={{ color: '#64748b' }}>
                                <RefreshIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Box>

                {/* ─── Filter Bar ─── */}
                <Box sx={{
                    px: 3, py: 1.5,
                    display: 'flex', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap',
                    backgroundColor: '#ffffff',
                    borderBottom: '1px solid #e2e8f0',
                }}>
                    <Box sx={{ minWidth: 220 }}>
                        <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.5, display: 'block' }}>
                            Message Type
                        </Typography>
                        <FormControl size="small" fullWidth>
                            <Select inputProps={{ 'aria-label': 'Select option' }} 
                                multiple
                                value={filterMsgTypes}
                                onChange={(e) => setFilterMsgTypes(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value)}
                                displayEmpty
                                renderValue={(selected) => {
                                    if (selected.length === 0) return <Typography sx={{ color: '#64748b', fontSize: '0.8rem' }}>All Messages</Typography>;
                                    if (selected.length <= 2) return (
                                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                            {selected.map(s => {
                                                const style = getMessageTypeStyle(s);
                                                return <Chip key={s} label={s} size="small" sx={{ backgroundColor: style.bg, color: style.color, fontWeight: 600, fontSize: 10, height: 22 }} />;
                                            })}
                                        </Box>
                                    );
                                    return <Chip label={`${selected.length} types selected`} size="small" sx={{ backgroundColor: '#e0e7ff', color: '#3730a3', fontWeight: 600, fontSize: 10, height: 22 }} />;
                                }}
                                sx={{ fontSize: '0.8rem', minHeight: 36, borderRadius: 1.5 }}
                                MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
                            >
                                {ALL_MESSAGE_TYPES.map(t => {
                                    const style = getMessageTypeStyle(t);
                                    return (
                                        <MenuItem key={t} value={t} sx={{ py: 0.5 }}>
                                            <Checkbox checked={filterMsgTypes.includes(t)} size="small" sx={{ py: 0 }} />
                                            <ListItemText primary={
                                                <Chip label={t} size="small" sx={{ backgroundColor: style.bg, color: style.color, fontWeight: 600, fontSize: 11 }} />
                                            } />
                                        </MenuItem>
                                    );
                                })}
                            </Select>
                        </FormControl>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, ml: 'auto', flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', gap: 1.5 }}>
                            <Box sx={{ minWidth: 140 }}>
                                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.5, display: 'block' }}>
                                    Start Date
                                </Typography>
                                <TextField
                                    type="date" size="small" fullWidth value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                    sx={{ '& .MuiInputBase-root': { fontSize: '0.8rem', height: 36, borderRadius: 1.5, backgroundColor: '#fff' } }}
                                />
                            </Box>
                            <Box sx={{ minWidth: 140 }}>
                                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.5, display: 'block' }}>
                                    End Date
                                </Typography>
                                <TextField
                                    type="date" size="small" fullWidth value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                    sx={{ '& .MuiInputBase-root': { fontSize: '0.8rem', height: 36, borderRadius: 1.5, backgroundColor: '#fff' } }}
                                />
                            </Box>
                        </Box>
                        <Box
                            onClick={handleApplyFilters}
                            sx={{
                                display: 'flex', alignItems: 'center', gap: 1,
                                px: 2, py: 0.8, borderRadius: '10px', cursor: 'pointer',
                                border: '1px solid #e2e8f0', backgroundColor: '#fff',
                                color: '#64748b', height: 36, transition: 'all 0.25s ease',
                                '&:hover': { borderColor: '#cbd5e1', color: '#1e293b', backgroundColor: '#f1f5f9', transform: 'translateY(-1px)' },
                            }}
                        >
                            <FilterIcon sx={{ fontSize: 18 }} />
                            <Typography sx={{ fontSize: '0.82rem', fontWeight: 600 }}>Apply Filters</Typography>
                        </Box>
                    </Box>

                </Box>

                {/* ─── Table ─── */}
                <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
                    {loading && logs.length === 0 ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', py: 6 }}>
                            <CircularProgress size={36} sx={{ color: '#2563eb' }} />
                        </Box>
                    ) : !chargerId ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', py: 8 }}>
                            <Typography variant="h6" color="#64748b" mb={1}>No Charger Selected</Typography>
                            <Typography variant="body2" color="#64748b">Please select a charger from the dropdown above to view its OCPP logs.</Typography>
                        </Box>
                    ) : error && logs.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 6 }}>
                            <Typography color="error" variant="body2">{error}</Typography>
                        </Box>
                    ) : filteredLogs.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 6 }}>
                            <Typography variant="body2" color="#64748b">
                                No OCPP messages found matching the current filters.
                            </Typography>
                        </Box>
                    ) : (
                        <TableContainer sx={{ height: '100%' }}>
                            <Table stickyHeader size="small" sx={{ minWidth: 750 }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell scope="col" component="th"  sx={tableHeaderStyle} width={30}></TableCell>
                                        <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Message Type</TableCell>
                                        <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Direction</TableCell>
                                        <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Request Payload</TableCell>
                                        <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Request timestamp</TableCell>
                                        <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Response Payload</TableCell>
                                        <TableCell scope="col" component="th"  sx={tableHeaderStyle}>Response timestamp</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredLogs.map((log) => (
                                        <OcppLogRow
                                            key={log.id}
                                            log={log}
                                            isExpanded={expandedRows.has(log.id)}
                                            isReqPayloadOpen={openPayloadRows.has(`${log.id}-req`)}
                                            isResPayloadOpen={openPayloadRows.has(`${log.id}-res`)}
                                            onToggleMeter={toggleMeterRow}
                                            onTogglePayload={togglePayload}
                                        />
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Box>

                {/* ─── Pagination ─── */}
                {totalPages > 0 && (
                    <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', borderTop: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                        <Pagination
                            count={totalPages}
                            page={page + 1}
                            onChange={handlePageChange}
                            color="primary"
                            size="medium"
                            showFirstButton
                            showLastButton
                        />
                    </Box>
                )}
            </Card>
        </Box>
    );
}