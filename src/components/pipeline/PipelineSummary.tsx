'use client';

import { DealRecord } from '@/lib/types';
import { STATUS_CONFIG } from '@/lib/statusConfig';
import { Card, CardContent } from '@/components/ui/card';
import { formatCurrency, formatNumber } from '@/lib/utils';
import { DollarSign, Scale, Activity, Clock, Calendar, CheckCircle } from 'lucide-react';
import { useMemo } from 'react';
import { format, startOfMonth, endOfMonth } from 'date-fns';

interface PipelineSummaryProps {
  deals: DealRecord[];
}

export default function PipelineSummary({ deals }: PipelineSummaryProps) {
  const stats = useMemo(() => {
    const active = deals.filter(d => d.offerStatus !== 'dead' && d.offerStatus !== 'acquired');
    const now = new Date();
    const monthStart = format(startOfMonth(now), 'yyyy-MM-dd');
    const monthEnd = format(endOfMonth(now), 'yyyy-MM-dd');

    const totalPipeline = active.reduce((s, d) => s + d.purchasePrice, 0);

    const weightedPipeline = active.reduce((s, d) => {
      const config = STATUS_CONFIG.find(c => c.name === d.offerStatus);
      return s + d.purchasePrice * (config?.probability ?? 0);
    }, 0);

    const avgDays = active.length
      ? Math.round(active.reduce((s, d) => s + d.daysInCurrentStatus, 0) / active.length)
      : 0;

    const closingThisMonth = active.filter(
      d => d.projectedCloseDate >= monthStart && d.projectedCloseDate <= monthEnd
    ).length;

    const acquiredThisMonth = deals.filter(
      d => d.actualCloseDate && d.actualCloseDate >= monthStart && d.actualCloseDate <= monthEnd
    ).length;

    return {
      totalPipeline,
      weightedPipeline,
      activeDeals: active.length,
      avgDays,
      closingThisMonth,
      acquiredThisMonth,
    };
  }, [deals]);

  const cards = [
    { label: 'Total Pipeline', value: formatCurrency(stats.totalPipeline), icon: <DollarSign size={18} className="text-green-600" />, color: 'bg-green-50' },
    { label: 'Weighted Pipeline', value: formatCurrency(stats.weightedPipeline), icon: <Scale size={18} className="text-blue-600" />, color: 'bg-blue-50' },
    { label: 'Active Deals', value: formatNumber(stats.activeDeals), icon: <Activity size={18} className="text-purple-600" />, color: 'bg-purple-50' },
    { label: 'Avg Days in Status', value: formatNumber(stats.avgDays), icon: <Clock size={18} className="text-orange-600" />, color: 'bg-orange-50' },
    { label: 'Closing This Month', value: formatNumber(stats.closingThisMonth), icon: <Calendar size={18} className="text-cyan-600" />, color: 'bg-cyan-50' },
    { label: 'Acquired This Month', value: formatNumber(stats.acquiredThisMonth), icon: <CheckCircle size={18} className="text-emerald-600" />, color: 'bg-emerald-50' },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map(c => (
        <Card key={c.label} className="flex-1">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold">{c.value}</p>
                <p className="text-xs text-gray-500 mt-1">{c.label}</p>
              </div>
              <div className={`rounded-lg p-2 ${c.color}`}>{c.icon}</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
