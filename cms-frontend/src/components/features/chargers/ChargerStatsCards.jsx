import { Box } from "@mui/material";
import ChargerIcon from '@mui/icons-material/EvStation';
import PowerIcon from '@mui/icons-material/Power';
import PowerOffIcon from '@mui/icons-material/PowerOff';
import SessionIcon from '@mui/icons-material/BoltOutlined';
import FaultedIcon from '@mui/icons-material/Warning';
import { StatsCard } from "../../common";

export default function ChargerStatsCards({
  stats,
  onCardClick,
  activeFilter,
}) {
  const { total, online, offline, active, faulted } = stats;

  const getCardStyle = (key) => ({
    cursor: "pointer",
    transition: "all 0.2s ease",
    transform: activeFilter === key ? "scale(1.02)" : "none",
    boxShadow: activeFilter === key ? "0 4px 12px rgba(0,0,0,0.1)" : "none",
    "&:hover": {
      transform: "translateY(-4px)",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      outline: "none",
    },
  });

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, 1fr)",
          sm: "repeat(3, 1fr)",
          lg: "repeat(5, 1fr)",
        },
        gap: { xs: 1.5, md: 2 },
      }}
    >
      <Box onClick={() => onCardClick?.("all")} sx={getCardStyle("all")}>
        <StatsCard
          title="Total Chargers"
          value={total}
          icon={<ChargerIcon />}
          color="#ca8a04"
          iconGradient="linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)"
          delay={0}
          height={100}
        />
      </Box>
      <Box onClick={() => onCardClick?.("online")} sx={getCardStyle("online")}>
        <StatsCard
          title="Online"
          value={online}
          icon={<PowerIcon />}
          color="#2563eb"
          iconGradient="linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)"
          delay={1}
          height={100}
        />
      </Box>
      <Box
        onClick={() => onCardClick?.("offline")}
        sx={getCardStyle("offline")}
      >
        <StatsCard
          title="Offline"
          value={offline}
          icon={<PowerOffIcon />}
          color="#dc2626"
          iconGradient="linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)"
          delay={2}
          height={100}
        />
      </Box>
      <Box onClick={() => onCardClick?.("active")} sx={getCardStyle("active")}>
        <StatsCard
          title="Active Sessions"
          value={active}
          icon={<SessionIcon />}
          color="#16a34a"
          iconGradient="linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)"
          delay={3}
          height={100}
        />
      </Box>
      <Box
        onClick={() => onCardClick?.("faulted")}
        sx={getCardStyle("faulted")}
      >
        <StatsCard
          title="Faulted"
          value={faulted}
          icon={<FaultedIcon />}
          color="#b91c1c"
          iconGradient="linear-gradient(135deg, #fecaca 0%, #fca5a5 100%)"
          delay={4}
          height={100}
        />
      </Box>
    </Box>
  );
}
