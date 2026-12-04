import { Box } from "@mui/material";
import EnergyConsumptionAreaChart from "./EnergyConsumptionAreaChart";
import ChargerUtilization from "./ChargerUtilization";
import SiteHealthGauge from "./SiteHealthGauge";

const rangeToDays = (range) => {
  const map = { today: 0, "7d": 7, "15d": 15, "30d": 30 };
  return map[range] ?? 0;
};

/**
 * Analytics row: Energy chart + Charger utilization pie + Site health gauge.
 */
export default function SiteDetailAnalytics({
  utilization,
  chargersCount,
  siteId,
  healthScore,
  siteName,
  onSliceClick,
  startDate,
  endDate,
}) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          md: "repeat(2, 1fr)",
          lg: "2fr 1fr 1fr",
        },
        gap: 3,
        "& > *": { height: 320 },
      }}
    >
      <Box sx={{ gridColumn: { xs: "span 1", md: "span 2", lg: "span 1" } }}>
        <EnergyConsumptionAreaChart
          siteId={siteId}
          startDate={startDate}
          endDate={endDate}
          range={0}
        />
      </Box>
      <ChargerUtilization
        utilization={utilization}
        total={chargersCount}
        siteId={siteId}
        startDate={startDate}
        endDate={endDate}
        onSliceClick={onSliceClick}
      />
      <SiteHealthGauge
        value={healthScore}
        siteName={siteName}
        startDate={startDate}
        endDate={endDate}
      />
    </Box>
  );
}
