import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stepper,
  Step,
  StepLabel,
  Box,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
} from "@mui/material";
import dynamicPricingService from "../../../../../services/dynamicPricingService";
import toast from "react-hot-toast";

const STEPS = [
  "General Info",
  "Scope Assignment",
  "Time Slots",
  "Surge Rules",
  "Campaigns",
  "Analytics Targets",
  "Review & Publish",
];

export default function CreatePlanWizardModal({ open, onClose, isVersionUpdate = false, existingPlan = null }) {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    name: existingPlan?.name || "",
    description: existingPlan?.description || "",
    baseRate: existingPlan?.baseRate || 10,
    scope: existingPlan?.scope || "LOCATION",
    effectiveFrom: existingPlan?.effectiveFrom || "2026-09-01",
    effectiveTo: existingPlan?.effectiveTo || "2026-12-31",
    changeReason: "",
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (activeStep < STEPS.length - 1) {
      setActiveStep((prev) => prev + 1);
    } else {
      // Save
      if (isVersionUpdate && existingPlan) {
        dynamicPricingService.updatePlanVersion(existingPlan.id, formData, formData.changeReason);
        toast.success(`Plan updated to new version v${parseInt(existingPlan.version.replace("v", "")) + 1}!`);
      } else {
        dynamicPricingService.addPlan(formData);
        toast.success("New Dynamic Tariff Plan created successfully!");
      }
      onClose();
      setActiveStep(0);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>
        {isVersionUpdate ? `Update Plan Version: ${existingPlan?.name} (${existingPlan?.version})` : "Create New Dynamic Pricing Plan"}
      </DialogTitle>
      <DialogContent>
        {/* Stepper Header */}
        <Box sx={{ py: 2 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {STEPS.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {isVersionUpdate && (
          <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
            Modifying this live plan will automatically publish a new version bump (<strong>v{parseInt(existingPlan?.version.replace("v", "") || 1) + 1}</strong>) and record your reason in Audit Logs.
          </Alert>
        )}

        {/* Step 0: General Info */}
        {activeStep === 0 && (
          <Grid container spacing= {2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Plan Name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                disabled={isVersionUpdate}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Base Rate (₹/kWh)"
                value={formData.baseRate}
                onChange={(e) => handleChange("baseRate", parseFloat(e.target.value))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
              />
            </Grid>
            {isVersionUpdate && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Version Change Reason (Required for Audit Log)"
                  value={formData.changeReason}
                  onChange={(e) => handleChange("changeReason", e.target.value)}
                  placeholder="e.g. Adjusted base tariff for Q3 peak demand"
                />
              </Grid>
            )}
          </Grid>
        )}

        {/* Step 1: Scope */}
        {activeStep === 1 && (
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Precedence Scope</InputLabel>
                <Select
                  value={formData.scope}
                  label="Precedence Scope"
                  onChange={(e) => handleChange("scope", e.target.value)}
                >
                  <MenuItem value="GLOBAL">Global (All Sites)</MenuItem>
                  <MenuItem value="LOCATION">Location / City Level</MenuItem>
                  <MenuItem value="SITE">Specific Site</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Effective From"
                value={formData.effectiveFrom}
                onChange={(e) => handleChange("effectiveFrom", e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Effective To"
                value={formData.effectiveTo}
                onChange={(e) => handleChange("effectiveTo", e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        )}

        {/* Step 2-5 Placeholder details */}
        {activeStep >= 2 && activeStep <= 5 && (
          <Box sx={{ py: 4, textAlign: "center" }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
              Configure {STEPS[activeStep]}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Parameters for {STEPS[activeStep]} will be inherited from standard rule templates.
            </Typography>
          </Box>
        )}

        {/* Step 6: Review & Publish */}
        {activeStep === 6 && (
          <Box sx={{ py: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
              Review Plan Summary
            </Typography>
            <Box sx={{ p: 2, bgcolor: "#f8fafc", borderRadius: 2, display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography variant="body2"><strong>Plan Name:</strong> {formData.name}</Typography>
              <Typography variant="body2"><strong>Base Rate:</strong> ₹{formData.baseRate}/kWh</Typography>
              <Typography variant="body2"><strong>Scope:</strong> {formData.scope}</Typography>
              <Typography variant="body2"><strong>Effective Period:</strong> {formData.effectiveFrom} → {formData.effectiveTo}</Typography>
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2.5, justifyContent: "space-between" }}>
        <Button disabled={activeStep === 0} onClick={handleBack} sx={{ fontWeight: 600 }}>
          Back
        </Button>
        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button onClick={onClose} sx={{ fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleNext}
            sx={{ fontWeight: 700 }}
          >
            {activeStep === STEPS.length - 1 ? (isVersionUpdate ? "Publish New Version" : "Publish Plan") : "Next Step"}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}
