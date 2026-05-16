import React from "react";
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from "recharts";

const LineChart = ({ data, height = 300, showArea = false }) => {
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{`${label}`}</p>
          {payload.map((entry, index) => (
            <p
              key={index}
              className="text-sm"
              style={{ color: entry.color }}
            >
              {`${entry.name}: ${entry.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const ChartComponent = showArea ? ComposedChart : RechartsLineChart;

  return (
    <div className="w-full">
      <div style={{ height: `${height}px` }}>
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <ChartComponent
            data={data}
            margin={{
              top: 10,
              right: 0,
              left: -25,
              bottom: 0,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#f0f0f0"
            />
            <XAxis
              dataKey="name"
              stroke="#6B7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#6B7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            {/* <Legend /> */}
            <Line
              type="monotone"
              dataKey="leads"
              stroke="#05b9ff"
              strokeWidth={3}
              dot={{ fill: "#05b9ff", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "#05b9ff", strokeWidth: 2 }}
            />
          </ChartComponent>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default LineChart;
