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
  TablePagination,
} from "@mui/material";

import {
  getStatusColor,
  getStatusLabel,
  formatDate,
  formatEnergy,
  formatDuration,
  calculateDuration,
} from "./transactionUtils";

import MeterValuesDialog from "./MeterValuesDialog";

export default function TransactionTable({
  transactions = [],
  loading,
  page,
  rowsPerPage,
  totalElements,
  onPageChange,
  onRowsPerPageChange,
  onViewDetails,
  onRemoteStop,
}) {
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const handleViewDetails = (transaction) => {
    setSelectedTransaction(transaction);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedTransaction(null);
  };
  return (
    <Card
      sx={{
        mt: 1.5,
        borderRadius: 3,
        border: "1px solid #e2e8f0",
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(15,23,42,0.06)",
      }}
    >
      {/* Table */}
      <TableContainer
        sx={{
          maxHeight: 400,
          overflowY: "auto",
        }}
      >
        <Table stickyHeader sx={{ minWidth: 1300 }}>
          <TableHead>
            <TableRow>
              {[
                "Transaction ID",
                "Charger ID",
                "Customer",
                "Connector ID",
                "Start Time",
                "End Time",
                "Duration",
                "Energy",
                "Amount",
                "Status",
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
                <TableCell colSpan={10} align="center" sx={{ py: 10 }}>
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
              transactions.map((transaction, idx) => {
                const duration = calculateDuration(
                  transaction.startTime,
                  transaction.endTime,
                );

                const statusColors = getStatusColor(transaction.state);

                const isActive = ["ACTIVE", "CREATED"].includes(
                  transaction.state,
                );

                return (
                  <TableRow
                    key={transaction.transactionId ?? transaction.id ?? idx}
                    hover
                    onClick={() => handleViewDetails(transaction)}
                    sx={{
                      cursor: "pointer",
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
                        #{transaction.transactionId}
                      </Typography>
                    </TableCell>

                    {/* Charger ID */}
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
                        }}
                      >
                        {transaction.customerName || "-"}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          color: "#334155",
                        }}
                      >
                        conn {transaction.connectorId}
                      </Typography>
                    </TableCell>

                    {/* Start Time */}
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

                    {/* End Time */}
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
                          fontWeight: 700,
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
                        ₹{transaction.totalAmount || 0}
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
      <MeterValuesDialog
        open={openDialog}
        onClose={handleCloseDialog}
        transaction={selectedTransaction}
        customerName={selectedTransaction?.customerName}
        onRefresh={() => {
          // optional refresh callback
        }}
      />
    </Card>
  );
}
