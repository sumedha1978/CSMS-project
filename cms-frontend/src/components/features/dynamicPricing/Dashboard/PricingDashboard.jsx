import { Box, Grid } from "@mui/material";
import KPIHeaderCards from "./KPIHeaderCards";
import PerformanceTable from "./PerformanceTable";
import PricingHealthCard from "./PricingHealthCard";
import SourceBreakdownChart from "./SourceBreakdownChart";

export default function PricingDashboard() {
  return (
    <Box>
      <KPIHeaderCards />

      <PerformanceTable />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <PricingHealthCard />
        </Grid>
        <Grid item xs={12} md={6}>
          <SourceBreakdownChart />
        </Grid>
      </Grid>
    </Box>
  );
}
