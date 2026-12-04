import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  Grid,
  Paper,
  Chip,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function JsonDiffDrawer({ log, open, onClose }) {
  const theme = useTheme();

  if (!log) return null;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: { width: { xs: "100%", sm: 600 }, p: 3 },
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
        <Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Audit Record {log.id}
            </Typography>
            <Chip label={log.action} color="primary" size="small" sx={{ fontWeight: 700 }} />
          </Box>
          <Typography variant="caption" color="text.secondary">
            {log.timestamp} • Changed by {log.changedBy} ({log.ipAddress})
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2.5 }} />

      {/* Audit Summary & Reason */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
          SUMMARY
        </Typography>
        <Typography variant="body2" sx={{ mb: 2, fontWeight: 600 }}>
          {log.summary}
        </Typography>

        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
          CHANGE REASON
        </Typography>
        <Paper elevation={0} sx={{ p: 1.5, bgcolor: "#f8fafc", borderRadius: 2 }}>
          <Typography variant="body2" color="text.secondary">
            "{log.reason || "No reason provided"}"
          </Typography>
        </Paper>
      </Box>

      {/* Side-by-side JSON Diff Viewer */}
      <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
        SIDE-BY-SIDE CONFIGURATION DIFF
      </Typography>

      <Grid container spacing={2}>
        {/* BEFORE */}
        <Grid item xs={6}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              bgcolor: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: 2,
            }}
          >
            <Typography variant="caption" sx={{ fontWeight: 800, color: "error.dark", display: "block", mb: 1 }}>
              BEFORE CHANGE
            </Typography>
            <Box
              component="pre"
              sx={{
                fontFamily: "monospace",
                fontSize: "0.75rem",
                m: 0,
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
                color: "#991b1b",
              }}
            >
              {log.beforeJson ? JSON.stringify(log.beforeJson, null, 2) : "null (Initial Creation)"}
            </Box>
          </Paper>
        </Grid>

        {/* AFTER */}
        <Grid item xs={6}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              bgcolor: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: 2,
            }}
          >
            <Typography variant="caption" sx={{ fontWeight: 800, color: "success.dark", display: "block", mb: 1 }}>
              AFTER CHANGE
            </Typography>
            <Box
              component="pre"
              sx={{
                fontFamily: "monospace",
                fontSize: "0.75rem",
                m: 0,
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
                color: "#166534",
              }}
            >
              {log.afterJson ? JSON.stringify(log.afterJson, null, 2) : "null"}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Drawer>
  );
}
