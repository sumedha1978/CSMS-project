import { useMemo, useState } from 'react';
import {
    Box,
    Button,
    Checkbox,
    CircularProgress,
    FormControlLabel,
    IconButton,
    InputAdornment,
    Link,
    TextField,
    Typography,
    Alert,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import authService from '../../../services/authService';
import passwordResetService from '../../../services/passwordResetService';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { handleApiError, getAuthError } from '../../../utils/errorHandler';
import { validateEmail, validatePassword, validatePasswordMatch, sanitize } from '../../../utils/validation';
import ForgotPasswordDialog from './ForgotPasswordDialog';

import { useSiteContext } from '../../../contexts/SiteContext';
import { useGlobalWebSocket } from '../../../contexts/WebSocketContext';
const LoginForm = ({ onSwitchToSignUp }) => {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);
    const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);

    // Password reset state (when user has approved request)
    const [resetMode, setResetMode] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [resetError, setResetError] = useState('');

    const navigate = useNavigate();
    const { refreshSites } = useSiteContext();
    const { reconnect } = useGlobalWebSocket();

    const handleSubmit = async (e) => {
        e.preventDefault();



        const emailError = validateEmail(email);
        if (emailError) {
            toast.error(emailError);
            return;
        }
        if (!password) {
            toast.error('Please enter your password');
            return;
        }



        setLoading(true);
        try {
            await authService.login(sanitize(email), password, rememberMe);
            toast.success('Login successful!');
            // Fetch sites now that we have a valid token
            await refreshSites();
            reconnect();
            navigate('/sites', { replace: true });
        } catch (error) {
            const approvedRequest = passwordResetService.getApprovedRequest(email);
            if (approvedRequest) {
                setResetMode(true);
                toast.success('Your password reset request was approved! Please set a new password.');
            } else {
                // Use login-context error so 401 says "wrong credentials"
                // not the misleading "Session expired" from the generic handler
                toast.error(getAuthError(error, 'login'));
            }
        } finally {
            setLoading(false);
        }
    };


    const handlePasswordReset = async (e) => {
        e.preventDefault();
        setResetError('');

        const passwordError = validatePassword(newPassword);
        if (passwordError) {
            setResetError(passwordError);
            return;
        }
        const matchError = validatePasswordMatch(newPassword, confirmPassword);
        if (matchError) {
            setResetError(matchError);
            return;
        }

        setLoading(true);
        try {
            await passwordResetService.completeReset(email, newPassword);
            toast.success('Password reset successfully! Please login with your new password.');
            setResetMode(false);
            setPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error) {
            toast.error(getAuthError(error, 'reset'));
        } finally {
            setLoading(false);
        }
    };

    // Password Reset Form
    if (resetMode) {
        return (
            <>
                <Typography variant="h5" align="center" sx={{ fontWeight: 700, mb: 1, mt: 2 }}>
                    Reset Password
                </Typography>
                <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }}>
                    Set a new password for {email}
                </Typography>

                <Box component="form" onSubmit={handlePasswordReset} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField
                        label="New Password"
                        fullWidth
                        type={showPassword ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockIcon sx={{ color: '#64748b' }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton aria-label="action" 
                                            onClick={() => setShowPassword(!showPassword)}
                                            edge="end"
                                            size="small"
                                        >
                                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            },
                        }}
                        variant="outlined"
                        size="small"
                    />

                    <TextField
                        label="Confirm Password"
                        fullWidth
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockIcon sx={{ color: '#64748b' }} />
                                    </InputAdornment>
                                ),
                            },
                        }}
                        variant="outlined"
                        size="small"
                    />

                    {resetError && (
                        <Alert severity="error" sx={{ py: 0 }}>
                            {resetError}
                        </Alert>
                    )}

                    <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        disabled={loading}
                        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LockIcon />}
                        sx={{ mt: 1 }}
                    >
                        {loading ? 'Resetting...' : 'Reset Password'}
                    </Button>

                    <Button
                        variant="text"
                        onClick={() => {
                            setResetMode(false);
                            setNewPassword('');
                            setConfirmPassword('');
                            setResetError('');
                        }}
                    >
                        Back to Login
                    </Button>
                </Box>
            </>
        );
    }

    // Normal Login Form
    return (
        <>
            <Typography variant="h5" align="center" sx={{ fontWeight: 800, mb: 0.5, mt: 2, color: '#0f172a', letterSpacing: '-0.02em' }}>
                Welcome Back
            </Typography>
            <Typography variant="body2" align="center" sx={{ mb: 3, color: '#64748b' }}>
                Sign in to your CSTECH AI dashboard
            </Typography>

            <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                    label="Email Address"
                    fullWidth
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <EmailIcon sx={{ color: '#64748b' }} />
                                </InputAdornment>
                            ),
                        },
                    }}
                    variant="outlined"
                    size="small"
                />

                <TextField
                    label="Password"
                    fullWidth
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <LockIcon sx={{ color: '#64748b' }} />
                                </InputAdornment>
                            ),
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton aria-label="action" 
                                        onClick={() => setShowPassword(!showPassword)}
                                        edge="end"
                                        size="small"
                                        sx={{ color: 'text.secondary' }}
                                    >
                                        {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        },
                    }}
                    variant="outlined"
                    size="small"
                />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                size="small"
                                sx={{ color: 'text.secondary' }}
                            />
                        }
                        label={<Typography variant="body2" color="text.secondary">Remember me</Typography>}
                    />
                    <Typography
                        variant="body2"
                        color="primary"
                        onClick={() => {
                            setForgotPasswordOpen(true);
                        }}
                        sx={{
                            cursor: 'pointer',
                            '&:hover': { textDecoration: 'underline' },
                            fontWeight: 500,
                        }}
                    >
                        Forgot Password?
                    </Typography>
                </Box>

                <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
                    sx={{
                        mt: 1,
                        py: 1.3,
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                        borderRadius: '10px',
                        boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                            background: 'linear-gradient(135deg, #1d4ed8, #1e40af)',
                            boxShadow: '0 6px 20px rgba(37, 99, 235, 0.4)',
                            transform: 'translateY(-1px)',
                        },
                        '&:active': { transform: 'translateY(0)' },
                    }}
                >
                    {loading ? 'Signing In...' : 'Sign In'}
                </Button>

                <Box sx={{ display: 'flex', alignItems: 'center', my: 1 }}>
                    <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
                    <Typography variant="body2" sx={{ px: 2, color: 'text.secondary', fontWeight: 500 }}>
                        OR
                    </Typography>
                    <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
                </Box>

                <Button
                    fullWidth
                    variant="outlined"
                    onClick={() => window.location.href = 'http://localhost:8087/oauth2/authorize/google'}
                    startIcon={
                        <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                    }
                    sx={{
                        py: 1.2,
                        borderRadius: '10px',
                        borderColor: '#e2e8f0',
                        color: '#475569',
                        fontWeight: 600,
                        textTransform: 'none',
                        '&:hover': {
                            borderColor: '#cbd5e1',
                            bgcolor: '#f8fafc',
                        }
                    }}
                >
                    Login with Google
                </Button>
            </Box>

            <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    Don't have an account?{' '}
                    <Link
                        component="button"
                        variant="body2"
                        onClick={onSwitchToSignUp}
                        sx={{ fontWeight: 600, textDecoration: 'none' }}
                    >
                        Sign Up
                    </Link>
                </Typography>
            </Box>

            {/* Forgot Password Dialog */}
            <ForgotPasswordDialog
                open={forgotPasswordOpen}
                onClose={() => setForgotPasswordOpen(false)}
            />
        </>
    );
};

export default LoginForm;

