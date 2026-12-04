import React, { useState } from 'react';
import {
    Dialog, DialogContent, Button, Typography, Box,
    FormControl, Select, MenuItem, TextField, Checkbox, IconButton, ListItemText
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { TYPE_CONFIG } from './alertConstants';
import alertService from '../../../services/alerts/alertService';
import { downloadCsvBlob } from '../../../utils/downloadCsv';

export default function ExportDialogCSV({ open, onClose, chargerId, siteid }) {
    const [severityAll, setSeverityAll] = useState(true);
    const [severityCritical, setSeverityCritical] = useState(true);
    const [severityWarning, setSeverityWarning] = useState(true);

    const [typeFilter, setTypeFilter] = useState([]);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const [statusUnresolved, setStatusUnresolved] = useState(true);
    const [statusResolved, setStatusResolved] = useState(true);


    const fetchAlertData = async () => {
        try {
            const payload = {
                chargerId,
                sortBy: 'createdAt',
                sortDirection: 'DESC'
            };
            if (severityCritical && !severityWarning) {
                payload.severity = 'CRITICAL';
            } else if (!severityCritical && severityWarning) {
                payload.severity = 'WARNING';
            }
            if (statusResolved && !statusUnresolved) {
                payload.resolved = true;
            } else if (!statusResolved && statusUnresolved) {
                payload.resolved = false;
            }
            if (typeFilter.length > 0) {
                payload.types = typeFilter;
            }
            if (fromDate || toDate) {
                payload.createdAtRangeValid = true;
                if (fromDate) {
                    payload.startDate = `${fromDate}T00:00:00.000Z`;
                }
                if (toDate) {
                    payload.endDate = `${toDate}T23:59:59.999Z`;
                }
            }

            const blob = await alertService.exportAlerts(payload, siteid);
            if (!blob || blob.size === 0) {
                console.error('No alerts found to export');
                return;
            }
            downloadCsvBlob(blob, `${chargerId}_alerts_.csv`);
            handleClose();
        } catch (error) {
            try {
                if (error?.response?.data instanceof Blob) {
                    alert('No alerts found to export');
                } else {
                    alert('No alerts found to export');
                }
            } catch (e) {
                alert('No alerts found to export',e);
            }
        }
    };

    const handleToggleAllSeverity = (checked) => {
        setSeverityAll(checked);
        setSeverityCritical(checked);
        setSeverityWarning(checked);
    };

    const handleTypeChange = (event) => {
        const { value } = event.target;
        if (value.includes('all')) {
            setTypeFilter([]);
        } else {
            setTypeFilter(typeof value === 'string' ? value.split(',') : value);
        }
    };

    const handleClose = () => {
        setSeverityAll(true);
        setSeverityCritical(true);
        setSeverityWarning(true);
        setTypeFilter([]);
        setFromDate('');
        setToDate('');
        setStatusUnresolved(true);
        setStatusResolved(true);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: '24px',
                    p: 1.5,
                    backgroundColor: '#fff',
                    boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.08)'
                }
            }}
        >
            <Box display="flex" justifyContent="space-between" alignItems="center" px={2} pt={2} pb={1}>
                <Typography fontWeight={800} sx={{ fontSize: '1.2rem', color: '#0f172a' }}>
                    Export Alerts: {chargerId}
                </Typography>
                <IconButton aria-label="action"  onClick={handleClose} size="small" sx={{ color: '#64748b' }}>
                    <CloseIcon sx={{ fontSize: 20 }} />
                </IconButton>
            </Box>

            <DialogContent sx={{ px: 2, py: 1 }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={3} mb={1}>

                    <Box display="flex" flexDirection="column" gap={3} sx={{ width: '45%' }}>

                        <Box display="flex" flexDirection="column" gap={1}>
                            <Typography fontWeight={800} sx={{ color: '#64748b', fontSize: '0.72rem', letterSpacing: '0.05em', mb: 0.5 }}>
                                SEVERITY
                            </Typography>

                            <Box display="flex" alignItems="center" gap={1}>
                                <Checkbox checked={severityAll} onChange={(e) => handleToggleAllSeverity(e.target.checked)} size="small" sx={{ p: 0 }} />
                                <Typography fontWeight={600} sx={{ fontSize: '0.82rem', color: '#334155' }}>All Severity</Typography>
                            </Box>

                            <Box display="flex" alignItems="center" gap={1}>
                                <Checkbox checked={severityCritical} onChange={(e) => { setSeverityCritical(e.target.checked); if (!e.target.checked) setSeverityAll(false); }} size="small" sx={{ p: 0, '&.Mui-checked': { color: '#dc2626' } }} />
                                <Typography fontWeight={700} sx={{ fontSize: '0.82rem', color: '#dc2626' }}>Critical</Typography>
                            </Box>

                            <Box display="flex" alignItems="center" gap={1}>
                                <Checkbox checked={severityWarning} onChange={(e) => { setSeverityWarning(e.target.checked); if (!e.target.checked) setSeverityAll(false); }} size="small" sx={{ p: 0, '&.Mui-checked': { color: '#ea580c' } }} />
                                <Typography fontWeight={700} sx={{ fontSize: '0.82rem', color: '#ea580c' }}>Warning</Typography>
                            </Box>

                        </Box>

                        <Box display="flex" flexDirection="column" gap={1.5}>
                            <Typography fontWeight={800} sx={{ color: '#64748b', fontSize: '0.72rem', letterSpacing: '0.05em', mb: 0.5 }}>
                                STATUS
                            </Typography>

                            <Box display="flex" alignItems="center" gap={1}>
                                <Checkbox checked={statusUnresolved} onChange={(e) => setStatusUnresolved(e.target.checked)} size="small" sx={{ p: 0 }} />
                                <Box sx={{
                                    maxWidth: 100, 
                                    flex: 1, backgroundColor: '#fee2e2', color: '#dc2626', px: 1, py: 0.4,
                                    borderRadius: '10px', textAlign: 'center', fontSize: '0.75rem', fontWeight: 700,
                                    border: '1px solid #fca5a5'
                                }}>
                                    Unresolved
                                </Box>
                            </Box>

                            <Box display="flex" alignItems="center" gap={1}>
                                <Checkbox checked={statusResolved} onChange={(e) => setStatusResolved(e.target.checked)} size="small" sx={{ p: 0 }} />
                                <Box sx={{
                                    maxWidth: 100, 
                                    flex: 1, backgroundColor: '#dcfce7', color: '#16a34a', px: 1, py: 0.4,
                                    borderRadius: '10px', textAlign: 'center', fontSize: '0.75rem', fontWeight: 700,
                                    border: '1px solid #86efac'
                                }}>
                                    Resolved
                                </Box>
                            </Box>
                        </Box>
                    </Box>

                    <Box display="flex" flexDirection="column" gap={3} sx={{ width: '52%' }}>

                        <Box display="flex" flexDirection="column">
                            <Typography fontWeight={800} sx={{ color: '#64748b', fontSize: '0.72rem', letterSpacing: '0.05em', mb: 1.2 }}>
                                ALERT TYPE
                            </Typography>
                            <FormControl fullWidth size="small">
                                <Select inputProps={{ 'aria-label': 'Select option' }} 
                                    multiple
                                    value={typeFilter}
                                    onChange={handleTypeChange}
                                    displayEmpty
                                    renderValue={(selected) => {
                                        if (selected.length === 0) {
                                            return <Typography sx={{ fontSize: '0.82rem', color: '#64748b' }}>All Types</Typography>;
                                        }
                                        return selected.map(key => TYPE_CONFIG[key]?.label || key).join(', ');
                                    }}
                                    sx={{
                                        backgroundColor: '#fff',
                                        borderRadius: '12px',
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0', borderWidth: '1.5px' },
                                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#cbd5e1' },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#2563eb', borderWidth: '2px' },
                                        fontSize: '0.82rem',
                                        color: '#334155'
                                    }}
                                >
                                    <MenuItem value="all">
                                        <Checkbox checked={typeFilter.length === 0} size="small" />
                                        <ListItemText primary="All Types" primaryTypographyProps={{ fontSize: '0.82rem' }} />
                                    </MenuItem>
                                    {Object.entries(TYPE_CONFIG).map(([key, config]) => (
                                        <MenuItem key={key} value={key}>
                                            <Checkbox checked={typeFilter.includes(key)} size="small" />
                                            <ListItemText primary={config.label} primaryTypographyProps={{ fontSize: '0.82rem' }} />
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Box>

                        <Box display="flex" flexDirection="column" gap={1}>
                            <Typography fontWeight={800} sx={{ color: '#64748b', fontSize: '0.72rem', letterSpacing: '0.05em' }}>
                                START DATE
                            </Typography>
                            <TextField
                                type="date"
                                size="small"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    backgroundColor: '#fff',
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '12px',
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0', borderWidth: '1.5px' },
                                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#cbd5e1' },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#2563eb' }
                                    },
                                    '& .MuiInputBase-input': { fontSize: '0.82rem', color: '#334155' }
                                }}
                            />
                        </Box>

                        <Box display="flex" flexDirection="column" gap={1}>
                            <Typography fontWeight={800} sx={{ color: '#64748b', fontSize: '0.72rem', letterSpacing: '0.05em' }}>
                                END DATE
                            </Typography>
                            <TextField
                                type="date"
                                size="small"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    backgroundColor: '#fff',
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '12px',
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0', borderWidth: '1.5px' },
                                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#cbd5e1' },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#2563eb' }
                                    },
                                    '& .MuiInputBase-input': { fontSize: '0.82rem', color: '#334155' }
                                }}
                            />
                        </Box>
                    </Box>

                </Box>

                <Box display="flex" justifyContent="center" alignItems="center" gap={3} mt={4} mb={1}>
                    <Button
                        onClick={handleClose}
                        variant="text"
                        sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            color: '#2563eb',
                            fontSize: '0.85rem',
                            '&:hover': { backgroundColor: '#f1f5f9' }
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={fetchAlertData}
                        variant="contained"
                        sx={{
                            textTransform: 'none',
                            borderRadius: '14px',
                            fontWeight: 700,
                            px: 4,
                            py: 1,
                            backgroundColor: '#2563eb',
                            fontSize: '0.85rem',
                            boxShadow: 'none',
                            '&:hover': {
                                backgroundColor: '#1d4ed8',
                                boxShadow: 'none'
                            }
                        }}
                    >
                        Export Alerts
                    </Button>
                </Box>
            </DialogContent>
        </Dialog>
    );
}