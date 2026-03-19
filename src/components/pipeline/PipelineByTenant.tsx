'use client';

import { useMemo } from 'react';
import { DealRecord } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getTenantColor, formatCurrency } from '@/lib/utils';
import { STATUS_CONFIG } from '@/lib/statusConfig';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

interface PipelineByTenantProps {
  deals: DealRecord[];
}

export default function PipelineByTenant({ deals }: PipelineByTenantProps) {
  const { data, tenants } = useMemo(() => {
    const tenantSet = new Set<string>();
    const statusMap = new Map<string, Record<string, number>>();

    for (const deal of deals) {
      if (deal.offerStatus === 'dead') continue;
      tenantSet.add(deal.tenant);
      const config = STATUS_CONFIG.find(c => c.name === deal.offerStatus);
      if (!config) continue;
      if (!statusMap.has(config.label)) statusMap.set(config.label, {});
      const entry = statusMap.get(config.label)!;
      entry[deal.tenant] = (entry[deal.tenant] || 0) + deal.purchasePrice;
    }

    const data = STATUS_CONFIG.map(config => ({
      status: config.label,
      ...Object.fromEntries(
        [...tenantSet].map(t => [t, statusMap.get(config.label)?.[t] || 0])
      ),
    }));

    return { data, tenants: [...tenantSet].sort() };
  }, [deals]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold">Pipeline Value by Tenant & Status</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="status" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={60} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(value: number) => formatCurrency(value)} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {tenants.map(tenant => (
              <Bar
                key={tenant}
                dataKey={tenant}
                stackId="a"
                fill={getTenantColor(tenant)}
                name={tenant}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
