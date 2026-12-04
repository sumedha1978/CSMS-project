import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
} from "@mui/material";

export default function PerformanceTable() {
  const [viewMode, setViewMode] = useState("LOCATION");

  const locationData = [
    { location: "Baner", city: "Pune", plans: 5, sites: 22, sessions: "2,458", revenue: "₹4.85L", profit: "₹1.72L", margin: "35.5%", health: "98.2%" },
    { location: "Hinjewadi", city: "Pune", plans: 3, sites: 18, sessions: "1,820", revenue: "₹3.80L", profit: "₹1.24L", margin: "32.6%", health: "100%" },
    { location: "Koramangala", city: "Bengaluru", plans: 4, sites: 15, sessions: "2,100", revenue: "₹4.25L", profit: "₹1.48L", margin: "34.8%", health: "96.5%" },
    { location: "Andheri", city: "Mumbai", plans: 6, sites: 28, sessions: "3,200", revenue: "₹6.12L", profit: "₹1.98L", margin: "32.4%", health: "97.8%" },
    { location: "Whitefield", city: "Bengaluru", plans: 3, sites: 12, sessions: "1,540", revenue: "₹2.98L", profit: "₹95K", margin: "31.9%", health: "94.2%" },
    { location: "Viman Nagar", city: "Pune", plans: 2, sites: 8, sessions: "680", revenue: "₹1.28L", profit: "₹36K", margin: "28.1%", health: "82.0%" },
  ];

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 2,
        border: "1px solid #E5E7EB",
        boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
        mb: 3,
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.1rem", color: "#0f172a" }}>
          Active Tariff Performance
        </Typography>

        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(e, val) => val && setViewMode(val)}
          size="small"
          sx={{ height: 32 }}
        >
          <ToggleButton value="LOCATION" sx={{ px: 2, fontWeight: 600, textTransform: "none", fontSize: "0.8rem" }}>
            By Location
          </ToggleButton>
          <ToggleButton value="CITY" sx={{ px: 2, fontWeight: 600, textTransform: "none", fontSize: "0.8rem" }}>
            By City
          </ToggleButton>
          <ToggleButton value="SITE" sx={{ px: 2, fontWeight: 600, textTransform: "none", fontSize: "0.8rem" }}>
            By Site
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>LOCATION</TableCell>
              <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>CITY</TableCell>
              <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>PLANS</TableCell>
              <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>SITES</TableCell>
              <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>SESSIONS</TableCell>
              <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>REVENUE</TableCell>
              <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>PROFIT</TableCell>
              <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>MARGIN</TableCell>
              <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>HEALTH</TableCell>
              <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>ACTIONS</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {locationData.map((row, idx) => (
              <TableRow key={idx} hover sx={{ "&:hover": { bgcolor: "rgba(37,99,235,0.04)" } }}>
                <TableCell sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>{row.location}</TableCell>
                <TableCell sx={{ color: "#64748b", fontSize: "0.85rem" }}>{row.city}</TableCell>
                <TableCell align="center">
                  <Chip label={row.plans} size="small" variant="outlined" sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }} />
                </TableCell>
                <TableCell align="center" sx={{ fontSize: "0.85rem" }}>{row.sites}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, color: "#0f172a", fontSize: "0.85rem" }}>
                  {row.sessions}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: "#2563eb", fontSize: "0.85rem" }}>
                  {row.revenue}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, color: "#16a34a", fontSize: "0.85rem" }}>
                  {row.profit}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, fontSize: "0.85rem" }}>
                  {row.margin}
                </TableCell>
                <TableCell align="center">
                  <Chip
                    label={row.health}
                    size="small"
                    color={parseFloat(row.health) >= 95 ? "success" : parseFloat(row.health) >= 90 ? "warning" : "error"}
                    sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }}
                  />
                </TableCell>
                <TableCell align="center">
                  <Button size="small" variant="text" sx={{ fontWeight: 700, textTransform: "none", fontSize: "0.8rem", p: 0.5 }}>
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
