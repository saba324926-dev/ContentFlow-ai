// components/analytics/bar-chart.tsx
"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface BarChartComponentProps {
  data: any[];
  xKey: string;
  yKey: string;
  title?: string;
  color?: string;
}

export function BarChartComponent({
  data,
  xKey,
  yKey,
  title,
  color = "#3b82f6",
}: BarChartComponentProps) {
  return (
    <div className="w-full h-[300px]">
      {title && <h3 className="text-sm font-medium mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey={xKey} 
            fontSize={12}
            tickFormatter={(value) => value.replace(/_/g, " ")}
          />
          <YAxis fontSize={12} />
          <Tooltip />
          <Bar dataKey={yKey} fill={color} radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}