import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  Chip,
  Button,
  Grid,
  Paper,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import BlockIcon from "@mui/icons-material/Block";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import ScheduleIcon from "@mui/icons-material/Schedule";

export default function PlanDetailDrawer({ plan, open, onClose, onEditVersion, onDeactivate }) {
  const theme = useTheme();

  if (!plan) return null;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 540 },
          bgcolor: "#ffffff",
          p: 3,
        },
      }}
    >
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              {plan.name}
            </Typography>
            <Chip label={plan.version} color="primary" size="small" sx={{ fontWeight: 700, fontFamily: "monospace" }} />
            <Chip
              label={plan.status}
              size="small"
              color={plan.status === "ACTIVE" ? "success" : "default"}
              sx={{ fontWeight: 700 }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary">
            {plan.description}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* Overview Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6}>
          <Paper elevation={0} sx={{ p: 2, bgcolor: "#f8fafc", borderRadius: 2 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              BASE RATE
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "primary.main", fontFamily: "monospace" }}>
              ₹{plan.baseRate}/kWh
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={6}>
          <Paper elevation={0} sx={{ p: 2, bgcolor: "#f8fafc", borderRadius: 2 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
              ASSIGNED SITES
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              {plan.siteCount} Sites
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Detailed Meta */}
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
        PLAN CONFIGURATION METADATA
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", py: 1, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="body2" color="text.secondary">Scope Type:</Typography>
          <Chip label={plan.scope} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", py: 1, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="body2" color="text.secondary">Effective Date Range:</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: "monospace" }}>
            {plan.effectiveFrom} → {plan.effectiveTo}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", py: 1, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="body2" color="text.secondary">Total Revenue Generated:</Typography>
          <Typography variant="body2" sx={{ fontWeight: 700, color: "success.main", fontFamily: "monospace" }}>
            ₹{plan.revenue ? plan.revenue.toLocaleString("en-IN") : "0"}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "space-between", py: 1, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="body2" color="text.secondary">Created By:</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {plan.createdBy} ({plan.createdDate})
          </Typography>
        </Box>
      </Box>

      {/* Action Buttons */}
      <Box sx={{ mt: "auto", display: "flex", gap: 2 }}>
        <Button
          fullWidth
          variant="contained"
          color="primary"
          startIcon={<EditIcon />}
          onClick={() => {
            onClose();
            onEditVersion(plan);
          }}
          sx={{ py: 1.2, fontWeight: 700 }}
        >
          Edit / New Version ({plan.version} → v{parseInt(plan.version.replace("v", "")) + 1})
        </Button>
        <Button
          variant="outlined"
          color="error"
          startIcon={<BlockIcon />}
          onClick={() => {
            onClose();
            onDeactivate(plan);
          }}
          sx={{ py: 1.2, fontWeight: 700 }}
        >
          Deactivate
        </Button>
      </Box>
    </Drawer>
  );
}
