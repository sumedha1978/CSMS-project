import { Box, Typography, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/PersonAdd';

export default function UserHeader({ onAddClick }) {
    return (
        <Box
            className="animate-fade-in-down"
            display="flex"
            justifyContent="space-between"
            alignItems="center"
        >
            <Box>
                <Typography
                    variant="h4"
                    sx={{
                        fontWeight: 800,
                        color: '#0f172a',
                        letterSpacing: '-0.02em',
                        lineHeight: 1.2,
                    }}
                >
                    User Management
                </Typography>
                <Typography sx={{ color: '#64748b', fontSize: '0.875rem', mt: 0.3 }}>
                    Manage users and access control
                </Typography>
            </Box>
            <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={onAddClick}
                sx={{
                    background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                    borderRadius: '10px',
                    px: 2.5,
                    py: 1,
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
                    transition: 'all 0.25s ease',
                    '&:hover': {
                        background: 'linear-gradient(135deg, #1d4ed8, #1e40af)',
                        boxShadow: '0 6px 20px rgba(37, 99, 235, 0.4)',
                        transform: 'translateY(-1px)',
                    },
                }}
            >
                Add User
            </Button>
        </Box>
    );
}
