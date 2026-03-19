'use client';

import { useMemo } from 'react';
import { DealRecord } from '@/lib/types';
import { STATUS_CONFIG } from '@/lib/statusConfig';
import { formatCurrency } from '@/lib/utils';

interface PipelineFunnelProps {
  deals: DealRecord[];
  onStageClick?: (status: string) => void;
  activeStatus?: string | null;
}

export default function PipelineFunnel({ deals, onStageClick, activeStatus }: PipelineFunnelProps) {
  const stages = useMemo(() => {
    return STATUS_CONFIG.map(config => {
      const stageDeals = deals.filter(d => d.offerStatus === config.name);
      const totalValue = stageDeals.reduce((s, d) => s + d.purchasePrice, 0);
      return { ...config, count: stageDeals.length, totalValue };
    });
  }, [deals]);

  const maxCount = Math.max(...stages.map(s => s.count), 1);

  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="font-semibold text-sm mb-4">Deal Pipeline Funnel</h3>
      <div className="flex items-end gap-1 h-48">
        {stages.map((stage, i) => {
          const prevCount = i > 0 ? stages[i - 1].count : 0;
          const dropoff = prevCount > 0 ? Math.round((1 - stage.count / prevCount) * 100) : 0;
          const widthPct = Math.max((stage.count / maxCount) * 100, 8);
          const isActive = activeStatus === stage.name;

          return (
            <div key={stage.name} className="flex-1 flex flex-col items-center gap-1">
              <div className="text-xs text-gray-500 text-center">
                {i > 0 && prevCount > 0 && (
                  <span className="text-red-500">-{dropoff}%</span>
                )}
              </div>
              <button
                onClick={() => onStageClick?.(stage.name)}
                className={`w-full rounded-t transition-all hover:opacity-80 ${isActive ? 'ring-2 ring-blue-500 ring-offset-1' : ''}`}
                style={{
                  backgroundColor: stage.color,
                  height: `${widthPct}%`,
                  minHeight: '24px',
                }}
              />
              <div className="text-center">
                <p className="text-xs font-semibold">{stage.count}</p>
                <p className="text-[10px] text-gray-500 leading-tight">{stage.label}</p>
                {stage.totalValue > 0 && (
                  <p className="text-[10px] text-gray-400">{formatCurrency(stage.totalValue)}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
