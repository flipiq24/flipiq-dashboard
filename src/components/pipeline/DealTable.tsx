'use client';

import { useState, useMemo } from 'react';
import { DealRecord } from '@/lib/types';
import { formatCurrency, getCloseDateAlertColor, cn } from '@/lib/utils';
import { getStatusLabel, getStatusColor } from '@/lib/statusConfig';
import { Badge } from '@/components/ui/badge';
import { ArrowUpDown } from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface DealTableProps {
  deals: DealRecord[];
  statusFilter?: string | null;
}

type SortKey = 'propertyAddress' | 'tenant' | 'user' | 'offerStatus' | 'purchasePrice' | 'exitStrategy' | 'projectedCloseDate' | 'daysInCurrentStatus';

const exitBadgeColors: Record<string, string> = {
  flip: 'bg-blue-100 text-blue-800',
  wholesale: 'bg-purple-100 text-purple-800',
  buyAndHold: 'bg-green-100 text-green-800',
};

const exitLabels: Record<string, string> = {
  flip: 'Flip',
  wholesale: 'Wholesale',
  buyAndHold: 'Buy & Hold',
};

export default function DealTable({ deals, statusFilter }: DealTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('daysInCurrentStatus');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filtered = useMemo(() => {
    let result = deals;
    if (statusFilter) result = result.filter(d => d.offerStatus === statusFilter);
    return [...result].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDir === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });
  }, [deals, statusFilter, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  }

  const cols: { key: SortKey; label: string }[] = [
    { key: 'propertyAddress', label: 'Property Address' },
    { key: 'tenant', label: 'Tenant' },
    { key: 'user', label: 'AA' },
    { key: 'offerStatus', label: 'Status' },
    { key: 'purchasePrice', label: 'Purchase Price' },
    { key: 'exitStrategy', label: 'Exit Strategy' },
    { key: 'projectedCloseDate', label: 'Projected Close' },
    { key: 'daysInCurrentStatus', label: 'Days in Status' },
  ];

  return (
    <div className="rounded-lg border bg-white">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-sm">
          Deal List
          {statusFilter && (
            <span className="ml-2 text-xs text-gray-500">
              Filtered: {getStatusLabel(statusFilter as any)}
            </span>
          )}
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              {cols.map(col => (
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
            {filtered.map(deal => (
              <tr key={deal.id} className="border-b hover:bg-gray-50">
                <td className="px-3 py-2 whitespace-nowrap max-w-[250px] truncate" title={deal.propertyAddress}>
                  {deal.propertyAddress}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">{deal.tenant}</td>
                <td className="px-3 py-2 whitespace-nowrap">{deal.user}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <Badge
                    className="text-white text-[10px]"
                    style={{ backgroundColor: getStatusColor(deal.offerStatus) }}
                  >
                    {getStatusLabel(deal.offerStatus)}
                  </Badge>
                </td>
                <td className="px-3 py-2 text-right whitespace-nowrap">{formatCurrency(deal.purchasePrice)}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <Badge className={cn('text-[10px]', exitBadgeColors[deal.exitStrategy])}>
                    {exitLabels[deal.exitStrategy] ?? deal.exitStrategy}
                  </Badge>
                </td>
                <td className={cn('px-3 py-2 whitespace-nowrap font-medium', getCloseDateAlertColor(deal.projectedCloseDate, deal.actualCloseDate))}>
                  {format(parseISO(deal.projectedCloseDate), 'MMM d, yyyy')}
                </td>
                <td className="px-3 py-2 text-right whitespace-nowrap">
                  <span className={cn(deal.daysInCurrentStatus > 30 ? 'text-red-600 font-semibold' : '')}>
                    {deal.daysInCurrentStatus}
                  </span>
                  {deal.daysInCurrentStatus > 30 && (
                    <span className="text-red-500 text-xs ml-1">!</span>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-gray-400">
                  No deals found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
