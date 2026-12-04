import React, { useState } from "react";
import {
  Card,
  CardContent,
  Box,
  Typography,
  Chip,
  TablePagination,
} from "@mui/material";
import WarningIcon from "@mui/icons-material/Warning";
import InfoIcon from "@mui/icons-material/Info";
import PowerOffIcon from "@mui/icons-material/PowerOff";
import GppBadIcon from "@mui/icons-material/GppBad";
import { ResponsiveContainer, LineChart, Line } from "recharts";

const issueIconMap = {
  critical: <GppBadIcon sx={{ fontSize: 18 }} />,
  offline: <PowerOffIcon sx={{ fontSize: 18 }} />,
  warning: <WarningIcon sx={{ fontSize: 18 }} />,
  info: <InfoIcon sx={{ fontSize: 18 }} />,
};

const IssueSparkline = ({ data, color }) => (
  <Box sx={{ width: 55, height: 20, minWidth: 0, minHeight: 0 }}>
    <ResponsiveContainer width="99%" height="100%" minWidth={1} minHeight={1}>
      <LineChart data={data.map((v, i) => ({ x: i, y: v }))}>
        <Line
          type="monotone"
          dataKey="y"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  </Box>
);

function TopIssuesCard({ issues = [] }) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(3);

  const safeIssues = Array.isArray(issues) ? issues : [];

  const paginatedIssues = safeIssues.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Card
      sx={{
        borderRadius: 2,
        border: "1px solid #e2e8f0",
        boxShadow: "0 4px 12px rgba(0,0,0,0.03)",
        height: "100%",
        minHeight: 150,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CardContent
        sx={{
          p: 2,
          flex: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={1}
        >
          <Typography
            sx={{ fontWeight: 700, fontSize: "0.875rem", color: "#0f172a" }}
          >
            Top Issues Affecting Sites
          </Typography>
          <Typography
            sx={{
              cursor: "pointer",
              fontSize: "0.7rem",
              color: "#2563eb",
              fontWeight: 600,
            }}
          >
            View All Issues
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            flex: 1,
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
          {paginatedIssues.map((issue) => (
            <Box
              key={issue.name}
              display="flex"
              flexDirection={{ xs: "column", sm: "row" }}
              alignItems={{ xs: "stretch", sm: "center" }}
              justifyContent="space-between"
              gap={1.5}
              sx={{
                pb: 1.5,
                borderBottom: "1px solid #f1f5f9",
                "&:last-child": { pb: 0, borderBottom: "none" },
              }}
            >
              <Box
                display="flex"
                alignItems="center"
                gap={1.5}
                sx={{ minWidth: 0, flex: 1 }}
              >
                <Box
                  sx={{
                    p: 0.6,
                    borderRadius: "50%",
                    bgcolor: issue.iconBg,
                    color: issue.iconColor,
                    display: "flex",
                    flexShrink: 0,
                  }}
                >
                  {issue.icon || issueIconMap[issue.iconType] || (
                    <InfoIcon sx={{ fontSize: 18 }} />
                  )}
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    title={issue.name}
                    sx={{
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      color: "#1e293b",
                      whiteSpace: { xs: "normal", sm: "nowrap" },
                      wordBreak: "break-word",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {issue.name}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "0.65rem",
                      color: "#64748b",
                      whiteSpace: { xs: "normal", sm: "nowrap" },
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {issue.desc}
                  </Typography>
                </Box>
              </Box>

              <Box
                display="flex"
                alignItems="center"
                justifyContent={{ xs: "flex-end", sm: "flex-end" }}
                gap={1.5}
                sx={{ flexShrink: 0, pl: { xs: 5, sm: 0 } }}
              >
                <Chip
                  label={issue.badge}
                  size="small"
                  sx={{
                    height: 16,
                    fontSize: "0.55rem",
                    fontWeight: 700,
                    bgcolor: issue.badgeColor,
                    color: issue.textColor,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    color: "#ef4444",
                    minWidth: 40,
                    textAlign: "right",
                  }}
                >
                  {issue.impact}
                </Typography>
                {issue.trend && (
                  <IssueSparkline data={issue.trend} color={issue.iconColor} />
                )}
              </Box>
            </Box>
          ))}
        </Box>
      </CardContent>
      <TablePagination
        component="div"
        count={safeIssues.length}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={(event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[3, 6, 9]}
        sx={{
          borderTop: "1px solid #e2e8f0",
          "& .MuiTablePagination-toolbar": {
            minHeight: 44,
            px: 1.5,
          },
          "& .MuiTablePagination-spacer": {
            flex: 1,
          },
          "& .MuiTablePagination-displayedRows": {
            fontSize: "0.75rem",
            color: "#64748b",
          },
          "& .MuiIconButton-root": {
            padding: "4px",
          },
        }}
      />
    </Card>
  );
}

export default React.memo(TopIssuesCard);
