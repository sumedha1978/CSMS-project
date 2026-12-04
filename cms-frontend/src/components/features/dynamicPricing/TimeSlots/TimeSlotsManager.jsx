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
import dynamicPricingService from "../../../../services/dynamicPricingService";
import toast from "react-hot-toast";

export default function TimeSlotsManager() {
  const [timeSlots, setTimeSlots] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [formData, setFormData] = useState({
    planName: "Peak Saver",
    version: "v2",
    dayType: "Weekday",
    startTime: "12:00",
    endTime: "18:00",
    rateType: "Override Rate",
    rateValue: 15,
    priority: 1,
  });

  const loadSlots = () => {
    setTimeSlots(dynamicPricingService.getTimeSlots());
  };

  useEffect(() => {
    loadSlots();
  }, []);

  const handleAddSlot = () => {
    dynamicPricingService.addTimeSlot(formData);
    toast.success("Time Slot schedule added!");
    loadSlots();
    setDrawerOpen(false);
  };

  return (
    <Box>
      {/* 24-Hour Visual Schedule Timeline Bar */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 2,
          border: "1px solid #E5E7EB",
          boxShadow: "0 1px 3px rgba(15,23,42,0.05)",
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: "#64748b", fontSize: "0.75rem", letterSpacing: "0.05em" }}>
          WEEKDAY RATE TIMELINE — PEAK SAVER V2 (24-HOUR BLOCK)
        </Typography>

        <Box sx={{ display: "flex", height: 34, borderRadius: 1.5, overflow: "hidden", mb: 2, border: "1px solid #E5E7EB" }}>
          <Box sx={{ width: "33.3%", bgcolor: "#dbeafe", color: "#1e40af", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.8rem" }}>
            08:00 – 12:00 (₹12/kWh)
          </Box>
          <Box sx={{ width: "25%", bgcolor: "#bfdbfe", color: "#1d4ed8", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.8rem" }}>
            12:00 – 18:00 (₹15/kWh Peak)
          </Box>
          <Box sx={{ width: "16.7%", bgcolor: "#fef9c3", color: "#854d0e", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.8rem" }}>
            18:00 – 22:00 (₹13/kWh)
          </Box>
          <Box sx={{ width: "25%", bgcolor: "#f1f5f9", color: "#475569", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: "0.8rem" }}>
            22:00 – 08:00 (Base Rate ₹10)
          </Box>
        </Box>

        <Alert severity="success" sx={{ borderRadius: 1.5, py: 0.25, "& .MuiAlert-message": { fontSize: "0.85rem" } }}>
          0 overlapping slot schedule conflicts detected across active plans.
        </Alert>
      </Paper>

      {/* Header & Button */}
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
          Time Slot Rate Matrix
        </Typography>

        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setDrawerOpen(true)}
          sx={{ height: 40, borderRadius: 2, textTransform: "none", fontWeight: 600 }}
        >
          Add Time Slot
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
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>SLOT ID</TableCell>
                <TableCell sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>ASSOCIATED PLAN</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>VER.</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>DAY TYPE</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>START TIME</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>END TIME</TableCell>
                <TableCell align="right" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>RATE / VALUE</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>PRIORITY</TableCell>
                <TableCell align="center" sx={{ bgcolor: "#f8fafc", color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em" }}>STATUS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {timeSlots.map((row) => (
                <TableRow key={row.id} hover sx={{ "&:hover": { bgcolor: "rgba(37,99,235,0.04)" } }}>
                  <TableCell sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>{row.id}</TableCell>
                  <TableCell sx={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>{row.planName}</TableCell>
                  <TableCell align="center">
                    <Chip label={row.version} size="small" variant="outlined" sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                  <TableCell align="center">
                    <Chip label={row.dayType} size="small" sx={{ fontWeight: 600, height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: "#2563eb", fontSize: "0.85rem" }}>
                    {row.startTime}
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: "#2563eb", fontSize: "0.85rem" }}>
                    {row.endTime}
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: "#16a34a", fontSize: "0.85rem" }}>
                    ₹{row.rateValue}/kWh
                  </TableCell>
                  <TableCell align="center" sx={{ fontSize: "0.85rem" }}>P{row.priority}</TableCell>
                  <TableCell align="center">
                    <Chip label={row.status} size="small" color="success" sx={{ fontWeight: 700, height: 22, fontSize: "0.75rem" }} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Add Slot Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: "100%", sm: 420 }, p: 3 } }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, color: "#0f172a" }}>
          Add Time Slot Override
        </Typography>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            fullWidth
            size="small"
            label="Plan Name"
            value={formData.planName}
            onChange={(e) => setFormData({ ...formData, planName: e.target.value })}
          />
          <FormControl fullWidth size="small">
            <InputLabel>Day Type</InputLabel>
            <Select
              value={formData.dayType}
              label="Day Type"
              onChange={(e) => setFormData({ ...formData, dayType: e.target.value })}
            >
              <MenuItem value="Weekday">Weekday (Mon–Fri)</MenuItem>
              <MenuItem value="Weekend">Weekend (Sat–Sun)</MenuItem>
              <MenuItem value="All Days">All Days</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            size="small"
            type="time"
            label="Start Time"
            value={formData.startTime}
            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            fullWidth
            size="small"
            type="time"
            label="End Time"
            value={formData.endTime}
            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            fullWidth
            size="small"
            type="number"
            label="Override Rate (₹/kWh)"
            value={formData.rateValue}
            onChange={(e) => setFormData({ ...formData, rateValue: parseFloat(e.target.value) })}
          />
        </Box>
        <Box sx={{ mt: "auto", pt: 3, display: "flex", gap: 1.5 }}>
          <Button fullWidth onClick={() => setDrawerOpen(false)} sx={{ fontWeight: 600, height: 40 }}>
            Cancel
          </Button>
          <Button fullWidth variant="contained" color="primary" onClick={handleAddSlot} sx={{ fontWeight: 700, height: 40 }}>
            Add Slot
          </Button>
        </Box>
      </Drawer>
    </Box>
  );
}
