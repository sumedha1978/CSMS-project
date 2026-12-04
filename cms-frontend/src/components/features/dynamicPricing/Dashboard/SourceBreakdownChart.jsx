import { Box, Paper, Typography } from "@mui/material";
import PieChartIcon from "@mui/icons-material/PieChart";

export default function SourceBreakdownChart() {
  const sources = [
    { label: "Time Slot Schedule", percent: 61, color: "#2563eb" },
    { label: "Promotional Campaigns", percent: 18, color: "#7c3aed" },
    { label: "Demand Surge Engine", percent: 14, color: "#ea580c" },
    { label: "Legacy Fallback Rate", percent: 7, color: "#94a3b8" },
  ];

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        borderRadius: 2,
        border: "1px solid #E5E7EB",
        boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
        height: "100%",
        minHeight: 250,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <PieChartIcon sx={{ color: "#2563eb", fontSize: 22 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.05rem", color: "#0f172a" }}>
            Pricing Source Breakdown
          </Typography>
        </Box>

        {/* Visual Multi-Segment Bar */}
        <Box
          sx={{
            display: "flex",
            height: 14,
            borderRadius: 1.5,
            overflow: "hidden",
            mb: 2.5,
          }}
        >
          {sources.map((item, idx) => (
            <Box
              key={idx}
              sx={{
                width: `${item.percent}%`,
                bgcolor: item.color,
                transition: "all 0.3s ease",
              }}
            />
          ))}
        </Box>

        {/* Legend List */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {sources.map((item, idx) => (
            <Box
              key={idx}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                p: 1.25,
                bgcolor: "#f8fafc",
                borderRadius: 1.5,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: item.color }} />
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#0f172a", fontSize: "0.85rem" }}>
                  {item.label}
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                {item.percent}%
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Paper>
  );
}
