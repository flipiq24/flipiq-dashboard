'use client';

import { useMemo } from 'react';
import { ActivityRecord } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface CheckInHeatmapProps {
  records: ActivityRecord[];
  dates: string[];
}

function getCellColor(record: ActivityRecord | undefined): string {
  if (!record) return 'bg-gray-200';
  if (record.dailyCheckIn === 1) return 'bg-green-400';
  const totalActivity =
    record.calls + record.texts + record.emails +
    record.newRelationships + record.upgradedRelationships +
    record.offersSent + record.inNegotiation +
    record.accepted + record.acquired;
  if (totalActivity > 0) return 'bg-red-400';
  return 'bg-amber-300';
}

export default function CheckInHeatmap({ records, dates }: CheckInHeatmapProps) {
  const data = useMemo(() => {
    const byTenant = new Map<string, Map<string, Map<string, ActivityRecord>>>();

    for (const r of records) {
      if (!byTenant.has(r.tenant)) byTenant.set(r.tenant, new Map());
      const tenantMap = byTenant.get(r.tenant)!;
      if (!tenantMap.has(r.user)) tenantMap.set(r.user, new Map());
      tenantMap.get(r.user)!.set(r.date, r);
    }

    const sortedTenants = [...byTenant.keys()].sort();
    const rows: { tenant: string; user: string; dateMap: Map<string, ActivityRecord> }[] = [];

    for (const tenant of sortedTenants) {
      const users = [...byTenant.get(tenant)!.entries()].sort(([a], [b]) => a.localeCompare(b));
      for (const [user, dateMap] of users) {
        rows.push({ tenant, user, dateMap });
      }
    }

    return { sortedTenants, rows };
  }, [records]);

  const sortedDates = useMemo(
    () => [...dates].sort((a, b) => b.localeCompare(a)),
    [dates]
  );

  let lastTenant = '';

  return (
    <div className="rounded-lg border bg-white overflow-hidden">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-sm">Daily Check-In Heatmap</h3>
        <p className="text-xs text-gray-500 mt-1">
          <span className="inline-block w-3 h-3 bg-green-400 rounded mr-1 align-middle" /> Checked in
          <span className="inline-block w-3 h-3 bg-red-400 rounded mr-1 ml-3 align-middle" /> Active, no check-in
          <span className="inline-block w-3 h-3 bg-amber-300 rounded mr-1 ml-3 align-middle" /> No activity
          <span className="inline-block w-3 h-3 bg-gray-200 rounded mr-1 ml-3 align-middle" /> No data
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-50">
              <th className="sticky left-0 bg-gray-50 px-3 py-2 text-left font-medium min-w-[180px] z-10">User</th>
              {sortedDates.map(d => (
                <th key={d} className="px-1 py-2 font-medium text-center min-w-[36px]">
                  <div>{format(parseISO(d), 'MM/dd')}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map(({ tenant, user, dateMap }) => {
              const showTenantHeader = tenant !== lastTenant;
              lastTenant = tenant;
              return (
                <tr key={`${tenant}-${user}`}>
                  {showTenantHeader ? null : null}
                  <td className="sticky left-0 bg-white px-3 py-1.5 border-t z-10">
                    <Link
                      href={`/dashboard/${encodeURIComponent(tenant)}/${encodeURIComponent(user)}`}
                      className="text-blue-600 hover:underline"
                    >
                      {user}
                    </Link>
                    <span className="text-gray-400 ml-1">({tenant})</span>
                  </td>
                  {sortedDates.map(d => (
                    <td key={d} className="px-1 py-1.5 border-t text-center">
                      <div
                        className={cn(
                          'w-6 h-6 rounded-sm mx-auto',
                          getCellColor(dateMap.get(d))
                        )}
                      />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
