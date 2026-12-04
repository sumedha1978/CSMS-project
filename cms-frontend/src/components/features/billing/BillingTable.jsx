import {
    Box, Card, Typography, Chip, Tooltip, Skeleton, IconButton,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel,
    Pagination,
} from '@mui/material';
import ReceiptIcon from '@mui/icons-material/Receipt';
import DownloadIcon from '@mui/icons-material/FileDownload';
import { CARD_STYLE } from '../../../config/constants';
import { formatCurrency, formatDate, generateInvoice } from './billingUtils';

/**
 * Sortable invoice table with skeleton loading, empty state, and pagination.
 *
 * @param {object}   props
 * @param {Array}    props.bills         - paginated slice
 * @param {object}   props.customerMap   - { customerId: name }
 * @param {boolean}  props.loading
 * @param {string}   props.orderBy
 * @param {string}   props.order        - 'asc' | 'desc'
 * @param {Function} props.onSort
 * @param {number}   props.page
 * @param {number}   props.totalPages
 * @param {Function} props.onPageChange
 */
export default function BillingTable({ bills, customerMap, loading, orderBy, order, onSort, page, totalPages, onPageChange }) {
    const col = (label, prop) => (
        <TableCell sx={{ fontWeight: 700, color: '#475569' }}>
            <TableSortLabel active={orderBy === prop} direction={orderBy === prop ? order : 'asc'} onClick={() => onSort(prop)}>
                {label}
            </TableSortLabel>
        </TableCell>
    );

    const handleDownloadInvoice = (e, bill) => {
        e.stopPropagation(); // prevent row hover flash
        const customerName = bill.customerName || customerMap[bill.customerId] || '';
        generateInvoice(bill, customerName);
    };

    return (
        <Card className="animate-fade-in-up stagger-7" sx={CARD_STYLE}>
            <TableContainer sx={{
          maxHeight: 400,
          overflowY: "auto",
        }}>
               <Table stickyHeader sx={{ minWidth: 1300 }}>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                            <TableCell scope="col" component="th"  sx={{ fontWeight: 700, color: '#475569' }}>Invoice</TableCell>
                            <TableCell scope="col" component="th"  sx={{ fontWeight: 700, color: '#475569' }}>Transaction</TableCell>
                            {col('Customer', 'customerId')}
                            {col('Energy', 'energyKwh')}
                            <TableCell scope="col" component="th"  sx={{ fontWeight: 700, color: '#475569' }}>Rate</TableCell>
                            {col('Amount', 'totalAmount')}
                            {col('Billed At', 'billedAt')}
                            <TableCell scope="col" component="th"  sx={{ fontWeight: 700, color: '#475569' }}>Status</TableCell>
                            <TableCell scope="col" component="th"  sx={{ fontWeight: 700, color: '#475569', textAlign: 'center' }}>Invoice</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 8 }).map((_, i) => (
                                <TableRow key={i}>
                                    {Array.from({ length: 9 }).map((_, j) => <TableCell key={j}><Skeleton /></TableCell>)}
                                </TableRow>
                            ))
                        ) : bills.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                                    <ReceiptIcon sx={{ fontSize: 48, color: '#cbd5e1', mb: 1 }} />
                                    <Typography color="#64748b" fontWeight={600}>No invoices found</Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            bills.map((bill) => (
                                <TableRow key={bill.id} hover sx={{ '&:hover': { backgroundColor: '#f8fafc' } }}>
                                    <TableCell>
                                        <Chip label={`INV #${bill.id}`} size="small" sx={{ fontWeight: 700, fontSize: '0.72rem', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '6px' }} />
                                    </TableCell>
                                    <TableCell>
                                        <Chip label={`Txn #${bill.transactionId}`} size="small" sx={{ fontWeight: 600, fontSize: '0.7rem', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }} />
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                            {(bill.customerName || customerMap[bill.customerId]) && (
                                                <Typography variant="body2" fontWeight={600} color="#0f172a" sx={{ fontSize: '0.8rem' }}>
                                                    {bill.customerName || customerMap[bill.customerId]}
                                                </Typography>
                                            )}
                                            <Chip label={`CUST #${bill.customerId || '—'}`} size="small" sx={{ width: 'fit-content', height: 20, fontSize: '0.65rem', fontWeight: 600, backgroundColor: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0' }} />
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={600} color="#2563eb">{Number(bill.energyKwh || 0).toFixed(2)} kWh</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color="#64748b">₹{bill.ratePerKwh}/kWh</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={700} color="#16a34a">{formatCurrency(bill.totalAmount)}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Tooltip title={formatDate(bill.billedAt)} arrow>
                                            <Typography variant="body2" color="#64748b">{formatDate(bill.billedAt)}</Typography>
                                        </Tooltip>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={bill.status || '—'}
                                            size="small"
                                            sx={{
                                                fontWeight: 600, fontSize: '0.68rem',
                                                backgroundColor: bill.status === 'GENERATED' ? '#dcfce7' : '#fef3c7',
                                                color: bill.status === 'GENERATED' ? '#16a34a' : '#ca8a04',
                                            }}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <Tooltip title="Download Invoice" arrow>
                                            <IconButton aria-label="action" 
                                                size="small"
                                                onClick={(e) => handleDownloadInvoice(e, bill)}
                                                sx={{
                                                    color: '#2563eb',
                                                    backgroundColor: '#eff6ff',
                                                    border: '1px solid #bfdbfe',
                                                    borderRadius: '8px',
                                                    width: 34,
                                                    height: 34,
                                                    transition: 'all 0.25s ease',
                                                    '&:hover': {
                                                        backgroundColor: '#2563eb',
                                                        color: '#fff',
                                                        transform: 'translateY(-2px)',
                                                        boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
                                                    },
                                                }}
                                            >
                                                <DownloadIcon sx={{ fontSize: 18 }} />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <Pagination
                        count={totalPages} page={page}
                        onChange={(_, v) => onPageChange(v)}
                        color="primary" showFirstButton showLastButton
                        sx={{ '& .MuiPaginationItem-root': { fontWeight: 600 } }}
                    />
                </Box>
            )}
        </Card>
    );
}
