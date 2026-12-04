import { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, Chip, Button, CircularProgress, Avatar, Tooltip, IconButton } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import toast from 'react-hot-toast';
import MeterValuesDialog from '../transactions/MeterValuesDialog';
import { formatIST } from '../../../utils/dateUtils';
import { getStatusLabel, getStatusColor, formatCurrency } from '../transactions/transactionUtils';
import transactionService from '../../../services/transactions/transactionService';

const AVATAR_PALETTES = [
    { bg: '#EEEDFE', text: '#3C3489' },
    { bg: '#E1F5EE', text: '#085041' },
    { bg: '#FAECE7', text: '#712B13' },
    { bg: '#FAEEDA', text: '#633806' },
    { bg: '#FBEAF0', text: '#72243E' },
    { bg: '#E6F1FB', text: '#0C447C' },
    { bg: '#EAF3DE', text: '#27500A' },
];

function getAvatarPalette(id) {
    const hash = String(id || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
}

function getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function RecentTransactionsCard({ customersMap = {}, transactions = [], onExport, sx = {} }) {
    const navigate = useNavigate();

    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [loadingTxnId, setLoadingTxnId] = useState(null);

    // Use the live transactions passed down from the dashboard
    const recentTxns = transactions.slice(0, 6);
    const loading = false;

    // 7 columns: ID, Customer, Charger, Connector, Amount, Status, Time
    const gridConfig = '0.6fr 1.3fr 1fr 0.6fr 0.6fr 0.7fr 1fr';

    const handleRowClick = async (txnId) => {
        if (!txnId) return;
        setLoadingTxnId(txnId);
        try {
            const txn = await transactionService.getTransactionById(txnId);
            setSelectedTransaction(txn);
            setIsDialogOpen(true);
        } catch (error) {
            toast.error('Failed to load transaction details');
        } finally {
            setLoadingTxnId(null);
        }
    };

    return (
        <Card sx={{
            p: { xs: 2, sm: 1 },
            borderRadius: 3,
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
            transition: 'all 0.3s ease',
            '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
            },
            height: {
          xs: 420,
          sm: 500,
          md: 550,
          lg: 500,
        },
            ...sx
        }}>
            <CardContent sx={{
                flexGrow: 1,
                p: { xs: 1.5, sm: 2 },
                '&:last-child': { pb: 1 },
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
            }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexShrink: 0 }}>
                    <Typography sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' }, fontWeight: 800, color: '#0f172a' }}>
                        Recent Transactions
                    </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {onExport && (
                        <Tooltip title="Export Transactions CSV">
                            <IconButton
                                size="small"
                                onClick={onExport}
                                sx={{
                                    color: '#94a3b8',
                                    transition: 'all 0.2s ease',
                                    '&:hover': { color: '#2563eb', backgroundColor: '#eff6ff' },
                                }}
                            >
                                <FileDownloadOutlinedIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                        </Tooltip>
                    )}
                    <Button
                        size="small"
                        endIcon={<ArrowForwardIcon sx={{ fontSize: '0.85rem !important' }} />}
                        onClick={() => navigate('/billing')}
                        sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            borderRadius: '6px',
                            py: 1,
                            fontSize: '0.7rem'
                        }}
                    >
                        View All
                    </Button>
                </Box>
                </Box>

                {loading && recentTxns.length === 0 ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4, flexGrow: 1 }}>
                        <CircularProgress size={24} />
                    </Box>
                ) : (
                    <Box sx={{ width: '100%', overflow: 'auto', flexGrow: 1 }}>
                        <Box sx={{ minWidth: 1000 }}>
                            {/* Header Row */}
                            <Box sx={{
                                display: 'grid',
                                gridTemplateColumns: gridConfig,
                                gap: 1,
                                pb: 1,
                                mb: 0.5,
                                
                                borderBottom: '1.5px solid #f1f5f9',
                                position: 'sticky',
                                top: 0,
                                bgcolor: '#fff',
                                zIndex: 1
                            }}>
                                <Typography variant="caption" fontWeight="800" color="#64748b" sx={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>ID</Typography>
                                <Typography variant="caption" fontWeight="800" color="#64748b" sx={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>Customer</Typography>
                                <Typography variant="caption" fontWeight="800" color="#64748b" sx={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>Charger</Typography>
                                <Typography variant="caption" fontWeight="800" color="#64748b" sx={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>Connector ID</Typography>
                                <Typography variant="caption" fontWeight="800" color="#64748b" sx={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>Amount</Typography>
                                <Typography variant="caption" fontWeight="800" color="#64748b" sx={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>Status</Typography>
                                <Typography variant="caption" fontWeight="800" color="#64748b" sx={{ textTransform: 'uppercase', fontSize: '0.7rem' }}>Time</Typography>
                            </Box>

                            {recentTxns.map((txn) => {
                                const statusInfo = getStatusColor(txn.state);
                                const txnId = txn.transactionId || txn.id;
                                const txnIdDisplay = String(txnId || '').slice(-8);
                                const customerName = txn.customerName || txn.userName || customersMap[txn.customerId] || txn.userId || `#${txn.customerId || '?'}`;
                                const amount = txn.totalAmount || txn.amount || 0;
                                const palette = getAvatarPalette(txn.customerId);

                                return (
                                    <Box
                                        key={txnId}
                                        onClick={() => handleRowClick(txnId)}
                                        sx={{
                                            display: 'grid',
                                            gridTemplateColumns: gridConfig,
                                            gap: 1,
                                            alignItems: 'center',
                                            py: 1.5,
                                            borderBottom: '1px solid #f8fafc',
                                            cursor: 'pointer',
                                            '&:last-child': { borderBottom: 'none' },
                                            '&:hover': { bgcolor: '#f1f5f9' },
                                            transition: 'background-color 0.2s',
                                        }}
                                    >
                                        {/* Column 1: ID */}
                                        <Box display="flex" alignItems="center" gap={0.5} sx={{ minWidth: 0, overflow: 'hidden' }}>
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    fontFamily: 'monospace',
                                                    fontWeight: 700,
                                                    color: '#2563eb',
                                                    fontSize: '0.8rem',
                                                    minWidth: 0,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                #{txnIdDisplay}
                                            </Typography>
                                            {loadingTxnId === txnId && (
                                                <CircularProgress size={12} thickness={5} />
                                            )}
                                        </Box>

                                        {/* Column 2: Customer */}
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                            <Avatar sx={{
                                                width: 24,
                                                height: 24,
                                                fontSize: '0.65rem',
                                                fontWeight: 800,
                                                bgcolor: palette.bg,
                                                color: palette.text,
                                                flexShrink: 0
                                            }}>
                                                {getInitials(customerName)}
                                            </Avatar>
                                            <Typography variant="body2" noWrap fontWeight={600} color="#1e293b" sx={{ fontSize: '0.8rem', minWidth: 0 }}>
                                                {customerName}
                                            </Typography>
                                        </Box>

                                        {/* Column 3: Charger */}
                                        <Typography variant="body2" noWrap color="#475569" sx={{ fontSize: '0.8rem', minWidth: 0 }}>
                                            {txn.chargerId}
                                        </Typography>

                                        {/* Column 4: Connector ID */}
                                        <Typography variant="body2" noWrap color="#475569" sx={{ fontSize: '0.8rem', minWidth: 0 }}>
                                            #{txn.connectorId}
                                        </Typography>

                                        {/* Column 5: Amount */}
                                        <Typography variant="body2" fontWeight={800} color="#16a34a" sx={{ fontSize: '0.8rem', minWidth: 0 }}>
                                            {formatCurrency(amount)}
                                        </Typography>

                                        {/* Column 5: Status */}
                                        <Box sx={{ minWidth: 0 }}>
                                            <Chip
                                                label={getStatusLabel(txn.state) === 'Stopped'? 'Completed' : getStatusLabel(txn.state)}
                                                size="small"
                                                sx={{
                                                    height: 16,
                                                    fontSize: '0.55rem',
                                                    fontWeight: 800,
                                                    borderRadius: '4px',
                                                    px: 0.5,
                                                    background: statusInfo.bg,
                                                    color: statusInfo.text,
                                                    maxWidth: '100%'
                                                }}
                                            />
                                        </Box>

                                        {/* Column 6: Time */}
                                        <Typography variant="caption" color="#64748b" fontWeight={600} sx={{ fontSize: '0.75rem', minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {txn.startTime ? formatIST(txn.startTime) : '-'}
                                        </Typography>
                                    </Box>
                                );
                            })}

                            {recentTxns.length === 0 && (
                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
                                    <Typography variant="body2" sx={{ color: '#64748b', fontWeight: 500 }}>
                                        No transactions found for this period.
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </Box>
                )}
            </CardContent>

            <MeterValuesDialog
                open={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                transaction={selectedTransaction}
                customerName={
                    selectedTransaction 
                        ? (customersMap[selectedTransaction.customerId] || selectedTransaction.customerName || selectedTransaction.userId || `#${selectedTransaction.customerId || '?'}`) 
                        : ''
                }
            />
        </Card>
    );
}
