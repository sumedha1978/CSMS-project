import { useState, useEffect, useRef } from 'react';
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
    Fade,
    TextField,
    Select,
    FormControl,
    Checkbox,
    ListItemText,
    MenuItem,
    Pagination,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import DotIcon from '@mui/icons-material/FiberManualRecord';
import ExportIcon from '@mui/icons-material/FileDownload';
import FilterIcon from '@mui/icons-material/FilterList';
import { cardStyle } from './chargerConstants';
import {
    ALL_MESSAGE_TYPES,
    getMessageTypeStyle,
    tableHeaderStyle,
    formatLogTimestamp,
    extractRequestTimestamp,
} from '../ocpp/ocppLogConstants';
import useOcppLogs from '../ocpp/useOcppLogs';
import OcppLogRow from '../ocpp/OcppLogRow';

// ═════════════════════════════════════════════════════════════════════════════
/**
 * OcppMessageLog — Charger detail panel view of OCPP logs.
 * Reuses the shared useOcppLogs hook and OcppLogRow component.
 * Unique to this panel: auto-scroll, Close button, indigo/purple theme.
 */
export default function OcppMessageLog({ chargerId, onClose }) {
    const [polling] = useState(true);

    // Expanded MeterValues rows
    const [expandedRows, setExpandedRows] = useState(new Set());
    // Inline payload expansion
    const [openPayloadRows, setOpenPayloadRows] = useState(new Set());

    const logPanelRef = useRef(null);

    // ─── Shared hook ─────────────────────────────────────────────────────────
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

    // ─── Auto-scroll to panel on open ────────────────────────────────────────
    useEffect(() => {
        const timer = setTimeout(() => {
            if (logPanelRef.current) {
                logPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 150);
        return () => clearTimeout(timer);
    }, [chargerId]);

    const handlePageChange = (event, value) => {
        setPage(value - 1);
        fetchLogs(true, value - 1);
    };

    // ─── Row toggles ─────────────────────────────────────────────────────────
    const toggleMeterRow = (logId) => {
        setExpandedRows(prev => {
            const next = new Set(prev);
            if (next.has(logId)) next.delete(logId); else next.add(logId);
            return next;
        });
    };

    const togglePayload = (logId, type) => {
        setOpenPayloadRows(prev => {
            const next = new Set(prev);
            const key = `${logId}-${type}`;
            if (next.has(key)) next.delete(key); else next.add(key);
            return next;
        });
    };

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
        <Fade in timeout={400}>
            <Card ref={logPanelRef} sx={{
                ...cardStyle, 
                overflow: 'hidden',
                border: '1px solid #c7d2fe',
                boxShadow: '0 4px 24px rgba(99, 102, 241, 0.10)',
                display: 'flex',
                flexDirection: 'column',
                height: 700, // Fixed height for detail panel log
                minHeight: 0
            }}>
                {/* ─── Header ─── */}
                <Box sx={{
                    p: 2, px: 3,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
                    borderBottom: '1px solid #c7d2fe',
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Typography variant="h6" fontWeight={800} color="#3730a3" sx={{ letterSpacing: '-0.3px' }}>
                            Message Log
                        </Typography>
                        <Chip label={chargerId} size="small" sx={{
                            backgroundColor: '#4f46e5', color: '#fff',
                            fontWeight: 700, fontFamily: 'monospace', fontSize: 12,
                        }} />
                        {polling && (
                            <Box sx={{
                                display: 'flex', alignItems: 'center', gap: 0.5,
                                px: 1.5, py: 0.25, borderRadius: 1,
                                backgroundColor: 'rgba(34,197,94,0.1)',
                                border: '1px solid rgba(34,197,94,0.25)',
                            }}>
                                <DotIcon sx={{
                                    fontSize: 10, color: '#22c55e',
                                    animation: 'pulse 1.5s ease-in-out infinite',
                                    '@keyframes pulse': {
                                        '0%, 100%': { opacity: 1 },
                                        '50%': { opacity: 0.3 },
                                    },
                                }} />
                                <Typography variant="caption" sx={{ color: '#16a34a', fontWeight: 700, fontSize: '0.65rem', letterSpacing: '0.1em' }}>
                                    REAL TIME
                                </Typography>
                            </Box>
                        )}
                        <Typography variant="caption" sx={{ color: '#6366f1', ml: 0.5 }}>
                            {totalElements > 0 ? `${totalElements} messages found` : `${logs.length} messages`}
                            {totalPages > 0 && ` • Page ${page + 1} of ${totalPages}`}
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                        <Box
                            onClick={handleExportCSV}
                            sx={{
                                display: 'flex', alignItems: 'center', gap: 1,
                                px: 2, py: 0.8, borderRadius: '10px', cursor: 'pointer',
                                border: '1px solid #e2e8f0', backgroundColor: '#fff',
                                color: '#64748b', transition: 'all 0.25s ease',
                                '&:hover': { borderColor: '#cbd5e1', color: '#1e293b', backgroundColor: '#f1f5f9', transform: 'translateY(-1px)' },
                            }}
                        >
                            <ExportIcon sx={{ fontSize: 16 }} />
                            <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.75rem' }}>
                                Export Logs
                            </Typography>
                        </Box>
                        <Tooltip title="Refresh now">
                            <IconButton aria-label="action"  size="small" onClick={() => fetchLogs(true, 0)} sx={{ color: '#4f46e5' }}>
                                <RefreshIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Close">
                            <IconButton aria-label="action"  size="small" onClick={onClose} sx={{ color: '#6366f1' }}>
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Box>

                {/* ─── Filter Bar ─── */}
                <Box sx={{
                    px: 3, py: 1.5,
                    display: 'flex', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap',
                    backgroundColor: '#f8fafc',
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
                <Box sx={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
                    {loading && logs.length === 0 ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                            <CircularProgress size={36} sx={{ color: '#6366f1' }} />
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
                            <Table stickyHeader sx={{ minWidth: 750 }}>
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
                    <Box sx={{ p: 1.5, display: 'flex', justifyContent: 'center', borderTop: '1px solid #c7d2fe', backgroundColor: '#eef2ff' }}>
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
        </Fade>
    );
}
