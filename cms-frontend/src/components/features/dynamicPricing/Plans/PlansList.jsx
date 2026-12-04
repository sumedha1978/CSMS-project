import { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import BlockIcon from "@mui/icons-material/Block";

import dynamicPricingService from "../../../../services/dynamicPricingService";
import PlanDetailDrawer from "./PlanDetailDrawer";
import PlanDeactivateModal from "./PlanDeactivateModal";
import CreatePlanWizardModal from "./CreatePlanWizard/CreatePlanWizardModal";
import toast from "react-hot-toast";

export default function PlansList({ openWizard }) {
  const [plans, setPlans] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [versionWizardOpen, setVersionWizardOpen] = useState(false);
  const [planToEdit, setPlanToEdit] = useState(null);

  const loadPlans = () => {
    setPlans(dynamicPricingService.getPlans());
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleOpenDrawer = (plan) => {
    setSelectedPlan(plan);
    setDrawerOpen(true);
  };

  const handleEditVersion = (plan) => {
    setPlanToEdit(plan);
    setVersionWizardOpen(true);
  };

  const handleOpenDeactivate = (plan) => {
    setSelectedPlan(plan);
    setDeactivateModalOpen(true);
  };

  const handleConfirmDeactivate = (planId) => {
    const updated = plans.map((p) => (p.id === planId ? { ...p, status: "INACTIVE" } : p));
    setPlans(updated);
    setDeactivateModalOpen(false);
    toast.success("Plan deactivated successfully!");
  };

  const filteredPlans = plans.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.scope.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box>
      {/* Action Bar */}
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
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <TextField
          size="small"
          placeholder="Search tariff plans..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" sx={{ color: "#64748b" }} />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: 280, "& .MuiOutlinedInput-root": { height: 40, borderRadius: 2 } }}
        />

        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={openWizard}
          sx={{ height: 40, borderRadius: 2, textTransform: "none", fontWeight: 600 }}
        >
          Create New Plan
        </Button>
      </Paper>

      {/* Plans Table */}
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
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>PLAN NAME</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>VERSION</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>STATUS</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>BASE RATE</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>SCOPE</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>SITES</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>SESSIONS</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>REVENUE</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>EFFECTIVE PERIOD</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPlans.map((row) => (
                <TableRow key={row.id} hover sx={{ "&:hover": { bgcolor: "rgba(37,99,235,0.04)" } }}>
                  <TableCell>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                      {row.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#64748b", fontSize: "0.75rem", maxWidth: 220, display: "block" }} noWrap>
                      {row.description}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip label={row.version} size="small" color="primary" variant="outlined" sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={row.status}
                      size="small"
                      color={
                        row.status === "ACTIVE"
                          ? "success"
                          : row.status === "SCHEDULED"
                          ? "info"
                          : row.status === "DRAFT"
                          ? "default"
                          : "error"
                      }
                      sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }}
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: "#2563eb", fontSize: "0.85rem" }}>
                    ₹{row.baseRate}/kWh
                  </TableCell>
                  <TableCell align="center">
                    <Chip label={row.scope} size="small" variant="outlined" sx={{ fontWeight: 600, height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                  <TableCell align="center" sx={{ fontSize: "0.85rem" }}>{row.siteCount}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, color: "#0f172a", fontSize: "0.85rem" }}>
                    {row.sessionCount ? row.sessionCount.toLocaleString("en-IN") : 0}
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: "#16a34a", fontSize: "0.85rem" }}>
                    ₹{row.revenue ? row.revenue.toLocaleString("en-IN") : 0}
                  </TableCell>
                  <TableCell align="center" sx={{ color: "#64748b", fontSize: "0.8rem" }}>
                    {row.effectiveFrom} → {row.effectiveTo}
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: "flex", justifyContent: "center", gap: 0.5 }}>
                      <Tooltip title="View Details">
                        <IconButton size="small" color="primary" onClick={() => handleOpenDrawer(row)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit / New Version">
                        <IconButton size="small" color="secondary" onClick={() => handleEditVersion(row)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {row.status === "ACTIVE" && (
                        <Tooltip title="Deactivate Plan">
                          <IconButton size="small" color="error" onClick={() => handleOpenDeactivate(row)}>
                            <BlockIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Plan Detail Drawer */}
      <PlanDetailDrawer
        plan={selectedPlan}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onEditVersion={handleEditVersion}
        onDeactivate={handleOpenDeactivate}
      />

      {/* Deactivate Confirmation Modal */}
      <PlanDeactivateModal
        open={deactivateModalOpen}
        plan={selectedPlan}
        onClose={() => setDeactivateModalOpen(false)}
        onConfirm={handleConfirmDeactivate}
      />

      {/* Edit Version Wizard */}
      <CreatePlanWizardModal
        open={versionWizardOpen}
        onClose={() => {
          setVersionWizardOpen(false);
          loadPlans();
        }}
        isVersionUpdate={true}
        existingPlan={planToEdit}
      />
    </Box>
  );
}
