'use client';

import { useState, useMemo } from 'react';
import { UserSummary } from '@/lib/types';
import { formatNumber, exportToCsv } from '@/lib/utils';
import Link from 'next/link';
import { ArrowUpDown, Download, Search, Medal } from 'lucide-react';

type SortKey = keyof UserSummary;
type SortDir = 'asc' | 'desc';

interface PerformanceTableProps {
  data: UserSummary[];
}

const PAGE_SIZE = 25;

const columns: { key: SortKey; label: string }[] = [
  { key: 'tenant', label: 'Tenant' },
  { key: 'user', label: 'User' },
  { key: 'calls', label: 'Calls' },
  { key: 'texts', label: 'Texts' },
  { key: 'emails', label: 'Emails' },
  { key: 'newRelationships', label: 'New Rels' },
  { key: 'upgradedRelationships', label: 'Upgraded' },
  { key: 'offersSent', label: 'Offers' },
  { key: 'inNegotiation', label: 'Negot.' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'acquired', label: 'Acquired' },
  { key: 'totalActions', label: 'Total' },
];

const medalColors = ['text-yellow-500', 'text-gray-400', 'text-amber-700'];

export default function PerformanceTable({ data }: PerformanceTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('totalActions');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    let filtered = data;
    if (search) {
      const q = search.toLowerCase();
      filtered = data.filter(
        d => d.user.toLowerCase().includes(q) || d.tenant.toLowerCase().includes(q)
      );
    }
    return [...filtered].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDir === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });
  }, [data, sortKey, sortDir, search]);

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const pageData = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const top3 = useMemo(() => {
    const byTotal = [...data].sort((a, b) => b.totalActions - a.totalActions);
    return new Set(byTotal.slice(0, 3).map(d => `${d.tenant}|${d.user}`));
  }, [data]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
    setPage(0);
  }

  function getRank(row: UserSummary): number {
    const key = `${row.tenant}|${row.user}`;
    const byTotal = [...data].sort((a, b) => b.totalActions - a.totalActions);
    const idx = byTotal.findIndex(d => `${d.tenant}|${d.user}` === key);
    return idx < 3 ? idx : -1;
  }

  return (
    <div className="rounded-lg border bg-white">
      <div className="flex items-center justify-between p-4 border-b">
        <h3 className="font-semibold text-sm">Performance by User</h3>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
              className="rounded border pl-7 pr-3 py-1 text-sm w-48"
            />
          </div>
          <button
            onClick={() => exportToCsv(sorted, 'flipiq-performance.csv')}
            className="flex items-center gap-1 rounded border px-3 py-1 text-sm hover:bg-gray-50"
          >
            <Download size={14} />
            CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              {columns.map(col => (
                <th
                  key={col.key}
                  onClick={() => toggleSort(col.key)}
                  className="px-3 py-2 text-left font-medium text-gray-600 cursor-pointer hover:bg-gray-100 whitespace-nowrap"
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    <ArrowUpDown size={12} className={sortKey === col.key ? 'text-blue-600' : 'text-gray-300'} />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.map(row => {
              const rank = getRank(row);
              return (
                <tr key={`${row.tenant}-${row.user}`} className="border-b hover:bg-gray-50">
                  <td className="px-3 py-2 whitespace-nowrap">{row.tenant}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <Link
                      href={`/dashboard/${encodeURIComponent(row.tenant)}/${encodeURIComponent(row.user)}`}
                      className="text-blue-600 hover:underline"
                    >
                      {row.user}
                    </Link>
                    {rank >= 0 && <Medal size={14} className={`inline ml-1 ${medalColors[rank]}`} />}
                  </td>
                  <td className="px-3 py-2 text-right">{formatNumber(row.calls)}</td>
                  <td className="px-3 py-2 text-right">{formatNumber(row.texts)}</td>
                  <td className="px-3 py-2 text-right">{formatNumber(row.emails)}</td>
                  <td className="px-3 py-2 text-right">{formatNumber(row.newRelationships)}</td>
                  <td className="px-3 py-2 text-right">{formatNumber(row.upgradedRelationships)}</td>
                  <td className="px-3 py-2 text-right">{formatNumber(row.offersSent)}</td>
                  <td className="px-3 py-2 text-right">{formatNumber(row.inNegotiation)}</td>
                  <td className="px-3 py-2 text-right">{formatNumber(row.accepted)}</td>
                  <td className="px-3 py-2 text-right">{formatNumber(row.acquired)}</td>
                  <td className="px-3 py-2 text-right font-semibold">{formatNumber(row.totalActions)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between p-3 border-t text-sm">
          <span className="text-gray-500">
            {sorted.length} users — Page {page + 1} of {totalPages}
          </span>
          <div className="flex gap-1">
            <button
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
              className="rounded border px-3 py-1 disabled:opacity-50 hover:bg-gray-50"
            >
              Prev
            </button>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage(p => p + 1)}
              className="rounded border px-3 py-1 disabled:opacity-50 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
