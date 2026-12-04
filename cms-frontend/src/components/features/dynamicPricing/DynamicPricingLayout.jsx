import { useState } from "react";
import {
  Box,
  Typography,
  Chip,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  useTheme,
} from "@mui/material";
import { Routes, Route, Navigate } from "react-router-dom";

// Material Icons
import AddIcon from "@mui/icons-material/Add";

// Sub-components
import PricingDashboard from "./Dashboard/PricingDashboard";
import PlansList from "./Plans/PlansList";
import ScopeAssignments from "./Assignments/ScopeAssignments";
import TimeSlotsManager from "./TimeSlots/TimeSlotsManager";
import SurgeRulesEngine from "./SurgeRules/SurgeRulesEngine";
import CampaignsManager from "./Campaigns/CampaignsManager";
import PricingAnalytics from "./Analytics/PricingAnalytics";
import PricingSimulator from "./Simulator/PricingSimulator";
import AuditLogsView from "./AuditLogs/AuditLogsView";

// Wizard Modal
import CreatePlanWizardModal from "./Plans/CreatePlanWizard/CreatePlanWizardModal";

export default function DynamicPricingLayout() {
  const theme = useTheme();
  const [wizardOpen, setWizardOpen] = useState(false);
  const [selectedSiteFilter, setSelectedSiteFilter] = useState("ALL");

  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 1, minHeight: "100vh" }}>
      {/* Page Header (Matching BillingIntelligenceHeader) */}
      <Box
        display="flex"
        flexDirection={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        gap={2}
        sx={{ mb: 3 }}
      >
        {/* Left Side */}
        <Box>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: "#0f172a",
                fontSize: { xs: "1.5rem", sm: "2.125rem" },
              }}
            >
              Dynamic Pricing Module
            </Typography>
            <Chip
              label="Engine Active"
              color="primary"
              size="small"
              sx={{ fontWeight: 700, borderRadius: 1.5, height: 24, fontSize: "0.75rem" }}
            />
          </Box>

          <Typography
            sx={{
              color: "#64748b",
              fontSize: "0.875rem",
              mt: 0.5,
            }}
          >
            Manage multi-tier EV charging tariffs, time-of-use schedules, real-time demand surge rules & promotional campaigns.
          </Typography>
        </Box>

        {/* Right Side Controls */}
        <Box
          display="flex"
          alignItems="center"
          gap={1.5}
          flexWrap="wrap"
          justifyContent={{ xs: "flex-start", md: "flex-end" }}
        >
          <FormControl size="small" sx={{ minWidth: 200, bgcolor: "#fff" }}>
            <InputLabel id="site-filter-label" sx={{ fontSize: "0.85rem" }}>
              Target Cluster Scope
            </InputLabel>
            <Select
              labelId="site-filter-label"
              value={selectedSiteFilter}
              label="Target Cluster Scope"
              onChange={(e) => setSelectedSiteFilter(e.target.value)}
              sx={{ height: 40, borderRadius: 2 }}
            >
              <MenuItem value="ALL">All Network Sites (148)</MenuItem>
              <MenuItem value="PUNE">Pune Region (48)</MenuItem>
              <MenuItem value="MUMBAI">Mumbai Cluster (52)</MenuItem>
              <MenuItem value="BENGALURU">Bengaluru Hub (48)</MenuItem>
            </Select>
          </FormControl>

          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setWizardOpen(true)}
            sx={{
              height: 40,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              px: 2.5,
            }}
          >
            Create New Plan
          </Button>
        </Box>
      </Box>

      {/* Sub-View Routes Driven by Left Sidebar Sub-Tabs */}
      <Routes>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<PricingDashboard siteFilter={selectedSiteFilter} />} />
        <Route path="plans" element={<PlansList openWizard={() => setWizardOpen(true)} />} />
        <Route path="assignments" element={<ScopeAssignments />} />
        <Route path="time-slots" element={<TimeSlotsManager />} />
        <Route path="surge-rules" element={<SurgeRulesEngine />} />
        <Route path="campaigns" element={<CampaignsManager />} />
        <Route path="analytics" element={<PricingAnalytics />} />
        <Route path="simulator" element={<PricingSimulator />} />
        <Route path="audit-logs" element={<AuditLogsView />} />
      </Routes>

      {/* Create Plan Stepper Wizard Modal */}
      <CreatePlanWizardModal open={wizardOpen} onClose={() => setWizardOpen(false)} />
    </Box>
  );
}
