import { Box, Divider, Typography } from "@mui/material";

import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";

export default function PerformanceSummaryCard({ effectiveSummary }) {

  return (
    <Box
      sx={{
        bgcolor: "#fff",
        border: "1px solid #E5E7EB",
        borderRadius: 3,
        p: 2,
      }}
    >
      <Typography fontWeight={700} fontSize={18} mb={3}>
        Performance Summary
      </Typography>

      <Box display="flex" justifyContent="space-between">
        {/* Top Performer */}
        <Box flex={1}>
          <Typography color="#16A34A" fontWeight={700}>
            Top Performer
          </Typography>

          <Typography mt={1}>
            {effectiveSummary?.topPerformer?.siteName ?? "-"}
          </Typography>

          <Box display="flex" alignItems="center" gap={1} mt={1}>
            <TrendingUpIcon
              sx={{
                color: "#16A34A",
                fontSize: 18,
              }}
            />

            <Typography color="#16A34A" fontWeight={700}>
              ₹
              {(effectiveSummary?.topPerformer?.revenue ?? 0).toLocaleString("en-IN", {
                maximumFractionDigits: 2,
              })}
            </Typography>
          </Box>

          <Typography
            sx={{
              mt: 0.5,
              color: "#16A34A",
              fontSize: 12,
            }}
          >
            {effectiveSummary?.topPerformer?.growthPercentage ?? 0}%
          </Typography>
        </Box>

        <Divider orientation="vertical" flexItem />

        {/* Lowest Performer */}
        <Box flex={1} pl={2}>
          <Typography color="#EF4444" fontWeight={700}>
            Lowest Performer
          </Typography>

          <Typography mt={1}>
            {effectiveSummary?.lowestPerformer?.siteName ?? "-"}
          </Typography>

          <Box display="flex" alignItems="center" gap={1} mt={1}>
            <TrendingDownIcon
              sx={{
                color: "#EF4444",
                fontSize: 18,
              }}
            />

            <Typography color="#EF4444" fontWeight={700}>
              ₹
              {(effectiveSummary?.lowestPerformer?.revenue ?? 0).toLocaleString(
                "en-IN",
                {
                  maximumFractionDigits: 2,
                },
              )}
            </Typography>
          </Box>

          <Typography
            sx={{
              mt: 0.5,
              color: "#EF4444",
              fontSize: 12,
            }}
          >
            {effectiveSummary?.lowestPerformer?.growthPercentage ?? 0}%
          </Typography>
        </Box>
      </Box>
      <Typography align="center" mt={3} color="text.secondary" fontSize={13}>
        vs last month
      </Typography>
    </Box>
  );
}
