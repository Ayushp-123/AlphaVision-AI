import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { StockDataPoint } from "../../types/stock";

interface StockChartProps {
  data: StockDataPoint[];
}

function StockChart({ data }: StockChartProps) {
  const chartData = data.map((point) => ({
    date: new Date(point.Date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    }),
    close: point.Close,
  }));

  return (
    <div
      style={{
        width: "100%",
        height: "400px",
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 20,
            right: 20,
            left: 10,
            bottom: 10,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="date" />

          <YAxis domain={["auto", "auto"]} />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="close"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default StockChart;