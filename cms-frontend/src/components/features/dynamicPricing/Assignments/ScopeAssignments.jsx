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
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import dynamicPricingService from "../../../../services/dynamicPricingService";
import AssignmentDrawer from "./AssignmentDrawer";

export default function ScopeAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const loadAssignments = () => {
    setAssignments(dynamicPricingService.getAssignments());
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  return (
    <Box>
      {/* Precedence Banner */}
      <Alert severity="info" sx={{ mb: 3, borderRadius: 2, "& .MuiAlert-message": { fontWeight: 600, fontSize: "0.875rem" } }}>
        Assignment Precedence Hierarchy: <strong>GLOBAL → LOCATION → SITE</strong>. More specific scope assignments automatically override higher-level defaults.
      </Alert>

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
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "1.1rem", color: "#0f172a" }}>
          Scope & Precedence Hierarchy Assignments
        </Typography>

        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setDrawerOpen(true)}
          sx={{ height: 40, borderRadius: 2, textTransform: "none", fontWeight: 600 }}
        >
          Create Assignment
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
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>ID</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>SCOPE</TableCell>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>TARGET CLUSTER / SITE</TableCell>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>CITY</TableCell>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>ASSIGNED PLAN</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>VERSION</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>PRIORITY</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>EFFECTIVE PERIOD</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>STATUS</TableCell>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>CREATED BY</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assignments.map((row) => (
                <TableRow key={row.id} hover sx={{ "&:hover": { bgcolor: "rgba(37,99,235,0.04)" } }}>
                  <TableCell sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>{row.id}</TableCell>
                  <TableCell align="center">
                    <Chip
                      label={row.scope}
                      size="small"
                      color={row.scope === "SITE" ? "secondary" : row.scope === "LOCATION" ? "primary" : "default"}
                      sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>{row.target}</TableCell>
                  <TableCell sx={{ color: "#64748b", fontSize: "0.85rem" }}>{row.city}</TableCell>
                  <TableCell sx={{ fontWeight: 600, color: "#2563eb", fontSize: "0.85rem" }}>{row.planName}</TableCell>
                  <TableCell align="center">
                    <Chip label={row.planVersion} size="small" variant="outlined" sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                  <TableCell align="center">
                    <Chip label={`P${row.priority}`} size="small" sx={{ fontWeight: 800, bgcolor: "#f1f5f9", height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                  <TableCell align="center" sx={{ color: "#64748b", fontSize: "0.8rem" }}>
                    {row.effectiveFrom} → {row.effectiveTo}
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={row.status}
                      size="small"
                      color={row.status === "ACTIVE" ? "success" : "default"}
                      sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }}
                    />
                  </TableCell>
                  <TableCell sx={{ color: "#64748b", fontSize: "0.85rem" }}>{row.createdBy}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Assignment Drawer */}
      <AssignmentDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onRefresh={loadAssignments}
      />
    </Box>
  );
}
