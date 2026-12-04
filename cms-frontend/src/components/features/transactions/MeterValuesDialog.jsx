import { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Box,
    Typography,
    IconButton,
    Chip,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Tabs,
    Tab,
    Button,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EnergyIcon from '@mui/icons-material/ElectricBolt';
import BillingIcon from '@mui/icons-material/Receipt';
import StopIcon from '@mui/icons-material/Stop';
import toast from 'react-hot-toast';
import { handleApiError } from '../../../utils/errorHandler';
import transactionService from '../../../services/transactions/transactionService';
import { useGlobalWebSocket } from '../../../contexts/WebSocketContext';
import {
    getStatusColor,
    formatDate,
    formatEnergy,
    formatCurrency,
    formatDuration,
    calculateDuration,
} from './transactionUtils';
import { translateMeasurand } from '../../../utils/ocppTranslator';
import MeterValuesChart from './MeterValuesChart';
import TransactionSummaryPanel from './TransactionSummaryPanel';

const safeFormatTimestamp = (ts) => {
    if (!ts) return '—';
    let formattedTs = ts;
    if (typeof formattedTs === 'string' && !formattedTs.endsWith('Z') && !formattedTs.includes('+')) {
        formattedTs += 'Z';
    }
    const date = new Date(formattedTs);
    return isNaN(date.getTime())
        ? '—'
        : date.toLocaleString('en-IN', {
              timeZone: 'Asia/Kolkata',
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
          });
};

const flattenReading = (item) => {
    if (!item) return [];
    if (item.payload && typeof item.payload === 'object' && !Array.isArray(item.payload)) {
        const keys = Object.keys(item.payload).filter(k => !k.endsWith('_unit') && !k.endsWith('_format') && !k.endsWith('_context'));
        return keys.map(key => ({
            timestamp: item.timestamp,
            measurand: key,
            value: item.payload[key],
            unit: item.payload[`${key}_unit`] || '',
            context: item.payload[`${key}_context`] || '',
            format: item.payload[`${key}_format`] || '',
            phase: item.payload[`${key}_phase`] || null
        }));
    } else if (item.samples && Array.isArray(item.samples)) {
        return item.samples.map(sample => ({
            timestamp: item.timestamp,
            measurand: sample.measurand,
            value: sample.value,
            unit: sample.unit || '',
            context: sample.context || '',
            format: sample.format || '',
            phase: sample.phase || null,
            powerW: sample.powerW,
            energyWh: sample.energyWh
        }));
    } else {
        return [item];
    }
};

/**
 * Meter Values Dialog
 * Shows detailed meter readings and billing info for a transaction
 */
export default function MeterValuesDialog({ open, onClose, transaction, customerName, onRefresh }) {
    const { wsMeterValues } = useGlobalWebSocket();
    const [restMeterValues, setRestMeterValues] = useState([]);
    const [billing, setBilling] = useState(null);
    const [loading, setLoading] = useState(false);
    const [tabValue, setTabValue] = useState(0);
    const [stopDialogOpen, setStopDialogOpen] = useState(false);
    const [stopping, setStopping] = useState(false);

    const isActive = transaction ? ['CREATED', 'ACTIVE'].includes(transaction.state) : false;

    const handleOpenStopDialog = () => {
        setStopDialogOpen(true);
    };

    const handleCloseStopDialog = () => {
        setStopDialogOpen(false);
    };

    const handleRemoteStop = async () => {
        setStopping(true);
        try {
            await transactionService.remoteStop(transaction.chargerId, transaction.transactionId);
            toast.success(`Remote stop request sent for transaction #${transaction.transactionId}`);
            handleCloseStopDialog();
            onClose(); // close details dialog
            if (onRefresh) {
                onRefresh();
            }
        } catch (error) {
            handleApiError(error, 'Remote stop failed');
        } finally {
            setStopping(false);
        }
    };

    // Combine REST baseline with live WebSocket updates, deduplicating by timestamp + measurand
    const meterValues = useMemo(() => {
        const map = new Map();

        // Add REST readings (already flattened)
        restMeterValues.forEach(mv => {
            if (mv && mv.timestamp && mv.measurand) {
                const key = `${mv.timestamp}-${mv.measurand}`;
                map.set(key, mv);
            }
        });

        // Add WS readings
        const wsReadings = transaction ? wsMeterValues[transaction.transactionId] : null;
        if (wsReadings) {
            wsReadings.forEach(mv => {
                if (mv && mv.timestamp && mv.measurand) {
                    const key = `${mv.timestamp}-${mv.measurand}`;
                    map.set(key, mv);
                }
            });
        }

        // Return chronologically sorted (ascending)
        return Array.from(map.values()).sort((a, b) => {
            const timeA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
            const timeB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
            return timeA - timeB;
        });
    }, [restMeterValues, wsMeterValues, transaction]);

    const chartData = useMemo(() => {
        if (!meterValues.length) return [];

        const grouped = meterValues.reduce((acc, curr) => {
            let ts = curr.timestamp;
            if (!ts) return acc;
            if (typeof ts === 'string' && !ts.endsWith('Z') && !ts.includes('+')) {
                ts += 'Z';
            }
            const date = new Date(ts);
            if (isNaN(date.getTime())) return acc;
            const timeStr = date.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
            
            // Group by 2-minute intervals
            const mins = date.getMinutes();
            const roundedMins = Math.floor(mins / 2) * 2;
            const bucketKey = `${timeStr.split(':')[0]}:${String(roundedMins).padStart(2, '0')}`;
            if (!acc[bucketKey]) {
                acc[bucketKey] = { time: bucketKey, timestamp: date.getTime(), powerKw: 0, soc: null };
            }

            const payload = curr.payload || curr;

            let powerW = null;
            if (payload['Power.Active.Import'] != null) {
                powerW = parseFloat(payload['Power.Active.Import']);
            } else if (curr.measurand === 'Power.Active.Import' && curr.value != null) {
                powerW = parseFloat(curr.value);
            } else if (curr.powerW != null) {
                powerW = parseFloat(curr.powerW);
            }

            if (powerW != null) {
                acc[bucketKey].powerKw = powerW / 1000;
            }

            let soc = null;
            if (payload['SoC'] != null) {
                soc = parseFloat(payload['SoC']);
            } else if (curr.measurand === 'SoC' && curr.value != null) {
                soc = parseFloat(curr.value);
            }

            if (soc != null) {
                acc[bucketKey].soc = soc;
            }

            return acc;
        }, {});

        return Object.values(grouped).sort((a, b) => a.timestamp - b.timestamp);
    }, [meterValues]);

    const fetchDetails = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const meterData = await transactionService.getMeterValues(transaction.transactionId);
            const flatMeterData = Array.isArray(meterData) ? meterData.flatMap(flattenReading) : [];
            setRestMeterValues(flatMeterData);

            try {
                const billingData = await transactionService.getBillingByTransaction(transaction.transactionId);
                setBilling(billingData);
            } catch (e) {
                setBilling(null);
            }
        } catch (error) {
            console.error('Failed to fetch meter values:', error);
        } finally {
            if (!silent) setLoading(false);
        }
    }, [transaction]);

    useEffect(() => {
        if (open && transaction) {
            setRestMeterValues([]); // clear old data first
            fetchDetails();
        }
    }, [open, transaction, fetchDetails]);

    if (!transaction) return null;

    const statusColors = getStatusColor(transaction.state);
    const duration = calculateDuration(transaction.startTime, transaction.endTime);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    maxHeight: '90vh',
                },
            }}
        >
            <DialogTitle
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    pb: 1,
                }}
            >
                <Box>
                    <Typography variant="h5" fontWeight={700} color="#0f172a">
                        Transaction #{transaction.transactionId}
                    </Typography>
                    <Typography variant="body2" color="#64748b" mt={0.5}>
                        Detailed meter readings and billing information
                    </Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                    {isActive && (
                        <Button
                            variant="contained"
                            color="error"
                            size="small"
                            startIcon={<StopIcon sx={{ fontSize: 16 }} />}
                            onClick={handleOpenStopDialog}
                            sx={{
                                textTransform: 'none',
                                fontWeight: 700,
                                py: 0.5,
                                px: 1.8,
                                borderRadius: 1.5,
                                backgroundColor: '#dc2626',
                                boxShadow: 'none',
                                '&:hover': {
                                    backgroundColor: '#b91c1c',
                                }
                            }}
                        >
                            Stop Session
                        </Button>
                    )}
                    <IconButton aria-label="action"  onClick={onClose} sx={{ color: '#64748b' }}>
                        <CloseIcon />
                    </IconButton>
                </Box>
            </DialogTitle>

            <DialogContent dividers sx={{ p: 0 }}>
                {loading ? (
                    <Box display="flex" justifyContent="center" alignItems="center" py={8}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        {/* Summary Section */}
                        <TransactionSummaryPanel
                            transaction={transaction}
                            customerName={customerName}
                            duration={duration}
                            statusColors={statusColors}
                            formatDuration={formatDuration}
                            formatEnergy={formatEnergy}
                            formatDate={formatDate}
                        />

                        {/* Billing Info */}
                        {billing && (
                            <Box sx={{ p: 3, borderBottom: '1px solid #e2e8f0' }}>
                                <Box display="flex" alignItems="center" gap={1} mb={2}>
                                    <Box
                                        sx={{
                                            width: 36,
                                            height: 36,
                                            borderRadius: 2,
                                            background: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <BillingIcon sx={{ color: '#16a34a', fontSize: 18 }} />
                                    </Box>
                                    <Typography variant="h6" fontWeight={700} color="#0f172a">
                                        Billing Information
                                    </Typography>
                                </Box>

                                <Box
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
                                        gap: 3,
                                        p: 2,
                                        backgroundColor: '#f0fdf4',
                                        borderRadius: 2,
                                        border: '1px solid #bbf7d0',
                                    }}
                                >
                                    <Box>
                                        <Typography variant="caption" color="#64748b">
                                            Energy Charged
                                        </Typography>
                                        <Typography variant="body1" fontWeight={700} color="#0f172a">
                                            {billing.energyKwh?.toFixed(2)} kWh
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="caption" color="#64748b">
                                            Rate per kWh
                                        </Typography>
                                        <Typography variant="body1" fontWeight={700} color="#0f172a">
                                            {formatCurrency(billing.ratePerKwh)}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="caption" color="#64748b">
                                            Total Amount
                                        </Typography>
                                        <Typography variant="body1" fontWeight={700} color="#16a34a">
                                            {formatCurrency(billing.totalAmount)}
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="caption" color="#64748b">
                                            Status
                                        </Typography>
                                        <Chip
                                            label={billing.status}
                                            size="small"
                                            sx={{
                                                backgroundColor: billing.status === 'GENERATED' ? '#dcfce7' : '#fef3c7',
                                                color: billing.status === 'GENERATED' ? '#16a34a' : '#ca8a04',
                                                fontWeight: 600,
                                                mt: 0.5,
                                            }}
                                        />
                                    </Box>
                                </Box>
                            </Box>
                        )}

                        {/* Tabs Navigation */}
                        {meterValues.length > 0 && (
                            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3, mt: 1 }}>
                                <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} aria-label="meter values tabs">
                                    <Tab label="Analytics Overview" />
                                    <Tab label="Raw Data Table" />
                                </Tabs>
                            </Box>
                        )}

                        {/* Analytics Overview Tab */}
                        {tabValue === 0 && meterValues.length > 0 && (
                            <MeterValuesChart chartData={chartData} />
                        )}

                        {/* Raw Data Table Tab */}
                        {tabValue === 1 && (
                            <Box sx={{ p: 3 }}>
                                <TableContainer
                                    component={Paper}
                                    sx={{
                                        boxShadow: 'none',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: 2,
                                        maxHeight: 500,
                                    }}
                                >
                                    <Table size="small" stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell scope="col" component="th"  sx={{ fontWeight: 600, backgroundColor: '#f8fafc' }}>
                                                    Timestamp
                                                </TableCell>
                                                <TableCell scope="col" component="th"  sx={{ fontWeight: 600, backgroundColor: '#f8fafc' }}>
                                                    Metric (Readable)
                                                </TableCell>
                                                <TableCell scope="col" component="th"  sx={{ fontWeight: 600, backgroundColor: '#f8fafc' }}>
                                                    Value
                                                </TableCell>
                                                <TableCell scope="col" component="th"  sx={{ fontWeight: 600, backgroundColor: '#f8fafc' }}>
                                                    Unit
                                                </TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {meterValues.flatMap((mv, index) => {
                                                if (mv.payload) {
                                                    const keys = Object.keys(mv.payload).filter(k => !k.endsWith('_unit') && !k.endsWith('_format') && !k.endsWith('_context'));
                                                    return keys.map((key, i) => (
                                                        <TableRow key={`${index}-${i}`} sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}>
                                                            <TableCell>
                                                                {safeFormatTimestamp(mv.timestamp)}
                                                            </TableCell>
                                                            <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                                                <Typography variant="body2" fontWeight={600} color="#0f172a">
                                                                    {translateMeasurand(key) || key}
                                                                </Typography>
                                                                <Typography variant="caption" color="#64748b" display="block">
                                                                    Raw: {key}
                                                                </Typography>
                                                            </TableCell>
                                                            <TableCell>
                                                                <Typography fontWeight={600} color="#2563eb">
                                                                    {mv.payload[key] || '—'}
                                                                </Typography>
                                                            </TableCell>
                                                            <TableCell>
                                                                {mv.payload[`${key}_unit`] || '—'}
                                                            </TableCell>
                                                        </TableRow>
                                                    ));
                                                }

                                                return [
                                                    <TableRow key={index} sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}>
                                                        <TableCell>
                                                            {safeFormatTimestamp(mv.timestamp)}
                                                        </TableCell>
                                                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                                            <Typography variant="body2" fontWeight={600} color="#0f172a">
                                                                {translateMeasurand(mv.measurand) || '—'}
                                                            </Typography>
                                                            <Typography variant="caption" color="#64748b" display="block">
                                                                Raw: {mv.measurand || '—'}
                                                            </Typography>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Typography fontWeight={600} color="#2563eb">
                                                                {mv.value || '—'}
                                                            </Typography>
                                                        </TableCell>
                                                        <TableCell>
                                                            {mv.unit || '—'}
                                                        </TableCell>
                                                    </TableRow>
                                                ];
                                            })}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Box>
                        )}

                        {/* Empty State */}
                        {meterValues.length === 0 && !loading && (
                            <Box
                                sx={{
                                    p: 6,
                                    textAlign: 'center',
                                }}
                            >
                                <EnergyIcon sx={{ fontSize: 48, color: '#cbd5e1', mb: 2 }} />
                                <Typography variant="h6" color="#64748b">
                                    No meter readings available
                                </Typography>
                                <Typography variant="body2" color="#64748b">
                                    Meter values will appear here once the charging session generates data.
                                </Typography>
                            </Box>
                        )}
                    </>
                )}
            </DialogContent>

            {/* Remote Stop Confirmation Dialog */}
            <Dialog
                open={stopDialogOpen}
                onClose={handleCloseStopDialog}
                maxWidth="xs"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        fontWeight: 700,
                        fontSize: '1.15rem',
                        borderBottom: '1px solid #e2e8f0',
                        pb: 1.8,
                    }}
                >
                    Stop Charging Session
                </DialogTitle>
                <DialogContent sx={{ pt: 2.5, pb: 1.5 }}>
                    <Typography sx={{ fontSize: '0.85rem', color: '#64748b' }}>
                        Are you sure you want to remotely stop transaction <strong>#{transaction.transactionId}</strong> on charger <strong>{transaction.chargerId}</strong>?
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
                    <Button
                        onClick={handleCloseStopDialog}
                        disabled={stopping}
                        sx={{
                            color: '#64748b',
                            fontWeight: 600,
                            fontSize: '0.82rem',
                            textTransform: 'none',
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleRemoteStop}
                        disabled={stopping}
                        startIcon={stopping ? <CircularProgress size={16} color="inherit" /> : <StopIcon sx={{ fontSize: 16 }} />}
                        sx={{
                            backgroundColor: '#dc2626',
                            borderRadius: 2,
                            px: 2.5,
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            textTransform: 'none',
                            boxShadow: 'none',
                            '&:hover': {
                                backgroundColor: '#b91c1c',
                            },
                            '&:disabled': {
                                backgroundColor: '#fca5a5',
                                color: '#ef4444',
                            },
                        }}
                    >
                        {stopping ? 'Stopping...' : 'Stop Session'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Dialog>
    );
}
