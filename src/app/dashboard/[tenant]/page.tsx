'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { ActivityRecord } from '@/lib/types';
import {
  aggregateTotals, aggregateByUser, aggregateWeeklyByTenant,
  filterRecords, getUniqueUsers, formatNumber,
} from '@/lib/utils';
import { format, subDays, parseISO } from 'date-fns';
import SummaryMetrics from '@/components/dashboard/SummaryMetrics';
import CheckInHeatmap from '@/components/dashboard/CheckInHeatmap';
import PerformanceTable from '@/components/dashboard/PerformanceTable';
import TenantChart from '@/components/dashboard/TenantChart';
import UserSparkline from '@/components/dashboard/UserSparkline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

function TenantContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const tenant = decodeURIComponent(params.tenant as string);
  const [allRecords, setAllRecords] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    import('@/data/activities.json').then(mod => {
      setAllRecords((mod.default as ActivityRecord[]).filter(r => r.tenant === tenant));
      setLoading(false);
    });
  }, [tenant]);

  const startDate = searchParams.get('startDate') ?? format(subDays(new Date(), 30), 'yyyy-MM-dd');
  const endDate = searchParams.get('endDate') ?? format(new Date(), 'yyyy-MM-dd');

  const filtered = useMemo(
    () => filterRecords(allRecords, { startDate, endDate }),
    [allRecords, startDate, endDate]
  );

  const totals = useMemo(() => aggregateTotals(filtered), [filtered]);
  const byUser = useMemo(() => aggregateByUser(filtered), [filtered]);
  const users = useMemo(() => getUniqueUsers(allRecords), [allRecords]);
  const dates = useMemo(() => [...new Set(filtered.map(r => r.date))].sort(), [filtered]);

  // For tenant drill-down, charts break down by user instead of by tenant
  const offersWeekly = useMemo(() => {
    const weekMap = new Map<string, Record<string, number>>();
    for (const r of filtered) {
      const weekStart = format(
        new Date(parseISO(r.date).setDate(parseISO(r.date).getDate() - parseISO(r.date).getDay() + 1)),
        'yyyy-MM-dd'
      );
      if (!weekMap.has(weekStart)) weekMap.set(weekStart, {});
      const entry = weekMap.get(weekStart)!;
      entry[r.user] = (entry[r.user] || 0) + r.offersSent;
    }
    return Array.from(weekMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([week, users]) => ({ week, weekLabel: format(parseISO(week), 'MMM d, yyyy'), ...users }));
  }, [filtered]);

  // AA Comparison - sparklines for last 14 days
  const aaComparison = useMemo(() => {
    return byUser.map(u => {
      const userRecords = filtered
        .filter(r => r.user === u.user)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-14);
      const sparkData = userRecords.map(r => ({
        date: r.date,
        value: r.calls + r.texts + r.emails + r.offersSent + r.newRelationships + r.upgradedRelationships,
      }));
      return { ...u, sparkData };
    });
  }, [byUser, filtered]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">{tenant} — Tenant Performance</h1>
      <SummaryMetrics totals={totals} />
      <CheckInHeatmap records={filtered} dates={dates} />

      {/* AA Comparison Panel */}
      <div>
        <h2 className="font-semibold text-sm mb-3">AA Comparison</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {aaComparison.map(aa => (
            <Card key={aa.user}>
              <CardHeader className="pb-1 p-4">
                <CardTitle className="text-sm">
                  <Link
                    href={`/dashboard/${encodeURIComponent(tenant)}/${encodeURIComponent(aa.user)}`}
                    className="text-blue-600 hover:underline"
                  >
                    {aa.user}
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                  <div>
                    <p className="text-gray-500">Actions</p>
                    <p className="font-semibold">{formatNumber(aa.totalActions)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Offers</p>
                    <p className="font-semibold">{formatNumber(aa.offersSent)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Acquired</p>
                    <p className="font-semibold">{formatNumber(aa.acquired)}</p>
                  </div>
                </div>
                <UserSparkline data={aa.sparkData} />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <PerformanceTable data={byUser} />

      <TenantChart
        title="Offers Sent by User (Weekly)"
        data={offersWeekly}
        tenants={users}
      />
    </div>
  );
}

export default function TenantPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>}>
      <TenantContent />
    </Suspense>
  );
}
