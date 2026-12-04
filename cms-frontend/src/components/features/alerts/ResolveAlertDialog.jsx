import { Box, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Typography, CircularProgress } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { SEVERITY_CONFIG } from './alertConstants';

/**
 * Resolve alert confirmation dialog.
 *
 * @param {object}   props
 * @param {object|null} props.alert     - the alert being resolved, or null when closed
 * @param {boolean}  props.open
 * @param {string}   props.reason
 * @param {Function} props.onReasonChange
 * @param {boolean}  props.resolving
 * @param {Function} props.onConfirm
 * @param {Function} props.onClose
 */
export default function ResolveAlertDialog({ alert, open, reason, onReasonChange, resolving, onConfirm, onClose }) {
    if (!alert) return null;

    const sev = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.INFO;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth
            PaperProps={{ sx: { borderRadius: 3, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' } }}>
            <DialogTitle sx={{
                background: 'linear-gradient(135deg, #0f172a, #1e293b)',
                color: '#fff', py: 2.5, borderRadius: '12px 12px 0 0',
            }}>
                <Box display="flex" alignItems="center" gap={1.5}>
                    <CheckCircleIcon sx={{ color: '#22c55e', fontSize: 24 }} />
                    <Box>
                        <Typography variant="h6" fontWeight={700}>Resolve Alert</Typography>
                        <Typography variant="caption" sx={{ color: '#64748b' }}>
                            Charger: {alert.chargerId} • Severity:{' '}
                            <Box component="span" sx={{ color: sev.color, fontWeight: 700 }}>{alert.severity}</Box>
                        </Typography>
                    </Box>
                </Box>
            </DialogTitle>

            <DialogContent sx={{ pt: 3, pb: 2 }}>
                <Box sx={{ p: 2, borderRadius: 2, backgroundColor: sev.bgColor, border: `1px solid ${sev.borderColor}`, mb: 2.5 }}>
                    <Typography variant="caption" fontWeight={700} sx={{ color: sev.color, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Alert Message
                    </Typography>
                    <Typography variant="body2" color="#334155" sx={{ mt: 0.5 }}>{alert.message}</Typography>
                </Box>
                <TextField
                    label="Resolution notes"
                    required
                    multiline
                    rows={3}
                    fullWidth
                    value={reason}
                    onChange={(e) => onReasonChange(e.target.value)}
                    placeholder="Describe how this alert was resolved…"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
                <Button onClick={onClose} disabled={resolving} variant="outlined" sx={{ borderRadius: 2 }}>
                    Cancel
                </Button>
                <Button
                    onClick={onConfirm}
                    disabled={resolving}
                    variant="contained"
                    startIcon={resolving ? <CircularProgress size={16} color="inherit" /> : <CheckCircleIcon />}
                    sx={{ borderRadius: 2, background: 'linear-gradient(135deg, #16a34a, #22c55e)', fontWeight: 700 }}
                >
                    {resolving ? 'Resolving…' : 'Confirm Resolve'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
