import { Box } from "@mui/material";

import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import BoltIcon from "@mui/icons-material/Bolt";
import PeopleIcon from "@mui/icons-material/People";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

import RevenueCard from "./RevenueCard";

export default function BillingStatsCards({ effectiveSummary }) {

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2,1fr)",
          lg: "repeat(4,1fr)",
        },
        gap: { xs: 1.5, md: 2 },
        mb: 3,
      }}
    >
      <RevenueCard
        title="TOTAL REVENUE"
        value={`₹${(effectiveSummary?.totalRevenue ?? 0).toLocaleString("en-IN")}`}
        growth={effectiveSummary?.revenueGrowth ?? 0}
        compareText="vs 24 Jun - 30 Jun 2026"
        icon={<CurrencyRupeeIcon />}
        iconBg="#dcfce7"
        iconColor="#16a34a"
      />

      <RevenueCard
        title="TOTAL ENERGY"
        value={`${effectiveSummary?.totalEnergyMwh ?? (effectiveSummary?.totalEnergyKwh != null ? (effectiveSummary.totalEnergyKwh / 1000).toFixed(2) : 0)} MWh`}
        growth={effectiveSummary?.energyGrowth ?? 0}
        compareText="vs 24 Jun - 30 Jun 2026"
        icon={<BoltIcon />}
        iconBg="#dbeafe"
        iconColor="#2563eb"
      />

      <RevenueCard
        title="TOTAL SESSIONS"
        value={(effectiveSummary?.totalSessions ?? 0).toLocaleString("en-IN")}
        growth={effectiveSummary?.sessionsGrowth ?? 0}
        compareText="vs 24 Jun - 30 Jun 2026"
        icon={<PeopleIcon />}
        iconBg="#f3e8ff"
        iconColor="#9333ea"
      />

      <RevenueCard
        title="AVG REVENUE / SESSIONS"
        value={`₹${effectiveSummary?.avgRevenuePerSession?.toFixed(2) ?? "0.00"}`}
        growth={effectiveSummary?.avgRevenueGrowth ?? 0}
        compareText="vs 24 Jun - 30 Jun 2026"
        icon={<ReceiptLongIcon />}
        iconBg="#ffedd5"
        iconColor="#ea580c"
      />
    </Box>
  );
}
