import { Box, Paper, Typography, LinearProgress, Chip, Button } from "@mui/material";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

export default function PricingHealthCard() {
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
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <HealthAndSafetyIcon sx={{ color: "#2563eb", fontSize: 22 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.05rem", color: "#0f172a" }}>
              Pricing Health Score
            </Typography>
          </Box>
          <Chip label="HEALTHY" color="success" size="small" sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }} />
        </Box>

        <Box sx={{ mb: 2.5 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
            <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.85rem" }}>
              Dynamic Rate Coverage
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
              98.2%
            </Typography>
          </Box>
          <LinearProgress variant="determinate" value={98.2} color="success" sx={{ height: 6, borderRadius: 3 }} />
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", p: 1.25, bgcolor: "#f8fafc", borderRadius: 1.5 }}>
            <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.85rem" }}>
              Legacy Fallback Rate:
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
              1.8% (3 Sites)
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", p: 1.25, bgcolor: "#f8fafc", borderRadius: 1.5 }}>
            <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.85rem" }}>
              Pricing Resolution Errors:
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: "#16a34a", fontSize: "0.85rem" }}>
              0% (Clean)
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ mt: 2, pt: 1.5, borderTop: "1px solid #E5E7EB", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
          <WarningAmberIcon sx={{ color: "#ca8a04", fontSize: 18 }} />
          <Typography variant="caption" sx={{ fontWeight: 600, color: "#ca8a04", fontSize: "0.8rem" }}>
            2 Warning Sites (Missing Peak Rate)
          </Typography>
        </Box>
        <Button size="small" variant="outlined" color="warning" sx={{ fontWeight: 700, textTransform: "none", fontSize: "0.8rem", height: 30 }}>
          Resolve
        </Button>
      </Box>
    </Paper>
  );
}
