import { Box, Typography } from "@mui/material";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import SpeedIcon from "@mui/icons-material/Speed";

export default function KPIHeaderCards() {
  const cards = [
    {
      title: "ACTIVE PLANS",
      value: "24",
      growth: 12.0,
      compareText: "vs last month",
      icon: <AssignmentTurnedInIcon />,
      iconBg: "#dbeafe",
      iconColor: "#2563eb",
    },
    {
      title: "TOTAL REVENUE YIELD",
      value: "₹18.72L",
      growth: 18.5,
      compareText: "vs last month",
      icon: <CurrencyRupeeIcon />,
      iconBg: "#dcfce7",
      iconColor: "#16a34a",
    },
    {
      title: "PRICING HEALTH SCORE",
      value: "98.2%",
      growth: 3.4,
      compareText: "148 / 148 Sites Active",
      icon: <HealthAndSafetyIcon />,
      iconBg: "#fef9c3",
      iconColor: "#ca8a04",
    },
    {
      title: "AVG RATE MULTIPLIER",
      value: "1.35x",
      growth: 8.2,
      compareText: "+0.12x Peak Yield",
      icon: <SpeedIcon />,
      iconBg: "#f3e8ff",
      iconColor: "#9333ea",
    },
  ];

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, 1fr)",
          lg: "repeat(4, 1fr)",
        },
        gap: { xs: 1.5, md: 2 },
        mb: 3,
      }}
    >
      {cards.map((card, idx) => (
        <Box
          key={idx}
          sx={{
            bgcolor: "#fff",
            border: "1px solid #E5E7EB",
            borderRadius: 2,
            p: 1.5,
            height: 120,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: "0 1px 3px rgba(15,23,42,.05)",
            transition: ".2s ease",
            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow: "0 8px 18px rgba(15,23,42,.08)",
            },
          }}
        >
          {/* Header */}
          <Box display="flex" justifyContent="space-between" alignItems="flex-start">
            <Typography
              sx={{
                color: "#64748b",
                fontSize: 12,
                fontWeight: 600,
                lineHeight: 1.3,
                letterSpacing: "0.02em",
              }}
            >
              {card.title}
            </Typography>

            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: "10px",
                bgcolor: card.iconBg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {card.icon &&
                Object.assign({}, card.icon, {
                  props: {
                    ...card.icon.props,
                    sx: { color: card.iconColor, fontSize: 22 },
                  },
                })}
            </Box>
          </Box>

          {/* Value */}
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: "1.4rem",
              color: "#0f172a",
              lineHeight: 1.2,
            }}
          >
            {card.value}
          </Typography>

          {/* Growth */}
          <Box display="flex" alignItems="center" gap={0.5}>
            <TrendingUpIcon sx={{ color: "#16A34A", fontSize: 18 }} />
            <Typography sx={{ color: "#16A34A", fontWeight: 700, fontSize: 13 }}>
              +{card.growth}%
            </Typography>
            <Typography sx={{ color: "#64748b", fontSize: 12, ml: 0.5 }}>
              {card.compareText}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
