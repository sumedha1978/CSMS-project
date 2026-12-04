import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Alert,
} from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

export default function PlanDeactivateModal({ open, plan, onClose, onConfirm }) {
  if (!plan) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, color: "error.main" }}>
        <WarningAmberIcon /> Deactivate Tariff Plan
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ mb: 2 }}>
          Are you sure you want to deactivate <strong>{plan.name} ({plan.version})</strong>?
        </Typography>

        <Alert severity="warning" sx={{ borderRadius: 2 }}>
          Deactivating this plan will cause assigned sites ({plan.siteCount} sites) to fallback to legacy baseline pricing.
        </Alert>
      </DialogContent>
      <DialogActions sx={{ p: 2.5 }}>
        <Button onClick={onClose} sx={{ fontWeight: 600 }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={() => onConfirm(plan.id)}
          sx={{ fontWeight: 700 }}
        >
          Confirm Deactivation
        </Button>
      </DialogActions>
    </Dialog>
  );
}
