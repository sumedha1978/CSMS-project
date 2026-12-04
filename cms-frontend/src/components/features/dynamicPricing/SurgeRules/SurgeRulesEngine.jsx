import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Chip,
  Card,
  CardContent,
  Drawer,
  TextField,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import BoltIcon from "@mui/icons-material/Bolt";
import dynamicPricingService from "../../../../services/dynamicPricingService";
import toast from "react-hot-toast";

export default function SurgeRulesEngine() {
  const [surgeRules, setSurgeRules] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [formData, setFormData] = useState({
    planName: "Peak Saver",
    version: "v2",
    utilizationThreshold: 80,
    minSessions: 5,
    multiplier: 1.5,
  });

  const loadRules = () => {
    setSurgeRules(dynamicPricingService.getSurgeRules());
  };

  useEffect(() => {
    loadRules();
  }, []);

  const handleAddRule = () => {
    dynamicPricingService.addSurgeRule(formData);
    toast.success("New Surge Rule created!");
    loadRules();
    setDrawerOpen(false);
  };

  return (
    <Box>
      {/* Header */}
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
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <BoltIcon sx={{ color: "#ca8a04", fontSize: 24 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.1rem", color: "#0f172a" }}>
              Real-Time Demand Surge Rules Engine
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.85rem", mt: 0.25 }}>
            Automatically adjust rate multipliers when site occupancy and active session load reach peak demand thresholds.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setDrawerOpen(true)}
          sx={{ height: 40, borderRadius: 2, textTransform: "none", fontWeight: 600 }}
        >
          Add Surge Rule
        </Button>
      </Paper>

      {/* Surge Rule Cards Grid */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {surgeRules.map((rule) => (
          <Grid item xs={12} sm={6} md={3} key={rule.id}>
            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                border: "1px solid #E5E7EB",
                boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
                height: "100%",
                minHeight: 180,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transition: ".2s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 8px 18px rgba(15,23,42,.08)",
                },
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.95rem" }}>
                    {rule.planName}
                  </Typography>
                  <Chip
                    label={rule.status}
                    size="small"
                    color={rule.status === "ACTIVE" ? "success" : "default"}
                    sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }}
                  />
                </Box>

                <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, fontSize: "0.7rem" }}>
                  TRIGGER CONDITION:
                </Typography>
                <Paper elevation={0} sx={{ p: 1.25, my: 0.75, bgcolor: "#f8fafc", borderRadius: 1.5, border: "1px solid #f1f5f9" }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: "#0f172a", fontSize: "0.8rem" }}>
                    Utilization ≥ {rule.utilizationThreshold}% AND Sessions ≥ {rule.minSessions}
                  </Typography>
                </Paper>

                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 1.5 }}>
                  <Box>
                    <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.7rem", display: "block" }}>
                      MULTIPLIER
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 800, color: "#ca8a04", fontSize: "1.2rem" }}>
                      {rule.multiplier}x
                    </Typography>
                  </Box>

                  <Box sx={{ textAlign: "right" }}>
                    <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.7rem", display: "block" }}>
                      TRIGGERED
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                      {rule.triggeredSessions} sessions
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Add Surge Rule Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: "100%", sm: 420 }, p: 3 } }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: "#0f172a" }}>
          Create Surge Rule Trigger
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            fullWidth
            size="small"
            label="Plan Name"
            value={formData.planName}
            onChange={(e) => setFormData({ ...formData, planName: e.target.value })}
          />
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Occupancy / Utilization Threshold (%)"
            value={formData.utilizationThreshold}
            onChange={(e) => setFormData({ ...formData, utilizationThreshold: parseFloat(e.target.value) })}
          />
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Minimum Active Sessions Count"
            value={formData.minSessions}
            onChange={(e) => setFormData({ ...formData, minSessions: parseInt(e.target.value) })}
          />
          <TextField
            fullWidth
            size="small"
            type="number"
            inputProps={{ step: "0.1" }}
            label="Surge Multiplier (e.g. 1.5x)"
            value={formData.multiplier}
            onChange={(e) => setFormData({ ...formData, multiplier: parseFloat(e.target.value) })}
          />
        </Box>
        <Box sx={{ mt: "auto", pt: 3, display: "flex", gap: 1.5 }}>
          <Button fullWidth onClick={() => setDrawerOpen(false)} sx={{ fontWeight: 600, height: 40 }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" color="primary" onClick={handleAddRule} sx={{ fontWeight: 700, height: 40 }}>
            Save Rule
          </Button>
        </Box>
      </Drawer>
    </Box>
  );
}
