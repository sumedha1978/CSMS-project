import React from "react";
import { Card, CardContent, Box, Typography, Button } from "@mui/material";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function HealthOverviewCard({ gauge, alertSummary, onViewRecommendations }) {
  return (
    <Card sx={{ borderRadius: 2, boxShadow: "0 4px 12px rgba(0,0,0,0.03)", border: "1px solid #e2e8f0" }}>
      <CardContent sx={{ p: 2, display: "flex", flexDirection: "column", height: "100%" }}>
        <Typography sx={{ fontWeight: 700, fontSize: "0.875rem", color: "#0f172a", mb: 0.2 }}>
          Health Score Overview
        </Typography>
        <Typography sx={{ fontSize: "0.68rem", color: "#64748b", mb: 1 }}>
          Current diagnostic health breakdown
        </Typography>

        {/* 50/50 Flex Container */}
        <Box sx={{ flex: 1, display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: "center", gap: 3, width: "100%" }}>

          {/* Chart Section (50%) */}
          <Box sx={{ position: "relative", flex: 1, width: "100%", height: 130, mt: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gauge.pieData || [{ value: gauge.score, color: gauge.color }, { value: 100 - gauge.score, color: '#f1f5f9' }]}
                  cx="50%"
                  cy="100%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={90}
                  outerRadius={125}
                  paddingAngle={0}
                  dataKey="value"
                >
                  {(gauge.pieData || [{ value: gauge.score, color: gauge.color }, { value: 100 - gauge.score, color: '#f1f5f9' }]).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || (index === 0 ? gauge.color : '#f1f5f9')} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Score Text inside the Donut */}
            <Box
              sx={{
                position: "absolute",
                bottom: 5,
                left: "50%",
                transform: "translateX(-50%)",
                textAlign: "center",
                pointerEvents: "none",
              }}
            >
              <Typography sx={{ fontSize: "1.75rem", fontWeight: 800, color: "#0f172a", lineHeight: 1 }}>
                {gauge.score}
              </Typography>
              <Typography sx={{ fontSize: "0.6rem", color: "#64748b", fontWeight: 700 }}>
                /100
              </Typography>
              <Typography sx={{ fontSize: "0.8rem", color: gauge.color, fontWeight: 800, mt: 0.2, textTransform: "uppercase" }}>
                {gauge.label}
              </Typography>
            </Box>
          </Box>

          {/* Text/Status Section (50%) */}
          <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 1 }}>
            <Typography sx={{ fontSize: "0.75rem", color: "#64748b", lineHeight: 1.4 }}>
              {gauge.label === 'Healthy'
                ? 'Site health is healthy. Performance is optimal.'
                : gauge.label === 'Warning'
                  ? 'Site health has warnings. Check active issues to improve performance.'
                  : 'Site health is critical. Immediate attention & resolution can improve performance.'}
            </Typography>
            <Box sx={{ mt: 0.5, display: "flex", flexDirection: "column", gap: 0.5 }}>
              <Box display="flex" alignItems="center" gap={1}>
                <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#ef4444" }} />
                <Typography sx={{ fontSize: "0.7rem", color: "#475569", fontWeight: 600 }}>
                  {alertSummary.critical} Critical Alert{alertSummary.critical !== 1 ? 's' : ''}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#f59e0b" }} />
                <Typography sx={{ fontSize: "0.7rem", color: "#475569", fontWeight: 600 }}>
                  {alertSummary.warning} Warning Issue{alertSummary.warning !== 1 ? 's' : ''}
                </Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#3b82f6" }} />
                <Typography sx={{ fontSize: "0.7rem", color: "#475569", fontWeight: 600 }}>
                  {alertSummary.total} Total Active Alert{alertSummary.total !== 1 ? 's' : ''}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Action Button */}
        <Box display="flex" justifyContent="flex-end" sx={{ mt: 2 }}>
          <Button
            variant="outlined"
            size="small"
            onClick={onViewRecommendations}
            sx={{
              borderRadius: 1.5,
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.7rem",
              borderColor: "#2563eb",
              color: "#2563eb",
              "&:hover": {
                borderColor: "#1d4ed8",
                backgroundColor: "rgba(37, 99, 235, 0.05)",
              },
            }}
          >
            View Recommendations
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}