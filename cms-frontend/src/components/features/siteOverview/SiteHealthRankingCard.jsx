import {
  Box,
  Button,
  LinearProgress,
  Skeleton,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

/**
 * Get color based on health status
 */
const getHealthColor = (status, score) => {
  if (status === "HEALTHY" || score >= 80) return "#1ec719";
  if (status === "WARNING" || score >= 50) return "#f3e956";
  if (status === "DEGRADED" || score >= 30) return "#d48206";
  return "#e6371f"; // CRITICAL
};

/**
 * SiteHealthRankingCard
 * Renders health scores from GET /api/v1/sites/telemetry/health-ranking
 *
 * @param {Array} props.healthRanking - [{ siteId, siteName, healthScore, status }]
 * @param {boolean} props.showAction - Whether to show the "View All Analytics" button
 */
const SiteHealthRankingCard = ({
  healthRanking = [],
  showAction = false,
  loading = false,
}) => {
  const navigate = useNavigate();
  // Sort by health score descending
  const sorted = [...healthRanking].sort(
    (a, b) => (b.healthScore ?? 0) - (a.healthScore ?? 0),
  );

  return (
    <Box
      sx={{
        p: { xs: 1, sm: 1.2, md: 1.5 },
        borderRadius: 3,
        width: "100%",
        backgroundColor: "#fff",
        border: "1px solid #e2e8f0",

        display: "flex",
        flexDirection: "column",

        overflow: "hidden",

        height: { xs: 320, sm: 400, md: 500, lg: 300 },
      }}
    >
      <Typography variant="body1" sx={{ fontWeight: 800, color: "#0f172a", mb: 2 }}>
        Site Health Ranking
      </Typography>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          pr: 0.5,

          "&::-webkit-scrollbar": {
            width: "4px",
          },

          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "#cbd5e1",
            borderRadius: "10px",
          },

          "&::-webkit-scrollbar-track": {
            backgroundColor: "transparent",
          },
        }}
      >
        {loading ? (
          <Box
            sx={{ display: "flex", flexDirection: "column", gap: 1.5, py: 1 }}
          >
            {[1, 2, 3].map((i) => (
              <Box
                key={i}
                sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
              >
                <Skeleton variant="circular" width={32} height={32} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="60%" height={16} />
                  <Skeleton
                    variant="rectangular"
                    width="100%"
                    height={6}
                    sx={{ mt: 1, borderRadius: 3 }}
                  />
                </Box>
                <Skeleton variant="text" width={30} height={16} />
              </Box>
            ))}
          </Box>
        ) : sorted.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ py: 2, textAlign: "center" }}
          >
            No health data available
          </Typography>
        ) : (
          sorted.map((site, index) => {
            const score = site.healthScore ?? 0;
            const color = getHealthColor(site.status, score);

            return (
              <Box
                key={site.siteId}
                onClick={() => navigate(`/sites/${site.siteId}`)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 1.2,
                  cursor: "pointer",
                  p: 0.5,
                  borderRadius: 2.5,
                  transition: "all 0.2s ease-in-out",
                  "&:hover": {
                    backgroundColor: "#f8fafc",
                    transform: "translateX(2px)",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    mt: 0.5,
                    flex: 1,
                  }}
                >
                  <Box
                    sx={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      backgroundColor: `${color}20`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 600,
                      color: color,
                      fontSize: "0.7rem",
                    }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: "0.8rem",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {site.siteName}
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min(score, 100)}
                      sx={{
                        height: 5,
                        borderRadius: 3,
                        mt: 0.5,
                        backgroundColor: "#f1f5f9",
                        "& .MuiLinearProgress-bar": {
                          backgroundColor: color,
                        },
                      }}
                    />
                  </Box>
                </Box>
                <Typography sx={{ fontWeight: 500, fontSize: "0.8rem", ml: 1 }}>
                  {(score || 0).toFixed(0)}%
                </Typography>
              </Box>
            );
          })
        )}
      </Box>

      {showAction && (
        <Button
          variant="outlined"
          fullWidth
          onClick={() => navigate("/analytics")}
          sx={{
            mt: 1,
            py: 1,
            fontSize: "0.8rem",
            textTransform: "none",
            borderColor: "#e2e8f0",
            color: "#0f172a",
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          View All Analytics
        </Button>
      )}
    </Box>
  );
};

export default SiteHealthRankingCard;
