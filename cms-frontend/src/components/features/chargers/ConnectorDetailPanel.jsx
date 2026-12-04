import { useState } from 'react';
import {
    Box,
    Typography,
    Chip,
    Skeleton,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    CircularProgress,
} from '@mui/material';
import ConnectorIcon from '@mui/icons-material/Cable';
import PlayIcon from '@mui/icons-material/PlayArrow';
import Icon from '@mdi/react';
import { mdiEvPlugCcs2 } from '@mdi/js';
import { connectorStatusColors } from './chargerUtils';
import customerService from '../../../services/customers/customerService';
import chargerService from '../../../services/chargers/chargerService';
import toast from 'react-hot-toast';
import { handleApiError } from '../../../utils/errorHandler';

/**
 * Expandable connector detail panel shown when a charger row is expanded.
 * Displays a card grid with each connector's status, error codes, type, and last update.
 * Now includes Remote Start functionality.
 *
 * @param {Object} props
 * @param {string} props.chargerId - The parent charger ID
 * @param {Array} props.connectors - Array of connector objects for this charger
 * @param {Function} props.onRefresh - Callback to refresh the parent charger status
 */
export default function ConnectorDetailPanel({ chargerId, connectors = [], onRefresh }) {
    const [startDialogOpen, setStartDialogOpen] = useState(false);
    const [selectedConnectorId, setSelectedConnectorId] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [selectedCustomerId, setSelectedCustomerId] = useState('');
    const [loadingCustomers, setLoadingCustomers] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    if (connectors.length === 0) return null;

    const handleOpenStartDialog = async (connectorId) => {
        setSelectedConnectorId(connectorId);
        setStartDialogOpen(true);
        setLoadingCustomers(true);
        try {
            const data = await customerService.getAllCustomers();
            setCustomers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to load customers:', error);
            toast.error('Failed to load customer list');
        } finally {
            setLoadingCustomers(false);
        }
    };

    const handleCloseStartDialog = () => {
        setStartDialogOpen(false);
        setSelectedConnectorId(null);
        setSelectedCustomerId('');
    };

    const handleRemoteStart = async () => {
        if (!selectedCustomerId) {
            toast.error('Please select a customer');
            return;
        }
        setSubmitting(true);
        try {
            await chargerService.remoteStart(chargerId, selectedConnectorId, selectedCustomerId);
            toast.success(`Remote start request sent to ${chargerId} (Connector #${selectedConnectorId})`);
            handleCloseStartDialog();
            if (onRefresh) {
                onRefresh();
            }
        } catch (error) {
            handleApiError(error, 'Remote start failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Box
            sx={{
                mx: 3, my: 1.5, p: 2,
                backgroundColor: '#f8fafc',
                borderRadius: 2,
                border: '1px solid #e2e8f0',
            }}
        >
            <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                <ConnectorIcon sx={{ fontSize: 18, color: '#2563eb' }} />
                <Typography sx={{ fontWeight: 700, fontSize: '0.82rem', color: '#334155' }}>
                    Connector Details — {chargerId}
                </Typography>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 1.5 }}>
                {connectors.map(conn => {
                    const s = connectorStatusColors[conn.status];
                    if (!s) {
                        return (
                            <Box key={conn.connectorId} sx={{ p: 2, borderRadius: 2, backgroundColor: '#fff', border: '1px solid #e2e8f0' }}>
                                <Skeleton variant="rounded" width="100%" height={40} />
                            </Box>
                        );
                    }

                    const canRemoteStart = ['Available', 'Preparing'].includes(conn.status);

                    return (
                        <Box
                            key={conn.connectorId}
                            sx={{
                                p: 2, borderRadius: 2, backgroundColor: '#fff',
                                border: `1px solid ${s.border}`,
                                transition: 'all 0.2s ease',
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                minHeight: 180,
                                '&:hover': { boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
                            }}
                        >
                            <Box>
                                {/* Header */}
                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1.5}>
                                    <Typography sx={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f172a' }}>
                                        Connector #{conn.connectorId}
                                    </Typography>
                                    <Chip
                                        label={conn.status}
                                        size="small"
                                        sx={{
                                            fontWeight: 700, fontSize: '0.7rem', height: 24,
                                            backgroundColor: s.bg, color: s.color, border: `1px solid ${s.border}`,
                                        }}
                                    />
                                </Box>

                                {/* Detail rows */}
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                    <DetailRow label="Error Code" value={conn.errorCode || '—'} valueColor={conn.errorCode === 'NoError' ? '#16a34a' : '#dc2626'} />
                                    <DetailRow label="Connector Type">
                                        {conn.connectorType ? <Icon path={mdiEvPlugCcs2} size={1} /> : null}
                                    </DetailRow>
                                    {conn.vendorErrorCode && (
                                        <DetailRow label="Vendor Error" value={conn.vendorErrorCode} valueColor="#dc2626" />
                                    )}
                                    {conn.connectorType && (
                                        <DetailRow label="Type" value={conn.connectorType} valueColor="#334155" />
                                    )}
                                    <DetailRow
                                        label="Last Update"
                                        value={conn.lastStatusUpdate
                                            ? new Date(conn.lastStatusUpdate).toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).replace('T', ' ')
                                            : '—'}
                                        valueColor="#64748b"
                                    />
                                </Box>
                            </Box>

                            {/* Remote Action */}
                            {canRemoteStart && (
                                <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end' }}>
                                    <Button
                                        variant="contained"
                                        size="small"
                                        color="primary"
                                        startIcon={<PlayIcon sx={{ fontSize: 16 }} />}
                                        onClick={() => handleOpenStartDialog(conn.connectorId)}
                                        sx={{
                                            fontSize: '0.72rem',
                                            fontWeight: 700,
                                            py: 0.5,
                                            px: 1.8,
                                            borderRadius: 1.5,
                                            textTransform: 'none',
                                            backgroundColor: '#2563eb',
                                            boxShadow: 'none',
                                            '&:hover': {
                                                backgroundColor: '#1d4ed8',
                                                boxShadow: '0 2px 6px rgba(37, 99, 235, 0.2)',
                                            }
                                        }}
                                    >
                                        Remote Start
                                    </Button>
                                </Box>
                            )}
                        </Box>
                    );
                })}
            </Box>

            {/* Remote Start Confirmation Dialog */}
            <Dialog
                open={startDialogOpen}
                onClose={handleCloseStartDialog}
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
                    Remotely Start Charging
                </DialogTitle>
                <DialogContent sx={{ pt: 2.5, pb: 1.5 }}>
                    <Typography sx={{ fontSize: '0.85rem', color: '#64748b', mb: 2 }}>
                        Authorize and start a remote session on charger <strong>{chargerId}</strong> (Connector #{selectedConnectorId}). Please select the customer starting the charge.
                    </Typography>

                    {loadingCustomers ? (
                        <Box display="flex" justifyContent="center" py={2}>
                            <CircularProgress size={24} />
                        </Box>
                    ) : (
                        <FormControl fullWidth size="small" sx={{ mt: 1 }}>
                            <InputLabel id="customer-select-label">Select Customer *</InputLabel>
                            <Select inputProps={{ 'aria-label': 'Select option' }} 
                                labelId="customer-select-label"
                                value={selectedCustomerId}
                                label="Select Customer *"
                                onChange={(e) => setSelectedCustomerId(e.target.value)}
                                sx={{ borderRadius: 2 }}
                            >
                                {customers.length === 0 ? (
                                    <MenuItem disabled value="">
                                        No customers registered
                                    </MenuItem>
                                ) : (
                                    customers.map((c) => (
                                        <MenuItem key={c.id} value={c.id}>
                                            {[c.firstName, c.lastName].filter(Boolean).join(' ') || `Customer #${c.id}`} (ID: {c.id})
                                        </MenuItem>
                                    ))
                                )}
                            </Select>
                        </FormControl>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
                    <Button
                        onClick={handleCloseStartDialog}
                        disabled={submitting}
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
                        onClick={handleRemoteStart}
                        disabled={submitting || !selectedCustomerId}
                        startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <PlayIcon sx={{ fontSize: 16 }} />}
                        sx={{
                            backgroundColor: '#2563eb',
                            borderRadius: 2,
                            px: 2.5,
                            fontWeight: 700,
                            fontSize: '0.82rem',
                            textTransform: 'none',
                            boxShadow: 'none',
                            '&:hover': {
                                backgroundColor: '#1d4ed8',
                            },
                            '&:disabled': {
                                backgroundColor: '#bfdbfe',
                                color: '#60a5fa',
                            },
                        }}
                    >
                        {submitting ? 'Starting...' : 'Start Session'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

/** Small helper for label/value rows inside a connector card */
function DetailRow({ label, value, valueColor = '#334155', children }) {
    return (
        <Box display="flex" justifyContent="space-between">
            <Typography sx={{ fontSize: '0.75rem', color: '#64748b' }}>{label}</Typography>
            {children || (
                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: valueColor }}>
                    {value}
                </Typography>
            )}
        </Box>
    );
}
