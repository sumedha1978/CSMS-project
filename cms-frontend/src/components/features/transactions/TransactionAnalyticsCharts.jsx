import React, { useMemo } from "react";
import { Box } from "@mui/material";
import TransactionEnergyConsumptionCard from "./TransactionEnergyConsumptionCard";
import TransactionStatusDistributionCard from "./TransactionStatusDistributionCard";

/**
 * Transaction Analytics Charts (Modular Container)
 */
export default function TransactionAnalyticsCharts({
  allTransactions,
  transactions = [],
  timeRange = "today",
  startDate,
  endDate,
  kpiData = null,
}) {
  const rangeInfo = useMemo(() => {
    if (startDate && endDate) {
      const s = new Date(startDate);
      const e = new Date(endDate);
      const diff = Math.ceil(Math.abs(e - s) / (1000 * 60 * 60 * 24));
      const days = diff <= 0 ? 1 : diff;
      return {
        label: startDate === endDate ? startDate : `${startDate} - ${endDate}`,
        days,
        startDate,
        endDate,
      };
    }
    return (
      {
        today: { label: "Today", days: 1, hours: 24, interval: 1 },
        "7d": { label: "7 Days", days: 7 },
        "15d": { label: "15 Days", days: 15 },
        "30d": { label: "30 Days", days: 30 },
      }[timeRange] || { label: "Today", days: 1, hours: 24, interval: 1 }
    );
  }, [timeRange, startDate, endDate]);

  const targetTransactions = useMemo(() => {
    return allTransactions && allTransactions.length > 0
      ? allTransactions
      : transactions;
  }, [allTransactions, transactions]);

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "2fr 1fr" },
        gap: 2,
      }}
    >
      <TransactionEnergyConsumptionCard
        targetTransactions={targetTransactions}
        rangeInfo={rangeInfo}
        timeRange={timeRange}
        startDate={startDate}
        endDate={endDate}
      />
      <TransactionStatusDistributionCard
        targetTransactions={targetTransactions}
        rangeInfo={rangeInfo}
        kpiData={kpiData}
        startDate={startDate}
        endDate={endDate}
      />
    </Box>
  );
}

export {
  TransactionEnergyConsumptionCard,
  TransactionStatusDistributionCard,
};
