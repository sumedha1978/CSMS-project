import { useState } from "react";
import {
  Box,
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  IconButton,
  Tooltip,
  TablePagination,
  Button,
} from "@mui/material";

import ViewIcon from '@mui/icons-material/Visibility';
import StopIcon from '@mui/icons-material/Stop';
import SearchIcon from '@mui/icons-material/Search';
import DownloadIcon from '@mui/icons-material/FileDownloadOutlined';

import TransactionFilters from "./TransactionFilters";

import {
  getStatusColor,
  getStatusLabel,
  formatDate,
  formatEnergy,
  formatDuration,
  calculateDuration,
} from "./transactionUtils";

export default function TransactionTable({
  transactions = [],
  loading,
  filters,
  onFilterChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onApplyFilter,
  page,
  rowsPerPage,
  totalElements,
  onPageChange,
  onRowsPerPageChange,
  onViewDetails,
  onExport,
  onRemoteStop,
}) {
  return (
    <Card
      sx={{
        borderRadius: 3,
        border: "1px solid #e2e8f0",
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(15,23,42,0.06)",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.5,
        }}
      >
        <Box>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: "1rem",
              color: "#0f172a",
            }}
          >
            Transactions
          </Typography>

          <Typography
            sx={{
              fontSize: "0.75rem",
              color: "#64748b",
              mt: 0.3,
            }}
          >
            Monitor charging sessions, energy consumption and billing
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<DownloadIcon />}
            onClick={onExport}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              borderColor: "#e2e8f0",
              color: "#475569",
              fontWeight: 600,
            }}
          >
            Export CSV
          </Button>
        </Box>
      </Box>

      {/* Filters */}
      <TransactionFilters
        filters={filters}
        onFilterChange={onFilterChange}
        startDate={startDate}
        endDate={endDate}
        onStartDateChange={onStartDateChange}
        onEndDateChange={onEndDateChange}
        onApplyFilter={onApplyFilter}
      />

      {/* Table */}
      <TableContainer
        sx={{
          maxHeight: 560,
          overflowY: "auto",
        }}
      >
        <Table
          stickyHeader
          sx={{
            minWidth: 1300,
          }}
        >
          <TableHead>
            <TableRow>
              {[
                "Transaction ID",
                "Charger ID",
                "Customer",
                "Start Time",
                "End Time",
                "Duration",
                "Energy (kWh)",
                "Amount",
                "Status",
                "Payment",
                "Location",
                "Actions",
              ].map((head) => (
                <TableCell scope="col" component="th" 
                  key={head}
                  sx={{
                    backgroundColor: "#f8fafc",
                    color: "#64748b",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    borderBottom: "1px solid #e2e8f0",
                    whiteSpace: "nowrap",
                    py: 1.5,
                  }}
                >
                  {head}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={12} align="center" sx={{ py: 10 }}>
                  <CircularProgress size={34} />
                </TableCell>
              </TableRow>
            ) : transactions.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={12}
                  align="center"
                  sx={{
                    py: 10,
                    color: "#64748b",
                    fontSize: "0.9rem",
                  }}
                >
                  No transactions found
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((transaction, index) => {
                const duration = calculateDuration(
                  transaction.startTime,
                  transaction.endTime
                );

                const isActive = ["ACTIVE", "CREATED"].includes(
                  transaction.state
                );

                const statusColors = getStatusColor(transaction.state);

                return (
                  <TableRow
                    key={transaction.transactionId}
                    hover
                    sx={{
                      transition: "all 0.2s ease",
                      "&:hover": {
                        backgroundColor: "#f8fafc",
                      },
                    }}
                  >
                    {/* Transaction ID */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#334155",
                        }}
                      >
                        TXN_{transaction.transactionId}
                      </Typography>
                    </TableCell>

                    {/* Charger */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          color: "#475569",
                        }}
                      >
                        {transaction.chargerId}
                      </Typography>
                    </TableCell>

                    {/* Customer */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: "0.78rem",
                          color: "#334155",
                          fontWeight: 500,
                        }}
                      >
                        {transaction.customerName || "—"}
                      </Typography>
                    </TableCell>

                    {/* Start */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: "0.76rem",
                          color: "#64748b",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatDate(transaction.startTime)}
                      </Typography>
                    </TableCell>

                    {/* End */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: "0.76rem",
                          color: "#64748b",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {transaction.endTime
                          ? formatDate(transaction.endTime)
                          : "-"}
                      </Typography>
                    </TableCell>

                    {/* Duration */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          color: "#334155",
                        }}
                      >
                        {formatDuration(duration)}
                      </Typography>
                    </TableCell>

                    {/* Energy */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          color: "#0f172a",
                        }}
                      >
                        {formatEnergy(transaction.energyConsumedKwh)}
                      </Typography>
                    </TableCell>

                    {/* Amount */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#0f172a",
                        }}
                      >
                        ₹{transaction.amount || 0}
                      </Typography>
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <Chip
                        label={getStatusLabel(transaction.state)}
                        size="small"
                        sx={{
                          backgroundColor: statusColors.bg,
                          color: statusColors.text,
                          border: `1px solid ${statusColors.border}`,
                          fontWeight: 700,
                          fontSize: "0.68rem",
                          height: 24,
                        }}
                      />
                    </TableCell>

                    {/* Payment */}
                    <TableCell>
                      <Chip
                        label={transaction.paymentStatus || "Paid"}
                        size="small"
                        sx={{
                          backgroundColor: "#dcfce7",
                          color: "#15803d",
                          border: "1px solid #bbf7d0",
                          fontWeight: 700,
                          fontSize: "0.68rem",
                          height: 24,
                        }}
                      />
                    </TableCell>

                    {/* Location */}
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: "0.76rem",
                          color: "#475569",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {transaction.location || "Delhi EV Center"}
                      </Typography>
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                        }}
                      >
                        <Tooltip title="View Details">
                          <IconButton aria-label="action" 
                            size="small"
                            onClick={() => onViewDetails(transaction)}
                            sx={{
                              color: "#64748b",
                              "&:hover": {
                                backgroundColor: "#eff6ff",
                                color: "#2563eb",
                              },
                            }}
                          >
                            <ViewIcon sx={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>

                        {isActive && (
                          <Tooltip title="Stop Session">
                            <IconButton aria-label="action" 
                              size="small"
                              onClick={() => onRemoteStop(transaction)}
                              sx={{
                                color: "#dc2626",
                                "&:hover": {
                                  backgroundColor: "#fef2f2",
                                },
                              }}
                            >
                              <StopIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        component="div"
        count={totalElements}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(e, newPage) => onPageChange(newPage)}
        onRowsPerPageChange={(e) =>
          onRowsPerPageChange(parseInt(e.target.value, 10))
        }
        rowsPerPageOptions={[5, 10, 25, 50]}
        sx={{
          borderTop: "1px solid #e2e8f0",

          "& .MuiTablePagination-toolbar": {
            minHeight: 60,
          },

          "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
            {
              fontSize: "0.8rem",
              color: "#64748b",
            },
        }}
      />
    </Card>
  );
}




// import { useState } from 'react';
// import {
//     Box,
//     Card,
//     CardContent,
//     Typography,
//     Chip,
//     IconButton,
//     Tooltip,
//     LinearProgress,
//     Button,
//     Dialog,
//     DialogTitle,
//     DialogContent,
//     DialogActions,
//     CircularProgress,
// } from '@mui/material';
// import ChargerIcon from '@mui/icons-material///     EvStation';
// import TimeIcon from '@mui/icons-material///     AccessTime';
// import EnergyIcon from '@mui/icons-material///     ElectricBolt';
// import ViewIcon from '@mui/icons-material///     Visibility';
// import CustomerIcon from '@mui/icons-material///     Person';
// import StopIcon from '@mui/icons-material///     Stop';
// import // from '@mui/icons-material///';

// import {
//     getStatusColor,
//     getStatusLabel,
//     formatDate,
//     formatEnergy,
//     formatDuration,
//     calculateDuration,
// } from './transactionUtils';
// import transactionService from '../../../services/transactions/transactionService';
// import toast from 'react-hot-toast';
// import { handleApiError } from '../../../utils/errorHandler';

// /**
//  * Individual Transaction Card
//  * Displays transaction info in a premium card format.
//  * Includes Remote Stop function.
//  */
// export default function TransactionCard({ transaction, customerName, onViewDetails, onRefresh, maxEnergy = 50 }) {
//     const [isHovered, setIsHovered] = useState(false);
//     const [stopDialogOpen, setStopDialogOpen] = useState(false);
//     const [stopping, setStopping] = useState(false);

//     const statusColors = getStatusColor(transaction.state);
//     const duration = calculateDuration(transaction.startTime, transaction.endTime);
//     const energyPercent = Math.min((transaction.energyConsumedKwh || 0) / maxEnergy * 100, 100);

//     const isActive = ['CREATED', 'ACTIVE'].includes(transaction.state);

//     const handleOpenStopDialog = (e) => {
//         e.stopPropagation();
//         setStopDialogOpen(true);
//     };

//     const handleCloseStopDialog = (e) => {
//         if (e) e.stopPropagation();
//         setStopDialogOpen(false);
//     };

//     const handleRemoteStop = async (e) => {
//         if (e) e.stopPropagation();
//         setStopping(true);
//         try {
//             await transactionService.remoteStop(transaction.chargerId, transaction.transactionId);
//             toast.success(`Remote stop request sent for transaction #${transaction.transactionId}`);
//             handleCloseStopDialog();
//             if (onRefresh) {
//                 onRefresh();
//             }
//         } catch (error) {
//             handleApiError(error, 'Remote stop failed');
//         } finally {
//             setStopping(false);
//         }
//     };

//     return (
//         <Card
//             onMouseEnter={() => setIsHovered(true)}
//             onMouseLeave={() => setIsHovered(false)}
//             onClick={() => onViewDetails(transaction)}
//             sx={{
//                 borderRadius: 3,
//                 border: '1px solid',
//                 borderColor: isHovered ? statusColors.border : '#e2e8f0',
//                 boxShadow: isHovered
//                     ? '0 8px 30px rgba(0,0,0,0.12)'
//                     : '0 2px 12px rgba(0,0,0,0.06)',
//                 transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
//                 transform: isHovered ? 'translateY(-4px)' : 'none',
//                 cursor: 'pointer',
//                 overflow: 'hidden',
//                 position: 'relative',
//                 background: isActive
//                     ? 'linear-gradient(135deg, #ffffff 0%, #fffbeb 100%)'
//                     : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
//             }}
//         >
//             {/* Active indicator animation */}
//             {isActive && (
//                 <Box
//                     sx={{
//                         position: 'absolute',
//                         top: 0,
//                         left: 0,
//                         right: 0,
//                         height: 3,
//                         background: 'linear-gradient(90deg, #f59e0b, #fbbf24, #f59e0b)',
//                         backgroundSize: '200% 100%',
//                         animation: 'shimmer 2s infinite linear',
//                         '@keyframes shimmer': {
//                             '0%': { backgroundPosition: '200% 0' },
//                             '100%': { backgroundPosition: '-200% 0' },
//                         },
//                     }}
//                 />
//             )}

//             <CardContent sx={{ p: 2.5 }}>
//                 {/* Header Row */}
//                 <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
//                     <Box>
//                         <Typography
//                             variant="subtitle2"
//                             sx={{
//                                 color: '#64748b',
//                                 fontSize: '11px',
//                                 textTransform: 'uppercase',
//                                 letterSpacing: '0.5px',
//                                 mb: 0.5,
//                             }}
//                         >
//                             Transaction
//                         </Typography>
//                         <Typography variant="h6" fontWeight={700} color="#0f172a">
//                             #{transaction.transactionId}
//                         </Typography>
//                     </Box>
//                     <Chip
//                         label={getStatusLabel(transaction.state)}
//                         size="small"
//                         sx={{
//                             background: statusColors.bg,
//                             color: statusColors.text,
//                             fontWeight: 600,
//                             fontSize: '11px',
//                             border: `1px solid ${statusColors.border}`,
//                             height: 26,
//                         }}
//                     />
//                 </Box>

//                 {/* Info Grid */}
//                 <Box
//                     sx={{
//                         display: 'grid',
//                         gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
//                         gap: 2,
//                         mb: 2,
//                     }}
//                 >
//                     {/* Charger */}
//                     <Box display="flex" alignItems="center" gap={1} sx={{ minWidth: 0 }}>
//                         <ChargerIcon sx={{ fontSize: 18, color: '#64748b', flexShrink: 0 }} />
//                         <Box sx={{ minWidth: 0 }}>
//                             <Typography variant="caption" color="#64748b" display="block">
//                                 Charger
//                             </Typography>
//                             <Typography variant="body2" fontWeight={600} color="#0f172a" noWrap>
//                                 {transaction.chargerId}
//                             </Typography>
//                             <Typography variant="caption" color="#64748b" sx={{ fontSize: '10px' }}>
//                                 Connector {transaction.connectorId || 'N/A'}
//                             </Typography>
//                         </Box>
//                     </Box>

//                     {/* Customer */}
//                     <Box display="flex" alignItems="center" gap={1} sx={{ minWidth: 0 }}>
//                         <CustomerIcon sx={{ fontSize: 18, color: '#64748b', flexShrink: 0 }} />
//                         <Box sx={{ minWidth: 0 }}>
//                             <Typography variant="caption" color="#64748b" display="block">
//                                 Customer
//                             </Typography>
//                             <Tooltip
//                                 title={customerName || `Customer #${transaction.customerId}`}
//                                 placement="top"
//                                 arrow
//                                 disableHoverListener={!customerName}
//                             >
//                                 <Typography variant="body2" fontWeight={600} color="#0f172a" noWrap>
//                                     {customerName || `#${transaction.customerId}`}
//                                 </Typography>
//                             </Tooltip>
//                         </Box>
//                     </Box>

//                     {/* Duration */}
//                     <Box display="flex" alignItems="center" gap={1}>
//                         <TimeIcon sx={{ fontSize: 18, color: '#64748b' }} />
//                         <Box>
//                             <Typography variant="caption" color="#64748b" display="block">
//                                 Duration
//                             </Typography>
//                             <Typography variant="body2" fontWeight={600} color="#0f172a">
//                                 {formatDuration(duration)}
//                             </Typography>
//                         </Box>
//                     </Box>

//                     {/* Start Time */}
//                     <Box display="flex" alignItems="center" gap={1}>
//                         <Box sx={{ width: 18 }} />
//                         <Box>
//                             <Typography variant="caption" color="#64748b" display="block">
//                                 Started
//                             </Typography>
//                             <Typography variant="body2" fontWeight={500} color="#64748b" fontSize="12px">
//                                 {transaction.startTime ? formatDate(transaction.startTime) : "—"}
//                             </Typography>
//                         </Box>
//                     </Box>
//                 </Box>

//                 {/* Energy Progress */}
//                 <Box sx={{ mt: 2 }}>
//                     <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
//                         <Box display="flex" alignItems="center" gap={0.5}>
//                             <EnergyIcon sx={{ fontSize: 16, color: '#2563eb' }} />
//                             <Typography variant="caption" color="#64748b">
//                                 Energy Consumed
//                             </Typography>
//                         </Box>
//                         <Typography variant="body2" fontWeight={700} color="#2563eb">
//                             {formatEnergy(transaction.energyConsumedKwh)}
//                         </Typography>
//                     </Box>
//                     <LinearProgress
//                         variant="determinate"
//                         value={energyPercent}
//                         sx={{
//                             height: 8,
//                             borderRadius: 4,
//                             backgroundColor: '#e2e8f0',
//                             '& .MuiLinearProgress-bar': {
//                                 borderRadius: 4,
//                                 background: 'linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)',
//                             },
//                         }}
//                     />
//                 </Box>

//                 {/* Meter Details & Status */}
//                 <Box
//                     sx={{
//                         mt: 2,
//                         pt: 2,
//                         borderTop: '1px dashed #e2e8f0',
//                         display: 'flex',
//                         flexDirection: 'column',
//                         gap: 1.5,
//                     }}
//                 >
//                     <Box display="flex" justifyContent="space-between" alignItems="center">
//                         <Box>
//                             <Typography variant="caption" color="#64748b" display="block" fontSize="10px" textTransform="uppercase">
//                                 Meter Start
//                             </Typography>
//                             <Typography variant="body2" fontWeight={600} color="#475569" fontSize="13px">
//                                 {transaction.meterStart != null ? `${(transaction.meterStart / 1000).toFixed(2)} kWh` : '—'}
//                             </Typography>
//                         </Box>
//                         <Box textAlign="right">
//                             <Typography variant="caption" color="#64748b" display="block" fontSize="10px" textTransform="uppercase">
//                                 Meter Stop
//                             </Typography>
//                             <Typography variant="body2" fontWeight={600} color="#475569" fontSize="13px">
//                                 {transaction.meterStop != null ? `${(transaction.meterStop / 1000).toFixed(2)} kWh` : (isActive ? 'Ongoing' : '—')}
//                             </Typography>
//                         </Box>
//                     </Box>

//                     {!isActive && transaction.stopReason && (
//                         <Box
//                             sx={{
//                                 backgroundColor: '#f8fafc',
//                                 px: 1.5,
//                                 py: 0.75,
//                                 borderRadius: 1.5,
//                                 display: 'inline-flex',
//                                 alignItems: 'center',
//                                 gap: 1,
//                                 border: '1px solid #e2e8f0',
//                                 width: 'fit-content'
//                             }}
//                         >
//                             <Typography variant="caption" color="#64748b" fontWeight={500}>
//                                 Stop Reason:
//                             </Typography>
//                             <Typography variant="caption" color="#0f172a" fontWeight={600}>
//                                 {transaction.stopReason}
//                             </Typography>
//                         </Box>
//                     )}
//                 </Box>

//                 {/* Actions Footer */}
//                 <Box
//                     sx={{
//                         display: 'flex',
//                         justifyContent: isActive ? 'space-between' : 'center',
//                         alignItems: 'center',
//                         mt: 2,
//                         pt: 2,
//                         borderTop: '1px solid #e2e8f0',
//                         opacity: isHovered ? 1 : 0.8,
//                         transition: 'opacity 0.3s ease',
//                     }}
//                 >
//                     <Box
//                         sx={{
//                             display: 'flex',
//                             alignItems: 'center',
//                             gap: 0.5,
//                             color: '#2563eb',
//                             fontSize: '13px',
//                             fontWeight: 600,
//                         }}
//                     >
//                         <ViewIcon sx={{ fontSize: 16 }} />
//                         View Details
//                     </Box>

//                     {isActive && (
//                         <Button
//                             variant="outlined"
//                             size="small"
//                             color="error"
//                             startIcon={<StopIcon sx={{ fontSize: 14 }} />}
//                             onClick={handleOpenStopDialog}
//                             sx={{
//                                 fontSize: '11px',
//                                 fontWeight: 700,
//                                 py: 0.4,
//                                 px: 1.5,
//                                 borderRadius: 1.5,
//                                 textTransform: 'none',
//                                 borderColor: '#fca5a5',
//                                 color: '#dc2626',
//                                 '&:hover': {
//                                     backgroundColor: '#fef2f2',
//                                     borderColor: '#dc2626',
//                                 }
//                             }}
//                         >
//                             Stop Session
//                         </Button>
//                     )}
//                 </Box>
//             </CardContent>

//             {/* Remote Stop Confirmation Dialog */}
//             <Dialog
//                 open={stopDialogOpen}
//                 onClose={handleCloseStopDialog}
//                 onClick={(e) => e.stopPropagation()} // Prevent card click
//                 maxWidth="xs"
//                 fullWidth
//                 PaperProps={{
//                     sx: {
//                         borderRadius: 3,
//                         boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
//                     },
//                 }}
//             >
//                 <DialogTitle
//                     sx={{
//                         fontWeight: 700,
//                         fontSize: '1.15rem',
//                         borderBottom: '1px solid #e2e8f0',
//                         pb: 1.8,
//                     }}
//                 >
//                     Stop Charging Session
//                 </DialogTitle>
//                 <DialogContent sx={{ pt: 2.5, pb: 1.5 }}>
//                     <Typography sx={{ fontSize: '0.85rem', color: '#64748b' }}>
//                         Are you sure you want to remotely stop transaction <strong>#{transaction.transactionId}</strong> on charger <strong>{transaction.chargerId}</strong> (Connector #{transaction.connectorId})?
//                     </Typography>
//                 </DialogContent>
//                 <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
//                     <Button
//                         onClick={handleCloseStopDialog}
//                         disabled={stopping}
//                         sx={{
//                             color: '#64748b',
//                             fontWeight: 600,
//                             fontSize: '0.82rem',
//                             textTransform: 'none',
//                         }}
//                     >
//                         Cancel
//                     </Button>
//                     <Button
//                         variant="contained"
//                         onClick={handleRemoteStop}
//                         disabled={stopping}
//                         startIcon={stopping ? <CircularProgress size={16} color="inherit" /> : <StopIcon sx={{ fontSize: 16 }} />}
//                         sx={{
//                             backgroundColor: '#dc2626',
//                             borderRadius: 2,
//                             px: 2.5,
//                             fontWeight: 700,
//                             fontSize: '0.82rem',
//                             textTransform: 'none',
//                             boxShadow: 'none',
//                             '&:hover': {
//                                 backgroundColor: '#b91c1c',
//                             },
//                             '&:disabled': {
//                                 backgroundColor: '#fca5a5',
//                                 color: '#ef4444',
//                             },
//                         }}
//                     >
//                         {stopping ? 'Stopping...' : 'Stop Session'}
//                     </Button>
//                 </DialogActions>
//             </Dialog>
//         </Card>
//     );
// }
