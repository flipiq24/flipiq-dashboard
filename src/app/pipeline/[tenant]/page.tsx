'use client';

import { useEffect, useState, Suspense } from 'react';
import { useParams } from 'next/navigation';
import { DealRecord } from '@/lib/types';
import PipelineSummary from '@/components/pipeline/PipelineSummary';
import PipelineFunnel from '@/components/pipeline/PipelineFunnel';
import DealTable from '@/components/pipeline/DealTable';

function TenantPipelineContent() {
  const params = useParams();
  const tenant = decodeURIComponent(params.tenant as string);
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState<string | null>(null);

  useEffect(() => {
    import('@/data/deals.json').then(mod => {
      setDeals((mod.default as DealRecord[]).filter(d => d.tenant === tenant));
      setLoading(false);
    });
  }, [tenant]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">{tenant} — Deal Pipeline</h1>
      <PipelineSummary deals={deals} />
      <PipelineFunnel
        deals={deals}
        onStageClick={s => setActiveStatus(prev => (prev === s ? null : s))}
        activeStatus={activeStatus}
      />
      <DealTable deals={deals} statusFilter={activeStatus} />
    </div>
  );
}

export default function TenantPipelinePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>}>
      <TenantPipelineContent />
    </Suspense>
  );
}
