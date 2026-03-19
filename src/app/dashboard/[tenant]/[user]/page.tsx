'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { ActivityRecord } from '@/lib/types';
import { filterRecords, formatNumber } from '@/lib/utils';
import { format, subDays, parseISO } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const PIE_COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#06B6D4'];

function UserContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const tenant = decodeURIComponent(params.tenant as string);
  const user = decodeURIComponent(params.user as string);
  const [allRecords, setAllRecords] = useState<ActivityRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    import('@/data/activities.json').then(mod => {
      setAllRecords(
        (mod.default as ActivityRecord[]).filter(r => r.tenant === tenant && r.user === user)
      );
      setLoading(false);
    });
  }, [tenant, user]);

  const startDate = searchParams.get('startDate') ?? format(subDays(new Date(), 30), 'yyyy-MM-dd');
  const endDate = searchParams.get('endDate') ?? format(new Date(), 'yyyy-MM-dd');

  const filtered = useMemo(
    () => filterRecords(allRecords, { startDate, endDate }).sort((a, b) => b.date.localeCompare(a.date)),
    [allRecords, startDate, endDate]
  );

  // Activity breakdown for pie chart
  const pieData = useMemo(() => {
    const totals = filtered.reduce(
      (acc, r) => {
        acc.calls += r.calls;
        acc.texts += r.texts;
        acc.emails += r.emails;
        acc.newRelationships += r.newRelationships;
        acc.upgradedRelationships += r.upgradedRelationships;
        acc.offersSent += r.offersSent;
        return acc;
      },
      { calls: 0, texts: 0, emails: 0, newRelationships: 0, upgradedRelationships: 0, offersSent: 0 }
    );
    return [
      { name: 'Calls', value: totals.calls },
      { name: 'Texts', value: totals.texts },
      { name: 'Emails', value: totals.emails },
      { name: 'New Relationships', value: totals.newRelationships },
      { name: 'Upgraded Rels', value: totals.upgradedRelationships },
      { name: 'Offers Sent', value: totals.offersSent },
    ].filter(d => d.value > 0);
  }, [filtered]);

  // Check-in streak
  const streakData = useMemo(() => {
    const sorted = [...allRecords].sort((a, b) => b.date.localeCompare(a.date));
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    for (const r of [...allRecords].sort((a, b) => a.date.localeCompare(b.date))) {
      if (r.dailyCheckIn === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 0;
      }
    }

    // Current streak (from most recent)
    for (const r of sorted) {
      if (r.dailyCheckIn === 1) currentStreak++;
      else break;
    }

    return { currentStreak, longestStreak };
  }, [allRecords]);

  // Offers funnel
  const funnel = useMemo(() => {
    const totals = filtered.reduce(
      (acc, r) => {
        acc.offersSent += r.offersSent;
        acc.inNegotiation += r.inNegotiation;
        acc.accepted += r.accepted;
        acc.acquired += r.acquired;
        return acc;
      },
      { offersSent: 0, inNegotiation: 0, accepted: 0, acquired: 0 }
    );
    return [
      { stage: 'Offers Sent', count: totals.offersSent, color: '#94A3B8' },
      { stage: 'In Negotiation', count: totals.inNegotiation, color: '#60A5FA' },
      { stage: 'Accepted', count: totals.accepted, color: '#818CF8' },
      { stage: 'Acquired', count: totals.acquired, color: '#22C55E' },
    ];
  }, [filtered]);

  // Daily activity timeline data
  const dailyData = useMemo(() => {
    return filtered.slice(0, 30).map(r => ({
      date: format(parseISO(r.date), 'MMM d'),
      total: r.calls + r.texts + r.emails + r.newRelationships + r.upgradedRelationships + r.offersSent,
      checkIn: r.dailyCheckIn,
    })).reverse();
  }, [filtered]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const totalActions = filtered.reduce(
    (s, r) => s + r.calls + r.texts + r.emails + r.newRelationships + r.upgradedRelationships + r.offersSent + r.inNegotiation + r.accepted + r.acquired,
    0
  );

  return (
    <div className="space-y-6">
      {/* User header */}
      <div>
        <h1 className="text-xl font-bold">{user}</h1>
        <p className="text-sm text-gray-500">{tenant} — {startDate} to {endDate}</p>
      </div>

      {/* Quick stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold">{formatNumber(totalActions)}</p>
            <p className="text-xs text-gray-500">Total Actions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold">{streakData.currentStreak}</p>
            <p className="text-xs text-gray-500">Current Check-In Streak</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold">{streakData.longestStreak}</p>
            <p className="text-xs text-gray-500">Longest Streak</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-2xl font-bold">{filtered.length}</p>
            <p className="text-xs text-gray-500">Active Days</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Daily activity timeline */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Daily Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="total" fill="#3B82F6" name="Total Actions" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Activity breakdown pie chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Activity Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Individual offers funnel */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Offers Funnel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            {funnel.map((stage, i) => (
              <div key={stage.stage} className="flex items-center gap-2">
                <div className="text-center flex-1 min-w-[100px]">
                  <div
                    className="rounded-lg py-4 text-white font-bold text-lg"
                    style={{ backgroundColor: stage.color }}
                  >
                    {stage.count}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{stage.stage}</p>
                </div>
                {i < funnel.length - 1 && (
                  <span className="text-gray-300 text-xl">→</span>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Daily activity log */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Daily Activity Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Date</th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-gray-500">Check-in</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Calls</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Texts</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Emails</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">New Rels</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Upgraded</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Offers</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Negotiation</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Accepted</th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Acquired</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 30).map(r => (
                  <tr key={r.date} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-2">{format(parseISO(r.date), 'MMM d, yyyy')}</td>
                    <td className="px-3 py-2 text-center">
                      <div className={`w-5 h-5 rounded-full mx-auto ${r.dailyCheckIn ? 'bg-green-400' : 'bg-gray-200'}`} />
                    </td>
                    <td className="px-3 py-2 text-right">{r.calls}</td>
                    <td className="px-3 py-2 text-right">{r.texts}</td>
                    <td className="px-3 py-2 text-right">{r.emails}</td>
                    <td className="px-3 py-2 text-right">{r.newRelationships}</td>
                    <td className="px-3 py-2 text-right">{r.upgradedRelationships}</td>
                    <td className="px-3 py-2 text-right">{r.offersSent}</td>
                    <td className="px-3 py-2 text-right">{r.inNegotiation}</td>
                    <td className="px-3 py-2 text-right">{r.accepted}</td>
                    <td className="px-3 py-2 text-right">{r.acquired}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function UserPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>}>
      <UserContent />
    </Suspense>
  );
}
