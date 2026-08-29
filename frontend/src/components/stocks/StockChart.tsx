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
    close: Number(point.Close.toFixed(2)),
  }));

  return (
    <div
      style={{
        width: "100%",
        height: "360px",
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 10,
            right: 16,
            left: 0,
            bottom: 0,
          }}
        >
          <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" vertical={false} />

          <XAxis
            dataKey="date"
            stroke="#94a3b8"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#e2e8f0" }}
          />

          <YAxis
            domain={["auto", "auto"]}
            stroke="#94a3b8"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val: number) => `₹${val.toLocaleString("en-IN")}`}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#ffffff",
              borderColor: "#e2e8f0",
              borderRadius: "6px",
              fontSize: "12px",
              boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
            }}
            formatter={(value: unknown) => [
              `₹${typeof value === "number" ? value.toLocaleString("en-IN", { minimumFractionDigits: 2 }) : String(value ?? "")}`,
              "Close",
            ]}
          />

          <Line
            type="monotone"
            dataKey="close"
            stroke="#2563eb"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#2563eb", stroke: "#ffffff", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default StockChart;