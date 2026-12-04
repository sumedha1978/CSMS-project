import { Box, Card, CardContent, Typography, Skeleton } from "@mui/material";
import ChargerIcon from '@mui/icons-material/EvStation';
import { CARD_STYLE } from "../../../config/constants";
import { formatCurrency } from "./billingUtils";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

/**
 * Revenue trend area chart + top customer panel.
 *
 * @param {{date:string, revenue:number}[]} dailyRevenue
 * @param {{topCustomer:[string,number]|null}} stats
 * @param {boolean} loading
 */
export default function RevenueTrendChart({
  dailyRevenue,
  stats = {},
  customerMap = {},
  loading,
}) {
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            backgroundColor: "#fff",
            p: 1,
            border: "1px solid #e2e8f0",
            borderRadius: 2,
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: "#64748b",
              display: "block",
              mb: 0.5,
              fontWeight: 600,
            }}
          >
            {label}
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: "#0f172a", fontWeight: 700 }}
          >
            {formatCurrency(payload[0].value)}
          </Typography>
        </Box>
      );
    }
    return null;
  };

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "1.8fr 0.8fr" },
        gap: 2,
      }}
    >
      <Card
        sx={{
          ...CARD_STYLE,
          borderRadius: 2,
        }}
      >
        <CardContent
          sx={{
            p: 2,
            pb: 1.4,
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          <Typography variant="subtitle1" fontWeight={700} color="#0f172a">
            Revenue Trend
          </Typography>
          <Box sx={{ flex: 1, minHeight: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={
                  dailyRevenue.length > 0
                    ? dailyRevenue
                    : [{ date: "No Data", revenue: 0 }]
                }
                margin={{ top: 5, right: 18, left: 0, bottom: -5 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#15803d" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 9, fontWeight: 500, }}
                  dy={6}
                  interval={0}
                  angle={-45}
                  textAnchor="end"
                  height={55}
                  padding={{ left: 5, right: 5 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 9, fontWeight: 400, }}
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#16a34a"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                  animationDuration={700}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>

      {/* Top customer */}
      <Card
        sx={{
          ...CARD_STYLE,
          borderRadius: 2,
          background: "linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)",
        }}
      >
        <CardContent
          sx={{
            p: 1.5,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ChargerIcon sx={{ fontSize: 48, color: "#2563eb", mb: 2 }} />
          <Typography variant="body2" color="#64748b" fontWeight={500}>
            Top Customer
          </Typography>
          <Typography variant="h5" fontWeight={800} color="#0f172a" mt={1}>
            {loading ? (
              <Skeleton width={100} />
            ) : stats?.topCustomer ? (
              customerMap[stats.topCustomer[0]] ||
              `Customer #${stats.topCustomer[0]}`
            ) : (
              "—"
            )}
          </Typography>
          <Typography variant="h6" fontWeight={700} color="#16a34a" mt={0.5}>
            {loading ? (
              <Skeleton width={80} />
            ) : (
              formatCurrency(stats?.topCustomer?.[1])
            )}
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
