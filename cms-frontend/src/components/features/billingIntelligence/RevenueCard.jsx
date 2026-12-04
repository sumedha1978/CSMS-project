import React from "react";
import { Box, Typography } from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";

export default function RevenueCard({
  title,
  value,
  growth,
  compareText,
  icon,
  iconBg,
  iconColor,
  sparkline,
  positive = true,
}) {
  const isPositive = growth >= 0;
  return (
    <Box
      sx={{
        bgcolor: "#fff",
        border: "1px solid #E5E7EB",
        borderRadius: 2,
        p: 1.25,
        height: 120,
        boxShadow: "0 1px 3px rgba(15,23,42,.05)",
        transition: ".2s",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 8px 18px rgba(15,23,42,.08)",
        },
      }}
    >
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="flex-start"
      >
        {/* Left Side */}
        <Typography
          sx={{
            color: "#64748b",
            fontSize: 12,
            fontWeight: 600,
            lineHeight: 1.3,
          }}
        >
          {title}
        </Typography>

        {/* Right Side */}
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: "10px",
            bgcolor: iconBg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {React.cloneElement(icon, {
            sx: { color: iconColor, fontSize: 25 },
          })}
        </Box>
      </Box>

      {/* Value */}
      <Typography
        sx={{
          // mt: 0.5,
          fontWeight: 700,
          fontSize: "1.4rem",
          color: "#0f172a",
          lineHeight: 1.2,
        }}
      >
        {value}
      </Typography>

      {/* Growth */}
      <Box display="flex" alignItems="center" gap={0.5}>
        {isPositive ? (
          <TrendingUpIcon
            sx={{
              color: "#16A34A",
              fontSize: 18,
            }}
          />
        ) : (
          <TrendingDownIcon
            sx={{
              color: "#EF4444",
              fontSize: 18,
            }}
          />
        )}

        <Typography
          sx={{
            color: isPositive ? "#16A34A" : "#EF4444",
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          {Math.abs(growth)}%
        </Typography>
      </Box>
    </Box>
  );
}
