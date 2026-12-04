import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  Drawer,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import dynamicPricingService from "../../../../services/dynamicPricingService";
import toast from "react-hot-toast";

export default function CampaignsManager() {
  const [campaigns, setCampaigns] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "Monsoon Drive Offer",
    target: "Location: Pune Cluster",
    planName: "Peak Saver",
    discountType: "Percentage",
    discountValue: 15,
    priority: 5,
    effectiveFrom: "2026-08-15",
    effectiveTo: "2026-10-31",
  });

  const loadCampaigns = () => {
    setCampaigns(dynamicPricingService.getCampaigns());
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const handleAddCampaign = () => {
    dynamicPricingService.addCampaign(formData);
    toast.success("Promotional Campaign created successfully!");
    loadCampaigns();
    setDrawerOpen(false);
  };

  return (
    <Box>
      {/* Priority Notice Alert */}
      <Alert severity="info" sx={{ mb: 3, borderRadius: 2, "& .MuiAlert-message": { fontWeight: 600, fontSize: "0.875rem" } }}>
        Priority Resolution: When multiple campaigns match a charging session, the highest priority campaign (lowest priority rank number) is automatically applied.
      </Alert>

      {/* Action Header */}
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
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <LocalOfferIcon sx={{ color: "#7c3aed", fontSize: 22 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.1rem", color: "#0f172a" }}>
            Promotional Tariff Campaigns
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setDrawerOpen(true)}
          sx={{ height: 40, borderRadius: 2, textTransform: "none", fontWeight: 600 }}
        >
          Create Campaign
        </Button>
      </Paper>

      {/* Table */}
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
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>CAMPAIGN NAME</TableCell>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>TARGET SEGMENT</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>DISCOUNT TYPE</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>DISCOUNT</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>PRIORITY</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>EFFECTIVE PERIOD</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>SESSIONS</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>REVENUE</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>STATUS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {campaigns.map((row) => (
                <TableRow key={row.id} hover sx={{ "&:hover": { bgcolor: "rgba(37,99,235,0.04)" } }}>
                  <TableCell sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>{row.name}</TableCell>
                  <TableCell sx={{ color: "#64748b", fontSize: "0.85rem" }}>{row.target}</TableCell>
                  <TableCell align="center">
                    <Chip label={row.discountType} size="small" variant="outlined" sx={{ fontWeight: 600, height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: "#7c3aed", fontSize: "0.85rem" }}>
                    {row.discountType === "Percentage" ? `-${row.discountValue}%` : `-₹${row.discountValue}/kWh`}
                  </TableCell>
                  <TableCell align="center">
                    <Chip label={`P${row.priority}`} size="small" sx={{ fontWeight: 800, bgcolor: "#f1f5f9", height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                  <TableCell align="center" sx={{ color: "#64748b", fontSize: "0.8rem" }}>
                    {row.effectiveFrom} → {row.effectiveTo}
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: "#0f172a", fontSize: "0.85rem" }}>
                    {row.sessionsCount}
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: "#16a34a", fontSize: "0.85rem" }}>
                    ₹{row.revenue ? row.revenue.toLocaleString("en-IN") : 0}
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={row.status}
                      size="small"
                      color={row.status === "ACTIVE" ? "success" : row.status === "SCHEDULED" ? "info" : "default"}
                      sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: "100%", sm: 420 }, p: 3 } }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: "#0f172a" }}>
          Create Promotional Campaign
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            fullWidth
            size="small"
            label="Campaign Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <TextField
            fullWidth
            size="small"
            label="Target Scope / Customer Segment"
            value={formData.target}
            onChange={(e) => setFormData({ ...formData, target: e.target.value })}
          />
          <FormControl fullWidth size="small">
            <InputLabel>Discount Type</InputLabel>
            <Select
              value={formData.discountType}
              label="Discount Type"
              onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
            >
              <MenuItem value="Percentage">Percentage Discount (%)</MenuItem>
              <MenuItem value="Flat">Flat Tariff Discount (₹/kWh)</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Discount Value"
            value={formData.discountValue}
            onChange={(e) => setFormData({ ...formData, discountValue: parseFloat(e.target.value) })}
          />
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Priority Rank (P1 to P10)"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
          />
          <TextField
            fullWidth
            size="small"
            type="date"
            label="Effective From"
            value={formData.effectiveFrom}
            onChange={(e) => setFormData({ ...formData, effectiveFrom: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            fullWidth
            size="small"
            type="date"
            label="Effective To"
            value={formData.effectiveTo}
            onChange={(e) => setFormData({ ...formData, effectiveTo: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
        </Box>
        <Box sx={{ mt: "auto", pt: 3, display: "flex", gap: 1.5 }}>
          <Button fullWidth onClick={() => setDrawerOpen(false)} sx={{ fontWeight: 600, height: 40 }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" color="primary" onClick={handleAddCampaign} sx={{ fontWeight: 700, height: 40 }}>
            Create Campaign
          </Button>
        </Box>
      </Drawer>
    </Box>
  );
}
