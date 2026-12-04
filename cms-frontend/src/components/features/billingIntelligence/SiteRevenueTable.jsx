import React, { useMemo, useState } from "react";
import {
  Paper,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Button,
  TablePagination,
  TextField,
  InputAdornment,
  IconButton,
} from "@mui/material";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import SearchIcon from "@mui/icons-material/Search";
import SettingsIcon from "@mui/icons-material/Settings";
import ChargerRevenueTable from "./ChargerRevenueTable";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";

const rows = [
  {
    id: 1,
    site: "Pune IT Park",
    location: "Pune",
    revenue: "₹2.30L",
    energy: "3.2 MWh",
    sessions: 820,
    avgRevenue: "₹280",
    growth: 12.6,
    chargers: 16,
    connectors: 32,
  },
  {
    id: 2,
    site: "Magarpatta",
    location: "Pune",
    revenue: "₹1.90L",
    energy: "2.8 MWh",
    sessions: 650,
    avgRevenue: "₹292",
    growth: 8.4,
    chargers: 12,
    connectors: 24,
  },
  {
    id: 3,
    site: "BKC",
    location: "Mumbai",
    revenue: "₹2.80L",
    energy: "4.1 MWh",
    sessions: 980,
    avgRevenue: "₹285",
    growth: 15.1,
    chargers: 20,
    connectors: 40,
  },
];

export default function SiteRevenueTable({ search = "" }) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [expandedCharger, setExpandedCharger] = useState(null);
  const [expandedSite, setExpandedSite] = useState(null);

  const filteredRows = useMemo(() => {
    return rows.filter(
      (row) =>
        row.site.toLowerCase().includes(search.toLowerCase()) ||
        row.location.toLowerCase().includes(search.toLowerCase()),
    );
  }, [search]);

  return (
    <Paper
      sx={{
        mt: 2,
        borderRadius: 3,
        border: "1px solid #E5E7EB",
        overflow: "hidden",
        boxShadow: "0 2px 8px rgba(15,23,42,.05)",
      }}
    >
      {/* Top Toolbar */}

      <Box
        display="flex"
        justifyContent="flex-end"
        alignItems="center"
        p={2}
        gap={1.5}
      >
        <TextField
          size="small"
          placeholder="Search in table..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            width: 260,
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 18 }} />
              </InputAdornment>
            ),
          }}
        />

        <IconButton
          sx={{
            border: "1px solid #E5E7EB",
            borderRadius: 2,
          }}
        >
          <SettingsIcon />
        </IconButton>
      </Box>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow sx={{ bgcolor: "#F8FAFC" }}>
              <TableCell width={50}></TableCell>
              <TableCell>
                <b>Site</b>
              </TableCell>
              <TableCell>
                <b>Location</b>
              </TableCell>
              <TableCell>
                <b>Revenue</b>
              </TableCell>
              <TableCell>
                <b>Energy</b>
              </TableCell>
              <TableCell>
                <b>Sessions</b>
              </TableCell>
              <TableCell>
                <b>Avg Revenue</b>
              </TableCell>
              <TableCell>
                <b>Growth</b>
              </TableCell>
              <TableCell>
                <b>Chargers</b>
              </TableCell>
              <TableCell>
                <b>Connectors</b>
              </TableCell>
              <TableCell>
                <b>Action</b>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredRows
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row) => (
                <React.Fragment key={row.id}>
                  <TableRow
                    hover
                    key={row.id}
                    onClick={() =>
                      setExpandedCharger(
                        expandedCharger === row.site ? null : row.site,
                      )
                    }
                    sx={{ cursor: "pointer" }}
                  >
                    <TableCell width={50}>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedSite(
                            expandedSite === row.site ? null : row.site,
                          );
                        }}
                      >
                        {expandedSite === row.site ? (
                          <KeyboardArrowDownIcon />
                        ) : (
                          <KeyboardArrowRightIcon />
                        )}
                      </IconButton>
                    </TableCell>

                    <TableCell>
                      <Typography fontWeight={600}>{row.site}</Typography>
                    </TableCell>

                    <TableCell>{row.location}</TableCell>

                    <TableCell>{row.revenue}</TableCell>

                    <TableCell>{row.energy}</TableCell>

                    <TableCell>{row.sessions}</TableCell>

                    <TableCell>{row.avgRevenue}</TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          color: row.growth >= 0 ? "#16A34A" : "#DC2626",
                          fontWeight: 700,
                        }}
                      >
                        {row.growth > 0 ? "+" : ""}
                        {row.growth}%
                      </Typography>
                    </TableCell>

                    <TableCell>{row.chargers}</TableCell>

                    <TableCell>{row.connectors}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      sx={{
                        p: 0,
                        border: 0,
                      }}
                    >
                      <Collapse
                        in={expandedSite === row.site}
                        timeout="auto"
                        unmountOnExit
                      >
                        <Box
                          sx={{
                            ml: 8,
                            mr: 2,
                            my: 1,
                            borderLeft: "3px solid #E2E8F0",
                            pl: 2,
                          }}
                        >
                          <ChargerRevenueTable selectedSite={row.site} />
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filteredRows.length}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[5, 10]}
        onPageChange={(e, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
      />
    </Paper>
  );
}
