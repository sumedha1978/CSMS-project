import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Chip,
  Alert,
} from "@mui/material";
import ScienceIcon from "@mui/icons-material/Science";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import dynamicPricingService from "../../../../services/dynamicPricingService";

export default function PricingSimulator() {
  const [inputs, setInputs] = useState({
    city: "Pune",
    location: "Baner",
    site: "Baner Station 01",
    date: "2026-08-13",
    time: "10:00",
    utilization: 85,
    activeSessions: 6,
    membership: "None",
  });

  const [result, setResult] = useState(() => dynamicPricingService.simulatePricing(inputs));

  const handleCalculate = () => {
    const output = dynamicPricingService.simulatePricing(inputs);
    setResult(output);
  };

  return (
    <Box>
      <Grid container spacing={2}>
        {/* Left Column: Parameter Inputs */}
        <Grid item xs={12} md={5}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 2,
              border: "1px solid #E5E7EB",
              boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
              height: "100%",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <ScienceIcon sx={{ color: "#2563eb", fontSize: 22 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.05rem", color: "#0f172a" }}>
                Simulation Inputs
              </Typography>
            </Box>

            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 700, fontSize: "0.7rem", letterSpacing: "0.05em", mb: 1, display: "block" }}>
              1. SESSION CONTEXT
            </Typography>

            <Grid container spacing={1.5} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>City</InputLabel>
                  <Select
                    value={inputs.city}
                    label="City"
                    onChange={(e) => setInputs({ ...inputs, city: e.target.value })}
                  >
                    <MenuItem value="Pune">Pune</MenuItem>
                    <MenuItem value="Mumbai">Mumbai</MenuItem>
                    <MenuItem value="Bengaluru">Bengaluru</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Location</InputLabel>
                  <Select
                    value={inputs.location}
                    label="Location"
                    onChange={(e) => setInputs({ ...inputs, location: e.target.value })}
                  >
                    <MenuItem value="Baner">Baner</MenuItem>
                    <MenuItem value="Hinjewadi">Hinjewadi</MenuItem>
                    <MenuItem value="Koramangala">Koramangala</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="date"
                  label="Session Date"
                  value={inputs.date}
                  onChange={(e) => setInputs({ ...inputs, date: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  size="small"
                  type="time"
                  label="Session Time"
                  value={inputs.time}
                  onChange={(e) => setInputs({ ...inputs, time: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>

            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 700, fontSize: "0.7rem", letterSpacing: "0.05em", mb: 1, display: "block" }}>
              2. STATION CONDITIONS
            </Typography>

            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#0f172a", fontSize: "0.85rem" }}>
                  Station Utilization %
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                  {inputs.utilization}%
                </Typography>
              </Box>
              <Slider
                value={inputs.utilization}
                onChange={(e, val) => setInputs({ ...inputs, utilization: val })}
                min={0}
                max={100}
                sx={{ py: 1 }}
              />
              {inputs.utilization >= 80 && (
                <Alert severity="warning" size="small" sx={{ py: 0, borderRadius: 1, "& .MuiAlert-message": { fontSize: "0.75rem" } }}>
                  Surge threshold reached: Utilization {inputs.utilization}% ≥ 80%
                </Alert>
              )}
            </Box>

            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#0f172a", fontSize: "0.85rem" }}>
                  Active Sessions Count
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                  {inputs.activeSessions} Sessions
                </Typography>
              </Box>
              <Slider
                value={inputs.activeSessions}
                onChange={(e, val) => setInputs({ ...inputs, activeSessions: val })}
                min={0}
                max={12}
                sx={{ py: 1 }}
              />
            </Box>

            <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 700, fontSize: "0.7rem", letterSpacing: "0.05em", mb: 1, display: "block" }}>
              3. CUSTOMER MEMBERSHIP
            </Typography>

            <FormControl fullWidth size="small" sx={{ mb: 2.5 }}>
              <InputLabel>Membership Tier</InputLabel>
              <Select
                value={inputs.membership}
                label="Membership Tier"
                onChange={(e) => setInputs({ ...inputs, membership: e.target.value })}
              >
                <MenuItem value="None">None (Standard Retail Customer)</MenuItem>
                <MenuItem value="Gold">Corporate Gold Member (-₹2/kWh)</MenuItem>
                <MenuItem value="New Member">EV First New Member (-10%)</MenuItem>
              </Select>
            </FormControl>

            <Button
              fullWidth
              variant="contained"
              color="primary"
              startIcon={<PlayArrowIcon />}
              onClick={handleCalculate}
              sx={{ height: 40, borderRadius: 2, textTransform: "none", fontWeight: 700 }}
            >
              Calculate Dynamic Rate
            </Button>
          </Paper>
        </Grid>

        {/* Right Column: Decision Pipeline Output */}
        <Grid item xs={12} md={7}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 2,
              border: "1px solid #E5E7EB",
              boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
              height: "100%",
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.05rem", color: "#0f172a", mb: 0.5 }}>
              Pricing Resolution Debugger
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", fontSize: "0.85rem", mb: 2.5 }}>
              Step-by-step resolution path evaluated for this charging session:
            </Typography>

            {/* Decision Tree Nodes */}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 2.5 }}>
              {/* Step 1: Base Rate */}
              <Paper elevation={0} sx={{ p: 1.5, bgcolor: "#f8fafc", borderRadius: 1.5, borderLeft: "4px solid #2563eb" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                    1. BASE TARIFF PLAN
                  </Typography>
                  <Chip label={`₹${result.baseRate.toFixed(2)}/kWh`} size="small" color="primary" sx={{ fontWeight: 800, height: 22, fontSize: "0.75rem" }} />
                </Box>
                <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.75rem" }}>
                  Matched assigned plan: <strong>{result.planName}</strong>
                </Typography>
              </Paper>

              {/* Step 2: Time Slot */}
              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  bgcolor: result.slotApplied ? "#eff6ff" : "#f8fafc",
                  borderRadius: 1.5,
                  borderLeft: `4px solid ${result.slotApplied ? "#2563eb" : "#cbd5e1"}`,
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                    2. TIME SLOT OVERRIDE
                  </Typography>
                  <Chip
                    label={result.slotApplied ? `₹${result.slotRate.toFixed(2)}/kWh` : "Not Applied"}
                    size="small"
                    color={result.slotApplied ? "primary" : "default"}
                    sx={{ fontWeight: 800, height: 22, fontSize: "0.75rem" }}
                  />
                </Box>
                <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.75rem" }}>
                  {result.slotApplied ? `Active slot: ${result.slotName}` : "No time slot schedule active during this hour"}
                </Typography>
              </Paper>

              {/* Step 3: Surge */}
              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  bgcolor: result.surgeApplied ? "#fefce8" : "#f8fafc",
                  borderRadius: 1.5,
                  borderLeft: `4px solid ${result.surgeApplied ? "#eab308" : "#cbd5e1"}`,
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                    3. DEMAND SURGE MULTIPLIER
                  </Typography>
                  <Chip
                    label={result.surgeApplied ? `${result.surgeMultiplier}x Multiplier` : "1.0x (Standard)"}
                    size="small"
                    color={result.surgeApplied ? "warning" : "default"}
                    sx={{ fontWeight: 800, height: 22, fontSize: "0.75rem" }}
                  />
                </Box>
                <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.75rem" }}>
                  {result.surgeApplied
                    ? `Occupancy ${inputs.utilization}% ≥ threshold → Rate after surge: ₹${result.rateAfterSurge.toFixed(2)}/kWh`
                    : "Occupancy below surge threshold"}
                </Typography>
              </Paper>

              {/* Step 4: Campaign */}
              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  bgcolor: result.campaignApplied ? "#f3e8ff" : "#f8fafc",
                  borderRadius: 1.5,
                  borderLeft: `4px solid ${result.campaignApplied ? "#9333ea" : "#cbd5e1"}`,
                }}
              >
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                    4. PROMOTIONAL CAMPAIGN
                  </Typography>
                  <Chip
                    label={result.campaignApplied ? `-₹${result.campaignDiscount.toFixed(2)}/kWh` : "None Applied"}
                    size="small"
                    color={result.campaignApplied ? "secondary" : "default"}
                    sx={{ fontWeight: 800, height: 22, fontSize: "0.75rem" }}
                  />
                </Box>
                <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.75rem" }}>
                  {result.campaignApplied ? result.campaignName : "No promotional campaign matched this user group"}
                </Typography>
              </Paper>
            </Box>

            {/* Final Rate Banner */}
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                bgcolor: "#0f172a",
                color: "#ffffff",
                borderRadius: 2,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Box>
                <Typography variant="overline" sx={{ letterSpacing: "0.08em", color: "#94a3b8", fontSize: "0.7rem" }}>
                  FINAL CALCULATED DYNAMIC RATE
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 800, color: "#60a5fa" }}>
                  ₹{result.finalRate.toFixed(2)}
                  <Typography component="span" variant="h6" sx={{ color: "#94a3b8", ml: 1, fontSize: "1rem" }}>
                    / kWh
                  </Typography>
                </Typography>
                <Typography variant="caption" sx={{ color: "#cbd5e1", fontSize: "0.75rem" }}>
                  Resolution: {result.resolutionPath} @ {result.effectiveTimestamp}
                </Typography>
              </Box>

              <CheckCircleOutlineIcon sx={{ fontSize: 42, color: "#22c55e" }} />
            </Paper>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
