'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { UserSummary } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getTenantColor } from '@/lib/utils';

interface TopPerformersProps {
  data: UserSummary[];
}

export default function TopPerformers({ data }: TopPerformersProps) {
  const top10 = [...data]
    .sort((a, b) => b.totalActions - a.totalActions)
    .slice(0, 10)
    .reverse();

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Top 10 Performers by Total Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={top10} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis
              dataKey="user"
              type="category"
              width={120}
              tick={{ fontSize: 11 }}
            />
            <Tooltip
              formatter={(value: number, name: string) => [value, name]}
              labelFormatter={(label: string) => {
                const item = top10.find(d => d.user === label);
                return item ? `${label} (${item.tenant})` : label;
              }}
            />
            <Bar dataKey="totalActions" name="Total Actions" radius={[0, 4, 4, 0]}>
              {top10.map((entry) => (
                <Cell key={entry.user} fill={getTenantColor(entry.tenant)} />
              ))}
            </Bar>
            <Bar dataKey="offersSent" name="Offers Sent" fill="#F59E0B" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
