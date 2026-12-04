import * as React from "react";
import { Box, Typography } from "@mui/material";
import TimelineIcon from '@mui/icons-material/Timeline';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function MeterValuesChart({ chartData }) {
  return (
    <Box sx={{ p: 3, borderBottom: "1px solid #e2e8f0" }}>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <TimelineIcon sx={{ color: "#2563eb", fontSize: 18 }} />
        </Box>
        <Typography variant="h6" fontWeight={700} color="#0f172a">
          Energy Consumption Timeline
        </Typography>
      </Box>

      {/* Power & SoC Charging Curve */}
      <Box sx={{ width: "100%", height: 350, mt: 4, mb: 4 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="time"
              tick={{ fill: "#64748b", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              dy={10}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: "#2563eb", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `${value} kW`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: "#16a34a", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: "none",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
              }}
            />
            <Legend wrapperStyle={{ paddingTop: 20 }} />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="powerKw"
              name="Charging Power (kW)"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="soc"
              name="State of Charge (%)"
              stroke="#16a34a"
              strokeWidth={3}
              dot={{ r: 4, strokeWidth: 2 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
}
