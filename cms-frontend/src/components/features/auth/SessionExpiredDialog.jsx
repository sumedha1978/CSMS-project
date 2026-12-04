import {
    Dialog,
    DialogContent,
    Button,
    Box,
    Typography,
    Zoom,
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

/**
 * A beautiful, premium modal dialog indicating that the user's session has expired.
 * Animates in smoothly and requires the user to click "Log In" to proceed.
 */
export default function SessionExpiredDialog({ open, onClose }) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="xs"
            fullWidth
            TransitionComponent={Zoom}
            transitionDuration={400}
            slotProps={{
                backdrop: {
                    sx: {
                        backdropFilter: 'blur(8px)',
                        backgroundColor: 'rgba(15, 23, 42, 0.4)',
                    },
                },
            }}
            PaperProps={{
                sx: {
                    borderRadius: 4,
                    p: 4,
                    textAlign: 'center',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(37, 99, 235, 0.08)',
                    overflow: 'hidden',
                    background: '#ffffff',
                },
            }}
            sx={{ zIndex: 11000 }}
        >
            <DialogContent sx={{ p: 0 }}>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 3,
                    }}
                >
                    {/* Pulsing Icon Wrapper */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 80,
                            height: 80,
                            borderRadius: '50%',
                            backgroundColor: 'rgba(234, 179, 8, 0.09)',
                            border: '1px solid rgba(234, 179, 8, 0.2)',
                            animation: 'pulse 2s infinite ease-in-out',
                            '@keyframes pulse': {
                                '0%': {
                                    transform: 'scale(1)',
                                    boxShadow: '0 0 0 0 rgba(234, 179, 8, 0.3)',
                                },
                                '70%': {
                                    transform: 'scale(1.06)',
                                    boxShadow: '0 0 0 12px rgba(234, 179, 8, 0)',
                                },
                                '100%': {
                                    transform: 'scale(1)',
                                    boxShadow: '0 0 0 0 rgba(234, 179, 8, 0)',
                                },
                            },
                        }}
                    >
                        <AccessTimeIcon sx={{ fontSize: 40, color: '#d97706' }} />
                    </Box>

                    {/* Content Section */}
                    <Box>
                        <Typography
                            variant="h5"
                            component="h2"
                            sx={{
                                fontWeight: 800,
                                color: '#0f172a',
                                mb: 1.5,
                                letterSpacing: '-0.02em',
                            }}
                        >
                            Session Expired
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={{
                                color: '#64748b',
                                lineHeight: 1.6,
                                px: 1,
                            }}
                        >
                            Your secure session has timed out due to inactivity. Please log in again to continue managing your chargers.
                        </Typography>
                    </Box>

                    {/* Action Button */}
                    <Button
                        onClick={onClose}
                        variant="contained"
                        fullWidth
                        size="large"
                        sx={{
                            mt: 1,
                            py: 1.5,
                            fontSize: '0.95rem',
                            background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
                                boxShadow: '0 6px 20px rgba(37, 99, 235, 0.35)',
                                transform: 'translateY(-1px)',
                            },
                            '&:active': {
                                transform: 'translateY(0)',
                            },
                        }}
                    >
                        Log In Now
                    </Button>
                </Box>
            </DialogContent>
        </Dialog>
    );
}
