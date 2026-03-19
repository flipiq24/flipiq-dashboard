'use client';

import { LineChart, Line, ResponsiveContainer } from 'recharts';

interface UserSparklineProps {
  data: { date: string; value: number }[];
  color?: string;
}

export default function UserSparkline({ data, color = '#3B82F6' }: UserSparklineProps) {
  return (
    <ResponsiveContainer width="100%" height={32}>
      <LineChart data={data}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
