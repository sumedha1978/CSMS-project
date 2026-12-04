import { useState } from "react";
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import dynamicPricingService from "../../../../services/dynamicPricingService";
import toast from "react-hot-toast";

export default function AssignmentDrawer({ open, onClose, onRefresh }) {
  const [formData, setFormData] = useState({
    scope: "LOCATION",
    target: "Kothrud",
    city: "Pune",
    planName: "Peak Saver",
    planVersion: "v2",
    priority: 2,
    effectiveFrom: "2026-09-01",
    effectiveTo: "2026-12-31",
  });

  const handleSubmit = () => {
    dynamicPricingService.addAssignment(formData);
    toast.success("Plan Assignment created successfully!");
    onRefresh();
    onClose();
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { width: { xs: "100%", sm: 460 }, p: 3 },
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>
          Create Plan Assignment
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2.5 }} />

      <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
        Assignment Hierarchy Precedence: <strong>GLOBAL (P1) → LOCATION (P2) → SITE (P3)</strong>.
      </Alert>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <FormControl fullWidth>
          <InputLabel>Precedence Scope Level</InputLabel>
          <Select
            value={formData.scope}
            label="Precedence Scope Level"
            onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
          >
            <MenuItem value="GLOBAL">GLOBAL (Network-Wide)</MenuItem>
            <MenuItem value="LOCATION">LOCATION / CITY LEVEL</MenuItem>
            <MenuItem value="SITE">SITE SPECIFIC</MenuItem>
          </Select>
        </FormControl>

        <TextField
          fullWidth
          label="Target Cluster / Site Name"
          value={formData.target}
          onChange={(e) => setFormData({ ...formData, target: e.target.value })}
        />

        <TextField
          fullWidth
          label="City"
          value={formData.city}
          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
        />

        <FormControl fullWidth>
          <InputLabel>Tariff Plan</InputLabel>
          <Select
            value={formData.planName}
            label="Tariff Plan"
            onChange={(e) => setFormData({ ...formData, planName: e.target.value })}
          >
            <MenuItem value="Peak Saver">Peak Saver (v2)</MenuItem>
            <MenuItem value="Night Owl">Night Owl (v3)</MenuItem>
            <MenuItem value="Corporate Fleet">Corporate Fleet (v2)</MenuItem>
            <MenuItem value="Weekend Special">Weekend Special (v1)</MenuItem>
          </Select>
        </FormControl>

        <TextField
          fullWidth
          type="number"
          label="Precedence Rank (Priority)"
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
        />

        <TextField
          fullWidth
          type="date"
          label="Effective From"
          value={formData.effectiveFrom}
          onChange={(e) => setFormData({ ...formData, effectiveFrom: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          fullWidth
          type="date"
          label="Effective To"
          value={formData.effectiveTo}
          onChange={(e) => setFormData({ ...formData, effectiveTo: e.target.value })}
          InputLabelProps={{ shrink: true }}
        />
      </Box>

      <Box sx={{ mt: "auto", pt: 3, display: "flex", gap: 1.5 }}>
        <Button fullWidth onClick={onClose} sx={{ fontWeight: 600 }}>
          Cancel
        </Button>
        <Button fullWidth variant="contained" color="primary" onClick={handleSubmit} sx={{ fontWeight: 700 }}>
          Assign Plan
        </Button>
      </Box>
    </Drawer>
  );
}
