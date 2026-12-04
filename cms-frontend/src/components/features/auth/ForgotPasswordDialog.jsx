import { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Box,
    Typography,
    CircularProgress,
    InputAdornment,
    Alert,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import passwordResetService from '../../../services/passwordResetService';
import { validateEmail } from '../../../utils/validation';

/**
 * Dialog for users to request a password reset
 * Creates a request that admins can approve
 */
export default function ForgotPasswordDialog({ open, onClose }) {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async () => {
        const emailError = validateEmail(email);
        if (emailError) {
            setError(emailError);
            return;
        }

        setLoading(true);
        setError('');

        try {
            passwordResetService.createRequest(email);
            setSuccess(true);
        } catch (err) {
            // Map internal service errors to user-friendly messages.
            // Never expose technical error strings to the user.
            if (err.message?.toLowerCase().includes('already pending')) {
                setError('A reset request for this email is already pending. Please check back later or contact your administrator.');
            } else {
                setError('Unable to submit your request right now. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setEmail('');
        setError('');
        setSuccess(false);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="xs"
            fullWidth
            sx={{ zIndex: 10000 }}
        >
            <DialogTitle sx={{ fontWeight: 700, color: '#0f172a' }}>
                Forgot Password?
            </DialogTitle>
            <DialogContent>
                {success ? (
                    <Box sx={{ textAlign: 'center', py: 2 }}>
                        <CheckCircleIcon sx={{ fontSize: 64, color: '#22c55e', mb: 2 }} />
                        <Typography variant="h6" gutterBottom>
                            Request Submitted!
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Your password reset request has been sent to the administrator.
                            You will be able to reset your password once it&apos;s approved.
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                            Enter your email address and we&apos;ll send a request to the administrator
                            to reset your password.
                        </Typography>

                        <TextField
                            label="Email Address"
                            type="email"
                            fullWidth
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            size="small"
                            disabled={loading}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <EmailIcon sx={{ color: '#64748b' }} />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        {error && (
                            <Alert severity="error" sx={{ py: 0 }}>
                                {error}
                            </Alert>
                        )}
                    </Box>
                )}
            </DialogContent>
            <DialogActions sx={{ p: 2, pt: 0 }}>
                {success ? (
                    <Button onClick={handleClose} variant="contained" fullWidth>
                        Close
                    </Button>
                ) : (
                    <>
                        <Button onClick={handleClose} color="inherit" disabled={loading}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            variant="contained"
                            disabled={loading}
                            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
                        >
                            {loading ? 'Submitting...' : 'Submit Request'}
                        </Button>
                    </>
                )}
            </DialogActions>
        </Dialog>
    );
}
