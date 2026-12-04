import { useState, useEffect } from 'react';
import {
    IconButton,
    Badge,
    Popover,
    Box,
    Typography,
    Button,
    List,
    ListItem,
    ListItemText,
    Divider,
    Chip,
    Tabs,
    Tab,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import passwordResetService from '../../services/passwordResetService';
import authService from '../../services/authService';
import toast from 'react-hot-toast';
import { formatIST } from '../../utils/dateUtils';
import { hasRole } from '../../utils/roleAccess';
import { useGlobalWebSocket } from '../../contexts/WebSocketContext';

/**
 * Notification Bell component
 * Shows pending password reset requests for admins and real-time charger alerts for all users.
 */
export default function NotificationBell() {
    const [anchorEl, setAnchorEl] = useState(null);
    const [requests, setRequests] = useState([]);
    const [pendingCount, setPendingCount] = useState(0);
    const [tab, setTab] = useState(0); // 0 = Charger Alerts, 1 = Password Resets

    // Check if user has admin privileges
    const isAdmin = hasRole('COMPANY_ADMIN');

    // Subscribe to WebSocket alerts
    const { recentAlerts } = useGlobalWebSocket();

    // Local read/unread tracking for WebSocket alerts
    const [readAlerts, setReadAlerts] = useState(() => {
        try {
            const saved = localStorage.getItem('read_alerts');
            return saved ? new Set(JSON.parse(saved)) : new Set();
        } catch {
            return new Set();
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('read_alerts', JSON.stringify(Array.from(readAlerts)));
        } catch (error) {
            console.error('Failed to save read alerts to localStorage', error);
        }
    }, [readAlerts]);

    // Fetch pending requests on mount and periodically (Admin only)
    useEffect(() => {
        if (!isAdmin) return;

        const fetchRequests = () => {
            const pending = passwordResetService.getPendingRequests();
            setRequests(pending);
            setPendingCount(pending.length);
        };

        fetchRequests();

        // Poll every 30 seconds for new requests
        const interval = setInterval(fetchRequests, 30000);
        return () => clearInterval(interval);
    }, [isAdmin]);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
        if (isAdmin) {
            // Refresh requests when opening
            const pending = passwordResetService.getPendingRequests();
            setRequests(pending);
            setPendingCount(pending.length);
        }
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleApprove = (requestId) => {
        try {
            const adminEmail = authService.getEmail();
            passwordResetService.approveRequest(requestId, adminEmail);
            toast.success('Password reset request approved');

            // Refresh
            const pending = passwordResetService.getPendingRequests();
            setRequests(pending);
            setPendingCount(pending.length);
        } catch (error) {
            toast.error(error.message || 'Failed to approve request');
        }
    };

    const handleReject = (requestId) => {
        try {
            passwordResetService.rejectRequest(requestId);
            toast.success('Password reset request rejected');

            // Refresh
            const pending = passwordResetService.getPendingRequests();
            setRequests(pending);
            setPendingCount(pending.length);
        } catch (error) {
            toast.error(error.message || 'Failed to reject request');
        }
    };

    const handleMarkAsRead = (alertId) => {
        setReadAlerts(prev => {
            const next = new Set(prev);
            next.add(alertId);
            return next;
        });
    };

    const handleMarkAllAsRead = () => {
        setReadAlerts(prev => {
            const next = new Set(prev);
            (recentAlerts || []).forEach(a => next.add(a.id));
            return next;
        });
        toast.success('All alerts marked as read');
    };

    const formatDate = formatIST;
    const open = Boolean(anchorEl);

    // Calculate unread alerts
    const unreadAlerts = (recentAlerts || []).filter(a => !readAlerts.has(a.id));
    const unreadCount = unreadAlerts.length;
    const totalBadgeCount = unreadCount + (isAdmin ? pendingCount : 0);

    const handleTabChange = (event, newValue) => {
        setTab(newValue);
    };

    return (
        <>
            <IconButton
                onClick={handleClick}
                sx={{
                    color: 'text.secondary',
                    '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' },
                }}
            >
                <Badge badgeContent={totalBadgeCount} color="error">
                    <NotificationsIcon />
                </Badge>
            </IconButton>

            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                slotProps={{
                    paper: {
                        sx: { width: 380, maxHeight: 450, display: 'flex', flexDirection: 'column' }
                    }
                }}
            >
                <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1rem' }}>
                        Notifications
                    </Typography>
                    {isAdmin && (
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                            {unreadCount > 0 && <Chip label={`${unreadCount} alerts`} size="small" color="error" variant="outlined" sx={{ fontWeight: 600 }} />}
                            {pendingCount > 0 && <Chip label={`${pendingCount} requests`} size="small" color="warning" variant="outlined" sx={{ fontWeight: 600 }} />}
                        </Box>
                    )}
                </Box>

                {isAdmin && (
                    <Tabs value={tab} onChange={handleTabChange} variant="fullWidth" sx={{ borderBottom: '1px solid #e2e8f0', minHeight: 40, '& .MuiTab-root': { minHeight: 40, py: 1, fontSize: '0.8rem', fontWeight: 600 } }}>
                        <Tab label={`Charger Alerts (${unreadCount})`} />
                        <Tab label={`Admin Requests (${pendingCount})`} />
                    </Tabs>
                )}

                <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
                    {(!isAdmin || tab === 0) ? (
                        /* Charger Alerts Tab */
                        recentAlerts.length === 0 ? (
                            <Box sx={{ p: 4, textAlign: 'center' }}>
                                <CheckCircleIcon sx={{ fontSize: 40, color: '#cbd5e1', mb: 1 }} />
                                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                    No active charger alerts
                                </Typography>
                            </Box>
                        ) : (
                            <List sx={{ p: 0 }}>
                                <Box sx={{ p: 1, display: 'flex', justifyContent: 'flex-end', borderBottom: '1px solid #f1f5f9' }}>
                                    <Button size="small" onClick={handleMarkAllAsRead} disabled={unreadCount === 0} sx={{ fontSize: '0.72rem', fontWeight: 700 }}>
                                        Mark all as read
                                    </Button>
                                </Box>
                                {recentAlerts.map((alert, index) => {
                                    const isRead = readAlerts.has(alert.id);
                                    const severityColor = alert.severity?.toUpperCase() === 'CRITICAL' ? '#dc2626' : '#ea580c';
                                    const bgColor = isRead ? '#fff' : '#f8fafc';

                                    return (
                                        <Box key={alert.id}>
                                            {index > 0 && <Divider />}
                                            <ListItem
                                                sx={{
                                                    flexDirection: 'column',
                                                    alignItems: 'flex-start',
                                                    py: 1.5,
                                                    px: 2,
                                                    backgroundColor: bgColor,
                                                    transition: '0.2s',
                                                    opacity: isRead ? 0.75 : 1,
                                                }}
                                            >
                                                <Box sx={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <WarningIcon sx={{ fontSize: 16, color: severityColor }} />
                                                        <Typography variant="body2" fontWeight={700} color="#0f172a" sx={{ fontSize: '0.78rem' }}>
                                                            {alert.chargerId}
                                                        </Typography>
                                                    </Box>
                                                    {!isRead && (
                                                        <IconButton size="small" onClick={() => handleMarkAsRead(alert.id)} sx={{ p: 0.25, color: '#16a34a', '&:hover': { backgroundColor: '#dcfce7' } }}>
                                                            <CheckIcon sx={{ fontSize: 14 }} />
                                                        </IconButton>
                                                    )}
                                                </Box>
                                                <ListItemText
                                                    primary={
                                                        <Typography variant="body2" color="#334155" sx={{ fontSize: '0.75rem', lineHeight: 1.3, fontWeight: isRead ? 400 : 500 }}>
                                                            {alert.message}
                                                        </Typography>
                                                    }
                                                    secondary={
                                                        <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.68rem', display: 'block', mt: 0.5 }}>
                                                            {formatDate(alert.timestamp)}
                                                        </Typography>
                                                    }
                                                    sx={{ m: 0 }}
                                                />
                                            </ListItem>
                                        </Box>
                                    );
                                })}
                            </List>
                        )
                    ) : (
                        /* Password Resets Tab */
                        requests.length === 0 ? (
                            <Box sx={{ p: 4, textAlign: 'center' }}>
                                <Typography variant="body2" color="text.secondary">
                                    No pending password reset requests
                                </Typography>
                            </Box>
                        ) : (
                            <List sx={{ p: 0 }}>
                                {requests.map((request, index) => (
                                    <Box key={request.id}>
                                        {index > 0 && <Divider />}
                                        <ListItem
                                            sx={{
                                                flexDirection: 'column',
                                                alignItems: 'flex-start',
                                                py: 2,
                                                px: 2,
                                            }}
                                        >
                                            <ListItemText
                                                primary={
                                                    <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.78rem' }}>
                                                        Password Reset Request
                                                    </Typography>
                                                }
                                                secondary={
                                                    <>
                                                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                                                            {request.email}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.68rem', mt: 0.5, display: 'block' }}>
                                                            {formatDate(request.requestedAt)}
                                                        </Typography>
                                                    </>
                                                }
                                            />
                                            <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
                                                <Button
                                                    size="small"
                                                    variant="contained"
                                                    color="success"
                                                    startIcon={<CheckIcon />}
                                                    onClick={() => handleApprove(request.id)}
                                                    sx={{ fontSize: '0.7rem', py: 0.25 }}
                                                >
                                                    Approve
                                                </Button>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    color="error"
                                                    startIcon={<CloseIcon />}
                                                    onClick={() => handleReject(request.id)}
                                                    sx={{ fontSize: '0.7rem', py: 0.25 }}
                                                >
                                                    Reject
                                                </Button>
                                            </Box>
                                        </ListItem>
                                    </Box>
                                ))}
                            </List>
                        )
                    )}
                </Box>
            </Popover>
        </>
    );
}
