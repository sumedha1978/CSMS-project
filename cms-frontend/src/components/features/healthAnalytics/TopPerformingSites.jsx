import React, { useMemo } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Link,
  CircularProgress,
} from "@mui/material";

// Data is pre-merged by parent (SiteAnalyticsDashboard) — no WS access needed
export default function TopPerformingSites({ data = [], loading = false }) {
  const topSites = useMemo(() => {
    if (!Array.isArray(data)) return [];

    return [...data]
      .map((item) => ({
        site: item.siteName || "Unknown Site",
        score: parseFloat(Number(item.healthScore ?? 0).toFixed(1)),
        uptime: `${parseFloat(Number(item.uptimePercentage || 0).toFixed(1))}%`,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((item, index) => ({
        rank: index + 1,
        ...item
      }));
  }, [data]);


  return (
    <Card
      sx={{
        borderRadius: 2,
        p: 1.5,
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        border: "1px solid #e2e8f0",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        width: "100%",
        maxWidth: "100%",
      }}
    >
      <CardContent
        sx={{
          p: 1.5,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          position: "relative",
        }}
      >
        {/* Loading Overlay */}
        {loading && (
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
              backgroundColor: "rgba(255, 255, 255, 0.7)",
            }}
          >
            <CircularProgress size={32} />
          </Box>
        )}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
            width: "100%",
          }}
        >
          <Typography
            sx={{
              p: 0,
              fontWeight: 700,
              whiteSpace: "nowrap",
              fontSize: "0.875rem",
            }}
          >
            Top Performing Sites
          </Typography>

          <Link
            underline="none"
            sx={{
              p: 0,
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "0.75rem",
              color: "#2563EB",
            }}
          >
            View All
          </Link>
        </Box>

        <Box
          sx={{
            border: "1px solid #F1F5F9",
            overflowX: "auto",
            overflowY: "auto",
            flexGrow: 1,
            borderRadius: 1,
          }}
        >
          <Table
            stickyHeader
            size="small"
            sx={{
              tableLayout: "fixed",
              width: "100%",

              "& .MuiTableCell-root": {
                padding: "6px 10px",
                fontSize: "0.72rem",
                borderBottom: "1px solid #f1f5f9",
              },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell scope="col" component="th" 
                  align="left"
                  sx={{
                    width: "15%",
                    fontWeight: 700,
                    bgcolor: "#f8fafc",
                  }}
                >
                  RANK
                </TableCell>
                <TableCell scope="col" component="th" 
                  align="left"
                  sx={{
                    width: "40%",
                    fontWeight: 700,
                    bgcolor: "#f8fafc",
                  }}
                >
                  SITE
                </TableCell>
                <TableCell scope="col" component="th" 
                  align="left"
                  sx={{
                    width: "22%",
                    fontWeight: 700,
                    bgcolor: "#f8fafc",
                  }}
                >
                  HEALTH SCORE
                </TableCell>
                <TableCell scope="col" component="th" 
                  align="left"
                  sx={{
                    width: "23%",
                    fontWeight: 700,
                    bgcolor: "#f8fafc",
                  }}
                >
                  UPTIME
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {topSites.map((site) => (
                <TableRow key={site.rank}>
                  <TableCell
                    align="left"
                    sx={{
                      width: "15%",
                      fontWeight: 600,
                    }}
                  >
                    {site.rank}
                  </TableCell>
                  <TableCell
                    align="left"
                    sx={{
                      width: "40%",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {site.site}
                  </TableCell>
                  <TableCell
                    align="left"
                    sx={{
                      width: "22%",
                    }}
                  >
                    <Box
                      sx={{
                        bgcolor: site.score >= 80 ? "#dcfce7" : "#ffedd5",
                        color: site.score >= 80 ? "#16a34a" : "#ea580c",
                        fontWeight: 700,
                        px: 1.2,
                        py: 0.3,
                        borderRadius: 1,
                        display: "inline-block",
                        minWidth: 55,
                      }}
                    >
                      {site.score}
                    </Box>
                  </TableCell>
                  <TableCell
                    align="left"
                    sx={{
                      width: "23%",
                      fontWeight: 600,
                    }}
                  >
                    {site.uptime}
                  </TableCell>
                </TableRow>
              ))}

              {/* Empty state if no data */}
              {!loading && topSites.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    align="center"
                    sx={{ py: 3, color: "#6b7280" }}
                  >
                    No site data available.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </CardContent>
    </Card>
  );
}
