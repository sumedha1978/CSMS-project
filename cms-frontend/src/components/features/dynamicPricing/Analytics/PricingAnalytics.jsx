import {
  Box,
  Paper,
  Typography,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

export default function PricingAnalytics() {
  const metrics = [
    { label: "REVENUE UPLIFT", value: "₹18.72L", change: "+18.5%", color: "#16a34a" },
    { label: "NET PROFIT MARGIN", value: "34.6%", change: "+4.2 pts", color: "#2563eb" },
    { label: "PRICED SESSIONS", value: "13,743", change: "+15.2%", color: "#0891b2" },
    { label: "ENERGY DELIVERED", value: "142 MWh", change: "+12.8%", color: "#7c3aed" },
    { label: "AVG TARIFF RATE", value: "₹9.2/kWh", change: "+2.1%", color: "#ca8a04" },
    { label: "DYNAMIC COVERAGE", value: "98.2%", change: "148 Sites", color: "#16a34a" },
  ];

  const planComparison = [
    { name: "Peak Saver v2", sessions: "2,458", energy: "7,866 kWh", revenue: "₹4.85L", profit: "₹1.72L", margin: "35.5%", rate: "₹10/kWh", growth: "+11.2%" },
    { name: "Night Owl v3", sessions: "5,820", energy: "18,620 kWh", revenue: "₹9.20L", profit: "₹3.10L", margin: "33.7%", rate: "₹7/kWh", growth: "+14.8%" },
    { name: "Corporate Fleet v2", sessions: "3,820", energy: "12,224 kWh", revenue: "₹6.50L", profit: "₹2.14L", margin: "32.9%", rate: "₹9/kWh", growth: "+8.4%" },
    { name: "Weekend Special v1", sessions: "1,245", energy: "3,984 kWh", revenue: "₹2.18L", profit: "₹74K", margin: "33.9%", rate: "₹8/kWh", growth: "+6.5%" },
  ];

  return (
    <Box>
      {/* 6 Metric Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {metrics.map((m, idx) => (
          <Grid item xs={12} sm={6} md={2} key={idx}>
            <Box
              sx={{
                bgcolor: "#fff",
                border: "1px solid #E5E7EB",
                borderRadius: 2,
                p: 1.5,
                height: 110,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
                transition: ".2s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 8px 18px rgba(15,23,42,.08)",
                },
              }}
            >
              <Typography sx={{ color: "#64748b", fontSize: 11, fontWeight: 700, letterSpacing: "0.05em" }}>
                {m.label}
              </Typography>
              <Typography sx={{ fontWeight: 700, fontSize: "1.3rem", color: m.color, lineHeight: 1.2 }}>
                {m.value}
              </Typography>

              <Box display="flex" alignItems="center" gap={0.5}>
                <TrendingUpIcon sx={{ fontSize: 16, color: "#16A34A" }} />
                <Typography sx={{ color: "#16A34A", fontWeight: 700, fontSize: 12 }}>
                  {m.change}
                </Typography>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>

      {/* Plan Performance Matrix Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 2,
          border: "1px solid #E5E7EB",
          boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
          p: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.1rem", color: "#0f172a", mb: 2 }}>
          Plan Yield & Margin Comparison Matrix
        </Typography>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>PLAN & VERSION</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>PRICED SESSIONS</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>TOTAL ENERGY</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>REVENUE YIELD</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>PROFIT YIELD</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>MARGIN %</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>AVG BASE RATE</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>YIELD GROWTH</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {planComparison.map((row, idx) => (
                <TableRow key={idx} hover sx={{ "&:hover": { bgcolor: "rgba(37,99,235,0.04)" } }}>
                  <TableCell sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>{row.name}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, fontSize: "0.85rem" }}>{row.sessions}</TableCell>
                  <TableCell align="right" sx={{ fontSize: "0.85rem" }}>{row.energy}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: "#2563eb", fontSize: "0.85rem" }}>{row.revenue}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: "#16a34a", fontSize: "0.85rem" }}>{row.profit}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, fontSize: "0.85rem" }}>{row.margin}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, fontSize: "0.85rem" }}>{row.rate}</TableCell>
                  <TableCell align="center">
                    <Chip label={row.growth} size="small" color="success" sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
