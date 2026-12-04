import { Box, Typography, Button } from '@mui/material';
import NotFoundIcon from '@mui/icons-material/SentimentDissatisfied';
import { useNavigate } from 'react-router-dom';

/**
 * 404 Not Found page — shown when navigating to an undefined route.
 */
export default function NotFound() {
    const navigate = useNavigate();

    return (
        <Box sx={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', minHeight: '100vh', gap: 2,
            backgroundColor: '#f8fafc', p: 4, textAlign: 'center',
        }}>
            <NotFoundIcon sx={{ fontSize: 72, color: '#64748b' }} />
            <Typography variant="h3" sx={{ fontWeight: 800, color: '#0f172a' }}>
                404
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#475569' }}>
                Page Not Found
            </Typography>
            <Typography sx={{ color: '#64748b', maxWidth: 400 }}>
                The page you&apos;re looking for doesn&apos;t exist or has been moved.
            </Typography>
            <Button
                variant="contained"
                onClick={() => navigate('/sites')}
                sx={{ mt: 2, borderRadius: 2, px: 4 }}
            >
                Go to Sites
            </Button>
        </Box>
    );
}
