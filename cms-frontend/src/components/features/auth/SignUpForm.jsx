import { useState } from 'react';
import {
    Box,
    Button,
    CircularProgress,
    IconButton,
    InputAdornment,
    Link,
    TextField,
    Typography,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import PersonIcon from '@mui/icons-material/Person';
import PhoneIcon from '@mui/icons-material/Phone';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import authService from '../../../services/authService';
import toast from 'react-hot-toast';
import { handleApiError, getAuthError } from '../../../utils/errorHandler';
import { validateEmail, validatePassword, validatePasswordMatch, validateName, validatePhone, sanitize } from '../../../utils/validation';

const SignUpForm = ({ onSwitchToLogin }) => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        const nameError = validateName(fullName, 'Full name');
        if (nameError) { toast.error(nameError); return; }

        const emailError = validateEmail(email);
        if (emailError) { toast.error(emailError); return; }

        const phoneError = validatePhone(phoneNumber);
        if (phoneError) { toast.error(phoneError); return; }

        const passwordError = validatePassword(password);
        if (passwordError) { toast.error(passwordError); return; }

        const matchError = validatePasswordMatch(password, confirmPassword);
        if (matchError) { toast.error(matchError); return; }

        setLoading(true);
        try {
            await authService.register({
                name: sanitize(fullName),
                email: sanitize(email),
                password: password,
                role: 'ENGINEER',
                phoneNumber: sanitize(phoneNumber)
            });
            toast.success('Registration successful! Please login.');
            onSwitchToLogin();
        } catch (error) {
            toast.error(getAuthError(error, 'register'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Typography variant="h5" align="center" sx={{ fontWeight: 700, mb: 1, mt: 2 }}>
                Create Account
            </Typography>
            <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }}>
                Create your account to get started
            </Typography>

            <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                    label="Full name"
                    fullWidth
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <PersonIcon sx={{ color: '#64748b' }} />
                            </InputAdornment>
                        ),
                    }}
                    variant="outlined"
                    size="small"
                />

                <TextField
                    label="Email Address"
                    fullWidth
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <EmailIcon sx={{ color: '#64748b' }} />
                            </InputAdornment>
                        ),
                    }}
                    variant="outlined"
                    size="small"
                />

                <TextField
                    label="Phone Number"
                    fullWidth
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Enter your phone number"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <PhoneIcon sx={{ color: '#64748b' }} />
                            </InputAdornment>
                        ),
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
                    placeholder="Create a password"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <LockIcon sx={{ color: '#64748b' }} />
                            </InputAdornment>
                        ),
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton aria-label="action"  onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                                    {showPassword ? <VisibilityOff sx={{ fontSize: 20, color: '#64748b' }} /> : <Visibility sx={{ fontSize: 20, color: '#64748b' }} />}
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                    variant="outlined"
                    size="small"
                />

                <TextField
                    label="Confirm Password"
                    fullWidth
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <LockIcon sx={{ color: '#64748b' }} />
                            </InputAdornment>
                        ),
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton aria-label="action"  onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end" size="small">
                                    {showConfirmPassword ? <VisibilityOff sx={{ fontSize: 20, color: '#64748b' }} /> : <Visibility sx={{ fontSize: 20, color: '#64748b' }} />}
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                    variant="outlined"
                    size="small"
                />

                <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <PersonIcon />}
                    sx={{ mt: 1 }}
                >
                    {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
            </Box>

            <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                    Already have an account?{' '}
                    <Link
                        component="button"
                        variant="body2"
                        onClick={onSwitchToLogin}
                        sx={{ fontWeight: 600, textDecoration: 'none' }}
                    >
                        Sign In
                    </Link>
                </Typography>
            </Box>
        </>
    );
};

export default SignUpForm;
