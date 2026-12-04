import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityIcon from "@mui/icons-material/Visibility";
import HistoryIcon from "@mui/icons-material/History";
import dynamicPricingService from "../../../../services/dynamicPricingService";
import JsonDiffDrawer from "./JsonDiffDrawer";

export default function AuditLogsView() {
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLog, setSelectedLog] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setLogs(dynamicPricingService.getAuditLogs());
  }, []);

  const handleOpenLog = (log) => {
    setSelectedLog(log);
    setDrawerOpen(true);
  };

  const filteredLogs = logs.filter(
    (l) =>
      l.entityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.changedBy.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      {/* Search Header */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 2,
          border: "1px solid #E5E7EB",
          boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <HistoryIcon sx={{ color: "#2563eb", fontSize: 22 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.1rem", color: "#0f172a" }}>
            Pricing Configuration Audit Logs
          </Typography>
        </Box>

        <TextField
          size="small"
          placeholder="Search by entity, summary, or user..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: "#64748b" }} />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: 320, "& .MuiOutlinedInput-root": { height: 40, borderRadius: 2 } }}
        />
      </Paper>

      {/* Audit Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 2,
          border: "1px solid #E5E7EB",
          boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
          overflow: "hidden",
        }}
      >
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>LOG ID</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>MODULE</TableCell>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>ENTITY NAME</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>ACTION</TableCell>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>CHANGED BY</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>TIMESTAMP</TableCell>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>SUMMARY & REASON</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>DIFF</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredLogs.map((row) => (
                <TableRow key={row.id} hover sx={{ "&:hover": { bgcolor: "rgba(37,99,235,0.04)" } }}>
                  <TableCell sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>{row.id}</TableCell>
                  <TableCell align="center">
                    <Chip label={row.module} size="small" variant="outlined" sx={{ fontWeight: 600, height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>{row.entityName}</TableCell>
                  <TableCell align="center">
                    <Chip
                      label={row.action}
                      size="small"
                      color={
                        row.action === "VERSIONED"
                          ? "primary"
                          : row.action === "CREATED"
                          ? "success"
                          : row.action === "UPDATED"
                          ? "info"
                          : "error"
                      }
                      sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }}
                    />
                  </TableCell>
                  <TableCell sx={{ color: "#64748b", fontSize: "0.85rem" }}>{row.changedBy}</TableCell>
                  <TableCell align="center" sx={{ color: "#64748b", fontSize: "0.8rem" }}>
                    {row.timestamp}
                  </TableCell>
                  <TableCell sx={{ fontSize: "0.85rem" }}>
                    <Typography variant="body2" sx={{ fontWeight: 600, color: "#0f172a", fontSize: "0.85rem" }}>
                      {row.summary}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="View JSON Diff Drawer">
                      <IconButton size="small" color="primary" onClick={() => handleOpenLog(row)}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* JSON Diff Drawer */}
      <JsonDiffDrawer
        log={selectedLog}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </Box>
  );
}
