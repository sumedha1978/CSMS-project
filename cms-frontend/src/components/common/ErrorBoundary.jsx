import { Component } from 'react';
import { Box, Typography, Button } from '@mui/material';
import ErrorIcon from '@mui/icons-material/ErrorOutline';

/**
 * React Error Boundary — catches runtime errors and shows a fallback UI
 * instead of crashing the entire application to a white screen.
 */
class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        if (import.meta.env.DEV) {
            console.error('[ErrorBoundary]', error, errorInfo);
        }
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
    };

    handleGoHome = () => {
        this.setState({ hasError: false, error: null });
        window.location.href = '/sites';
    };

    render() {
        if (this.state.hasError) {
            return (
                <Box sx={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    justifyContent: 'center', minHeight: '100vh', gap: 2,
                    backgroundColor: '#f8fafc', p: 4, textAlign: 'center',
                }}>
                    <ErrorIcon sx={{ fontSize: 64, color: '#ef4444' }} />
                    <Typography variant="h5" sx={{ fontWeight: 700, color: '#0f172a' }}>
                        Something went wrong
                    </Typography>
                    <Typography sx={{ color: '#64748b', maxWidth: 400 }}>
                        An unexpected error occurred. Please try refreshing the page or go back to the site list.
                    </Typography>
                    {import.meta.env.DEV && this.state.error && (
                        <Box sx={{
                            mt: 2, p: 2, borderRadius: 2, backgroundColor: '#fef2f2',
                            border: '1px solid #fecaca', maxWidth: 600, width: '100%',
                            textAlign: 'left', overflow: 'auto',
                        }}>
                            <Typography sx={{ fontFamily: 'monospace', fontSize: '0.8rem', color: '#991b1b' }}>
                                {this.state.error.toString()}
                            </Typography>
                        </Box>
                    )}
                    <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                        <Button variant="outlined" onClick={this.handleReset} sx={{ borderRadius: 2 }}>
                            Try Again
                        </Button>
                        <Button variant="contained" onClick={this.handleGoHome} sx={{ borderRadius: 2 }}>
                            Go to Sites
                        </Button>
                    </Box>
                </Box>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
