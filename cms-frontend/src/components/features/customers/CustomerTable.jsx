import {
  Box,
  Card,
  Typography,
  Chip,
  Avatar,
  IconButton,
  Tooltip,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Pagination,
} from "@mui/material";
import PeopleIcon from '@mui/icons-material/People';
import ViewIcon from '@mui/icons-material/Visibility';
import { CARD_STYLE } from "../../../config/constants";
import { getInitials, formatDate } from "./customerUtils";
import CustomerSearch from "./CustomerSearch";

/**
 * Sortable customer table with skeleton, empty state, and pagination.
 *
 * @param {object}   props
 * @param {Array}    props.customers    - paginated slice
 * @param {boolean}  props.loading
 * @param {string}   props.orderBy
 * @param {string}   props.order       - 'asc' | 'desc'
 * @param {Function} props.onSort
 * @param {number}   props.page
 * @param {number}   props.totalPages
 * @param {Function} props.onPageChange
 * @param {Function} props.onView      - (customer) => void
 */
export default function CustomerTable({
  customers,
  loading,
  orderBy,
  order,
  onSort,
  page,
  totalPages,
  onPageChange,
  onView,
  searchValue,
  onSearchChange,
}) {
  const col = (label, prop) => (
    <TableCell sx={{ fontWeight: 700, color: "#475569" }}>
      <TableSortLabel
        active={orderBy === prop}
        direction={orderBy === prop ? order : "asc"}
        onClick={() => onSort(prop)}
      >
        {label}
      </TableSortLabel>
    </TableCell>
  );

  return (
    <Card
      className="animate-fade-in-up stagger-5"
      sx={{
        mt: 1.5,
        borderRadius: 3,
        border: "1px solid #e2e8f0",
        overflow: "hidden",
        boxShadow: "0 1px 3px rgba(15,23,42,0.06)",
      }}
    >
      {/* Search Box */}
      <Box
        sx={{
          p: 1.5,
          borderBottom: "1px solid #e2e8f0",
          display: "flex",
          flexDirection: {
            xs: "column",
            sm: "row",
          },
          gap: 1.5,
          justifyContent: "space-between",
          alignItems: {
            xs: "stretch",
            sm: "center",
          },
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            color: "#0f172a",
            fontSize: "1rem",
          }}
        >
          All Customers
        </Typography>

        <CustomerSearch
          value={searchValue}
          onChange={onSearchChange}
          sx={{
            width: {
              xs: "100%",
              sm: 280,
              md: 350,
            },
          }}
        />
      </Box>

      {/* Table */}
      <TableContainer
        sx={{
          maxHeight: 350,
          overflowY: "auto",
          overflowX: "auto", // horizontal scroll
          width: "100%",
        }}
      >
        <Table
          stickyHeader
          sx={{
            minWidth: {
              xs: 900,
              sm: 1100,
              md: 1200,
              lg: "100%",
            },

            tableLayout: "auto",

            "& .MuiTableCell-root": {
              py: 1,
              px: 2,
              whiteSpace: "nowrap", // keeps text in one line
            },

            "& .MuiTableHead-root .MuiTableCell-root": {
              backgroundColor: "#f8fafc",
              fontWeight: 700,
              color: "#475569",
            },
          }}
        >
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f8fafc" }}>
              {col("Customer", "name")}
              {col("Email", "email")}
              <TableCell scope="col" component="th"  sx={{ fontWeight: 700, color: "#475569" }}>
                Phone
              </TableCell>
              {col("Location", "city")}
              <TableCell scope="col" component="th"  sx={{ fontWeight: 700, color: "#475569" }}>
                Status
              </TableCell>
              {col("Registered", "registrationDate")}
              <TableCell scope="col" component="th" 
                sx={{ fontWeight: 700, color: "#475569" }}
                align="center"
              >
                Details
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                  <PeopleIcon sx={{ fontSize: 48, color: "#cbd5e1", mb: 1 }} />
                  <Typography color="#64748b" fontWeight={600}>
                    No customers found
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              customers.map((customer) => (
                <TableRow
                  key={customer.id}
                  hover
                  sx={{
                    cursor: "pointer",
                    "&:hover": { backgroundColor: "#f8fafc" },
                  }}
                  onClick={() => onView(customer)}
                >
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          fontSize: "0.8rem",
                          fontWeight: 700,
                          bgcolor: "#e0e7ff",
                          color: "#4338ca",
                        }}
                      >
                        {getInitials(customer.firstName, customer.lastName)}
                      </Avatar>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        color="#0f172a"
                      >
                        {customer.firstName} {customer.lastName}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="#1e293b">
                      {customer.email || "—"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="#1e293b">
                      {customer.phoneNumber || "—"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="#3b1e1e">
                      {[customer.city, customer.state]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={customer.status || "—"}
                      size="small"
                      sx={{
                        fontWeight: 700,
                        fontSize: "0.7rem",
                        backgroundColor:
                          customer.status === "ACTIVE" ? "#dcfce7" : "#fee2e2",
                        color:
                          customer.status === "ACTIVE" ? "#16a34a" : "#dc2626",
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="#64748b">
                      {formatDate(customer.registrationDate)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="View Details">
                      <IconButton aria-label="action" 
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          onView(customer);
                        }}
                      >
                        <ViewIcon fontSize="small" sx={{ color: "#2563eb" }} />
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
        <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, v) => onPageChange(v)}
            color="primary"
            showFirstButton
            showLastButton
            sx={{ "& .MuiPaginationItem-root": { fontWeight: 600 } }}
          />
        </Box>
      )}
    </Card>
  );
}
