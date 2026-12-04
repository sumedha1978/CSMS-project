import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Button,
  Box,
} from "@mui/material";
import {
  Lightbulb as LightbulbIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";

export default function RecommendationsDialog({
  open,
  onClose,
  siteInfo,
  activeSiteId,
  gauge,
  recommendations,
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 1 }}
      >
        <LightbulbIcon sx={{ color: "#f59e0b" }} />
        Recommendations for {siteInfo.name || `Site ${activeSiteId}`}
      </DialogTitle>
      <DialogContent dividers sx={{ pb: 2 }}>
        {gauge.score >= 80 && (
          <Typography
            sx={{
              fontSize: "0.85rem",
              color: "#166534",
              bgcolor: "#f0fdf4",
              p: 1.5,
              borderRadius: 1.5,
              mb: 2,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <CheckCircleIcon sx={{ fontSize: 18 }} />
            Site health is excellent! Keep up the good performance.
          </Typography>
        )}
        {recommendations && recommendations.length > 0 ? (
          <List sx={{ py: 0 }}>
            {recommendations.map((rec, index) => (
              <ListItem key={index} sx={{ px: 0, py: 0.75 }}>
                <ListItemIcon sx={{ minWidth: 24 }}>
                  <Box
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      bgcolor: gauge.color,
                    }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={rec}
                  primaryTypographyProps={{
                    sx: {
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      color: "#334155",
                    },
                  }}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography sx={{ fontSize: "0.85rem", color: "#64748b", py: 2 }}>
            No recommendations available. All systems are performing within
            normal parameters.
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button
          onClick={onClose}
          variant="contained"
          size="small"
          sx={{ textTransform: "none", borderRadius: 1.5 }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
