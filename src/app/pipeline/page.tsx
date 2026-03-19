'use client';

import { useEffect, useState, Suspense } from 'react';
import { DealRecord } from '@/lib/types';
import PipelineSummary from '@/components/pipeline/PipelineSummary';
import PipelineFunnel from '@/components/pipeline/PipelineFunnel';
import DealTable from '@/components/pipeline/DealTable';
import PipelineByTenant from '@/components/pipeline/PipelineByTenant';

function PipelineContent() {
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState<string | null>(null);

  useEffect(() => {
    import('@/data/deals.json').then(mod => {
      setDeals(mod.default as DealRecord[]);
      setLoading(false);
    });
  }, []);

  function handleStageClick(status: string) {
    setActiveStatus(prev => (prev === status ? null : status));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Deal Pipeline</h1>
      <PipelineSummary deals={deals} />
      <PipelineFunnel deals={deals} onStageClick={handleStageClick} activeStatus={activeStatus} />
      <DealTable deals={deals} statusFilter={activeStatus} />
      <PipelineByTenant deals={deals} />
    </div>
  );
}

export default function PipelinePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>}>
      <PipelineContent />
    </Suspense>
  );
}
