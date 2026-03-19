'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ActivityRecord } from '@/lib/types';
import {
  aggregateTotals, aggregateByUser, aggregateWeeklyByTenant,
  filterRecords, getUniqueTenants, getUniqueUsers,
} from '@/lib/utils';
import { format, subDays } from 'date-fns';
import GlobalFilters from '@/components/filters/GlobalFilters';
import SummaryMetrics from '@/components/dashboard/SummaryMetrics';
import CheckInHeatmap from '@/components/dashboard/CheckInHeatmap';
import PerformanceTable from '@/components/dashboard/PerformanceTable';
import TenantChart from '@/components/dashboard/TenantChart';
import TopPerformers from '@/components/dashboard/TopPerformers';

function DashboardContent() {
  const searchParams = useSearchParams();
  const [allRecords, setAllRecords] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    import('@/data/activities.json').then(mod => {
      setAllRecords(mod.default as ActivityRecord[]);
      setLoading(false);
    });
  }, []);

  const selectedTenants = searchParams.get('tenants')?.split(',').filter(Boolean) ?? [];
  const selectedUsers = searchParams.get('users')?.split(',').filter(Boolean) ?? [];
  const startDate = searchParams.get('startDate') ?? format(subDays(new Date(), 30), 'yyyy-MM-dd');
  const endDate = searchParams.get('endDate') ?? format(new Date(), 'yyyy-MM-dd');

  const filtered = useMemo(
    () => filterRecords(allRecords, {
      tenants: selectedTenants.length ? selectedTenants : undefined,
      users: selectedUsers.length ? selectedUsers : undefined,
      startDate,
      endDate,
    }),
    [allRecords, selectedTenants, selectedUsers, startDate, endDate]
  );

  const totals = useMemo(() => aggregateTotals(filtered), [filtered]);
  const byUser = useMemo(() => aggregateByUser(filtered), [filtered]);
  const tenants = useMemo(() => getUniqueTenants(allRecords), [allRecords]);
  const users = useMemo(() => getUniqueUsers(allRecords), [allRecords]);
  const dates = useMemo(() => [...new Set(filtered.map(r => r.date))].sort(), [filtered]);

  const offersWeekly = useMemo(() => aggregateWeeklyByTenant(filtered, 'offersSent'), [filtered]);
  const newRelsWeekly = useMemo(() => aggregateWeeklyByTenant(filtered, 'newRelationships'), [filtered]);
  const upgradedRelsWeekly = useMemo(() => aggregateWeeklyByTenant(filtered, 'upgradedRelationships'), [filtered]);

  const activeTenants = useMemo(
    () => [...new Set(filtered.map(r => r.tenant))].sort(),
    [filtered]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Tenant Performance Dashboard</h1>
      </div>

      <GlobalFilters tenants={tenants} users={users} />
      <SummaryMetrics totals={totals} />
      <CheckInHeatmap records={filtered} dates={dates} />
      <PerformanceTable data={byUser} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <TenantChart title="Offers Sent by Tenant (Weekly)" data={offersWeekly} tenants={activeTenants} />
        <TenantChart title="New Relationships by Tenant (Weekly)" data={newRelsWeekly} tenants={activeTenants} />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <TenantChart title="Upgraded Relationships by Tenant (Weekly)" data={upgradedRelsWeekly} tenants={activeTenants} />
        <TopPerformers data={byUser} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>}>
      <DashboardContent />
    </Suspense>
  );
}
