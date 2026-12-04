import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";
import { Box, Typography } from "@mui/material";

const COLORS = ["#4F6EF7", "#58C78B", "#F4B740", "#F56A5A", "#9C6ADE"];

export default function RevenueShareChart({ data = [] }) {
  // Map API response to chart format
  const chartData = (Array.isArray(data) ? data : []).map((item) => ({
    name: item.siteName,
    value: item.revenueSharePercentage,
    revenue: item.revenue,
  }));

  const totalRevenue = chartData.reduce((sum, item) => sum + item.revenue, 0);
  return (
    <Box mt={1}>
      <Typography
        sx={{
          fontWeight: 700,
          fontSize: 18,
          mb: 2,
        }}
      >
        Location Revenue Share
      </Typography>

      <Box display="flex" alignItems="center">
        <ResponsiveContainer width="55%" height={180} minWidth={100} minHeight={180}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={2}
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>

            <text
              x="50%"
              y="48%"
              textAnchor="middle"
              fontSize="18"
              fontWeight="700"
              fill="#111827"
            >
              ₹{totalRevenue.toLocaleString("en-IN")}
            </text>

            <text
              x="50%"
              y="61%"
              textAnchor="middle"
              fontSize="11"
              fill="#64748b"
            >
              Total Revenue
            </text>
          </PieChart>
        </ResponsiveContainer>

        <Box flex={1}>
          {chartData.map((item, index) => (
            <Box
              key={item.name}
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={1}
            >
              <Box display="flex" alignItems="center" gap={1}>
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    bgcolor: COLORS[index % COLORS.length],
                  }}
                />

                <Typography fontSize={13}>{item.name}</Typography>
              </Box>

              <Typography fontSize={13} fontWeight={600}>
                {item.value.toFixed(1)}%
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
