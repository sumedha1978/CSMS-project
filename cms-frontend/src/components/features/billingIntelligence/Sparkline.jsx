import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

export default function Sparkline({ data, color }) {
  return (
    <ResponsiveContainer width="100%" height={24}>
      <LineChart data={data}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}