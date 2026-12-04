import React, { useState, Fragment } from "react";
import {
  Box,
  Card,
  Chip,
  Collapse,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Pagination,
} from "@mui/material";
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUp from '@mui/icons-material/KeyboardArrowUp';
import AlertActiveIcon from '@mui/icons-material/NotificationsActive';
import { CARD_STYLE } from "../../../config/constants";
import AlertDetails from "./AlertDetails";

const ITEMS_PER_PAGE = 4;

export default function AlertChargerTable({
  siteid,
  chargers,
  onResolve,
  resolvedAlertSignal,
}) {
  const [chargerSearch, setChargerSearch] = useState("");
  const [expandedRow, setExpandedRow] = useState(null);
  const [page, setPage] = useState(1);

  const renderChip = (label, bgColor, color) => (
    <Chip
      label={label}
      size="small"
      sx={{
        px: 0.75,
        height: 24,
        borderRadius: "10px",
        backgroundColor: bgColor,
        color,
        fontWeight: 700,
        fontSize: "0.7rem",
        opacity: 1,
      }}
    />
  );

  const filteredChargers = chargers.filter((c) =>
    c.chargerId?.toLowerCase().includes(chargerSearch.toLowerCase()),
  );

  const totalPages = Math.ceil(filteredChargers.length / ITEMS_PER_PAGE);
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const paginatedChargers = filteredChargers.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const handleSearchChange = (e) => {
    setChargerSearch(e.target.value);
    setPage(1);
    setExpandedRow(null);
  };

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
      <Box p={2}>
        <TextField
          fullWidth
          size="small"
          label="Search Charger"
          placeholder="Search by Charger ID..."
          value={chargerSearch}
          onChange={handleSearchChange}
          sx={{
            backgroundColor: "#fff",
            borderRadius: 2,
            "& .MuiInputLabel-root": { fontSize: "0.82rem" },
            "& .MuiInputBase-input": { fontSize: "0.82rem" },
          }}
        />
      </Box>

      <TableContainer>
        <Table
          size="small"
          sx={{ "& .MuiTableCell-root": { py: 0.9, px: 1.1 } }}
        >
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f8fafc" }}>
              <TableCell scope="col" component="th"  width={60} />
              <TableCell scope="col" component="th" 
                align="center"
                sx={{ fontWeight: 700, fontSize: "0.8rem" }}
              >
                Charger
              </TableCell>
              <TableCell scope="col" component="th" 
                align="center"
                sx={{ fontWeight: 700, color: "#dc2626", fontSize: "0.8rem" }}
              >
                Critical
              </TableCell>
              <TableCell scope="col" component="th" 
                align="center"
                sx={{ fontWeight: 700, color: "#ea580c", fontSize: "0.8rem" }}
              >
                Warning
              </TableCell>
              <TableCell scope="col" component="th" 
                align="center"
                sx={{ fontWeight: 700, color: "#16a34a", fontSize: "0.8rem" }}
              >
                Resolved
              </TableCell>
              <TableCell scope="col" component="th" 
                align="center"
                sx={{ fontWeight: 700, fontSize: "0.8rem" }}
              >
                Charger Status
              </TableCell>
              <TableCell scope="col" component="th" 
                align="center"
                sx={{ fontWeight: 700, fontSize: "0.8rem" }}
              >
                Last Updated
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedChargers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                  <AlertActiveIcon
                    sx={{ fontSize: 36, color: "#cbd5e1", mb: 1.5 }}
                  />
                  <Typography
                    fontWeight={700}
                    color="#475569"
                    sx={{ fontSize: "0.85rem" }}
                  >
                    No chargers found for this site
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paginatedChargers.map((row) => {
                const expanded = expandedRow === row.chargerId;
                const status = row.activeCount > 0 ? "FAULTED" : "AVAILABLE";

                return (
                  <Fragment key={row.chargerId}>
                    <TableRow
                      hover
                      onClick={() =>
                        setExpandedRow(expanded ? null : row.chargerId)
                      }
                      sx={{
                        cursor: "pointer",
                        transition: "0.2s",
                        "&:hover": { backgroundColor: "#f8fafc" },
                      }}
                    >
                      <TableCell align="center">
                        <IconButton aria-label="action" 
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedRow(expanded ? null : row.chargerId);
                          }}
                        >
                          {expanded ? (
                            <KeyboardArrowUp sx={{ fontSize: 18 }} />
                          ) : (
                            <KeyboardArrowDown sx={{ fontSize: 18 }} />
                          )}
                        </IconButton>
                      </TableCell>
                      <TableCell align="center">
                        <Typography
                          fontWeight={700}
                          color="#0f172a"
                          sx={{ fontSize: "0.82rem" }}
                        >
                          {row.chargerId}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {renderChip(
                          row.criticalCount ?? 0,
                          "#fee2e2",
                          "#dc2626",
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {renderChip(
                          row.warningCount ?? 0,
                          "#ffedd5",
                          "#ea580c",
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {renderChip(
                          row.resolvedCount ?? 0,
                          "#dcfce7",
                          "#16a34a",
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={status}
                          size="small"
                          sx={{
                            backgroundColor:
                              status === "AVAILABLE" ? "#74f785" : "#fee2e2",
                            color:
                              status === "AVAILABLE" ? "#166534" : "#991b1b",
                            fontWeight: 700,
                            borderRadius: "10px",
                            fontSize: "0.7rem",
                            height: 24,
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Typography
                          variant="body2"
                          color="#64748b"
                          sx={{
                            fontSize: "0.75rem",
                            fontWeight: row.lastUpdated ? 400 : 600,
                          }}
                        >
                          {row.lastUpdated
                            ? new Date(row.lastUpdated).toLocaleString()
                            : "—"}
                        </Typography>
                      </TableCell>
                    </TableRow>

                    <TableRow>
                      <TableCell colSpan={7} sx={{ p: 0, border: 0 }}>
                        <Collapse in={expanded} timeout="auto" unmountOnExit>
                          <AlertDetails
                            siteid={siteid}
                            chargerId={row.chargerId}
                            onResolve={onResolve}
                            resolvedAlertSignal={resolvedAlertSignal}
                            criticalCounts={row.criticalCount}
                            WarningCounts={row.warningCount}
                            resolvedCounts={row.resolvedCount}
                            detailsLoading={false}
                            page={1}
                            alertsPerPage={10}
                          />
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {totalPages > 1 && (
        <Box
          display="flex"
          justifyContent="center"
          py={2}
          sx={{ borderTop: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }}
        >
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, value) => {
              setPage(value);
              setExpandedRow(null);
            }}
            shape="rounded"
            size="small"
          />
        </Box>
      )}
    </Card>
  );
}
