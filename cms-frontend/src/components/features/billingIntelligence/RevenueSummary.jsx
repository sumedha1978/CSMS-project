import {
  Box,
  Typography,
} from "@mui/material";

import BusinessIcon from "@mui/icons-material/Business";
import EvStationIcon from "@mui/icons-material/EvStation";
import PowerIcon from "@mui/icons-material/Power";
import GroupsIcon from "@mui/icons-material/Groups";

export default function RevenueSummaryCard({ effectiveSummary }) {

  return (
    <Box
      sx={{
        bgcolor: "#fff",
        border: "1px solid #E5E7EB",
        borderRadius: 3,
        p: 2,
      }}
    >
      <Typography
        fontWeight={700}
        fontSize={18}
        mb={2}
      >
        Revenue Summary
      </Typography>

      <Box
        display="grid"
        gridTemplateColumns="1fr 1fr"
        gap={2}
      >
        <StatCard
          title="Total Sites"
          value={effectiveSummary?.totalSites ?? 0}
          icon={<BusinessIcon />}
          color="#3B82F6"
        />

        <StatCard
          title="Total Chargers"
          value={effectiveSummary?.totalChargers ?? 0}
          icon={<EvStationIcon />}
          color="#22C55E"
        />

        <StatCard
          title="Total Connectors"
           value={effectiveSummary?.totalConnectors ?? 0}
          icon={<PowerIcon />}
          color="#F59E0B"
        />

        <StatCard
          title="Total Sessions"
           value={(effectiveSummary?.summaryTotalSessions ?? effectiveSummary?.totalSessions ?? 0).toLocaleString("en-IN")}
          icon={<GroupsIcon />}
          color="#A855F7"
        />
      </Box>
    </Box>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}) {
  return (
    <Box
      sx={{
        border: "1px solid #E5E7EB",
        borderRadius: 2,
        p: 1.5,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <Box>
        <Typography
          fontSize={12}
          color="text.secondary"
        >
          {title}
        </Typography>

        <Typography
          fontWeight={700}
          fontSize={24}
        >
          {value}
        </Typography>
      </Box>

      <Box
        sx={{
          width: 40,
          height: 40,
          bgcolor: `${color}15`,
          color,
          borderRadius: 2,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {icon}
      </Box>
    </Box>
  );
}