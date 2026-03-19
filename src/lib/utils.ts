import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ActivityRecord, UserSummary } from './types';
import { format, parseISO, startOfWeek, differenceInDays } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export const TENANT_COLORS: Record<string, string> = {
  'Acquired': '#22C55E',
  'STJ': '#A16207',
  'DBTM': '#3B82F6',
  'Hegemark': '#EF4444',
  'Flip IQ': '#D8B4FE',
  'Dev Command': '#FDE047',
  'Diversified Capital Partners': '#EC4899',
  'Command': '#1D4ED8',
};

export function getTenantColor(tenant: string): string {
  return TENANT_COLORS[tenant] ?? '#6B7280';
}

export function aggregateByUser(records: ActivityRecord[]): UserSummary[] {
  const map = new Map<string, UserSummary>();

  for (const r of records) {
    const key = `${r.tenant}|${r.user}`;
    const existing = map.get(key);
    if (existing) {
      existing.calls += r.calls;
      existing.texts += r.texts;
      existing.emails += r.emails;
      existing.newRelationships += r.newRelationships;
      existing.upgradedRelationships += r.upgradedRelationships;
      existing.offersSent += r.offersSent;
      existing.inNegotiation += r.inNegotiation;
      existing.accepted += r.accepted;
      existing.acquired += r.acquired;
      existing.timeSpent += r.timeSpent;
      existing.totalActions =
        existing.calls + existing.texts + existing.emails +
        existing.newRelationships + existing.upgradedRelationships +
        existing.offersSent + existing.inNegotiation +
        existing.accepted + existing.acquired;
    } else {
      const totalActions =
        r.calls + r.texts + r.emails +
        r.newRelationships + r.upgradedRelationships +
        r.offersSent + r.inNegotiation +
        r.accepted + r.acquired;
      map.set(key, {
        tenant: r.tenant,
        user: r.user,
        calls: r.calls,
        texts: r.texts,
        emails: r.emails,
        newRelationships: r.newRelationships,
        upgradedRelationships: r.upgradedRelationships,
        offersSent: r.offersSent,
        inNegotiation: r.inNegotiation,
        accepted: r.accepted,
        acquired: r.acquired,
        totalActions,
        timeSpent: r.timeSpent,
      });
    }
  }

  return Array.from(map.values());
}

export function aggregateTotals(records: ActivityRecord[]) {
  return records.reduce(
    (acc, r) => ({
      calls: acc.calls + r.calls,
      texts: acc.texts + r.texts,
      emails: acc.emails + r.emails,
      newRelationships: acc.newRelationships + r.newRelationships,
      upgradedRelationships: acc.upgradedRelationships + r.upgradedRelationships,
      offersSent: acc.offersSent + r.offersSent,
      inNegotiation: acc.inNegotiation + r.inNegotiation,
      accepted: acc.accepted + r.accepted,
      acquired: acc.acquired + r.acquired,
      timeSpent: acc.timeSpent + r.timeSpent,
    }),
    {
      calls: 0, texts: 0, emails: 0,
      newRelationships: 0, upgradedRelationships: 0,
      offersSent: 0, inNegotiation: 0,
      accepted: 0, acquired: 0, timeSpent: 0,
    }
  );
}

export interface WeeklyTenantData {
  week: string;
  weekLabel: string;
  [tenant: string]: number | string;
}

export function aggregateWeeklyByTenant(
  records: ActivityRecord[],
  field: keyof ActivityRecord
): WeeklyTenantData[] {
  const weekMap = new Map<string, Record<string, number>>();

  for (const r of records) {
    const weekStart = startOfWeek(parseISO(r.date), { weekStartsOn: 1 });
    const weekKey = format(weekStart, 'yyyy-MM-dd');
    if (!weekMap.has(weekKey)) weekMap.set(weekKey, {});
    const tenantData = weekMap.get(weekKey)!;
    tenantData[r.tenant] = (tenantData[r.tenant] || 0) + (r[field] as number);
  }

  return Array.from(weekMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekKey, tenants]) => ({
      week: weekKey,
      weekLabel: format(parseISO(weekKey), 'MMM d, yyyy'),
      ...tenants,
    }));
}

export function getUniqueTenants(records: ActivityRecord[]): string[] {
  return [...new Set(records.map(r => r.tenant))].sort();
}

export function getUniqueUsers(records: ActivityRecord[], tenant?: string): string[] {
  const filtered = tenant ? records.filter(r => r.tenant === tenant) : records;
  return [...new Set(filtered.map(r => r.user))].sort();
}

export function filterRecords(
  records: ActivityRecord[],
  filters: {
    tenants?: string[];
    users?: string[];
    startDate?: string;
    endDate?: string;
  }
): ActivityRecord[] {
  return records.filter(r => {
    if (filters.tenants?.length && !filters.tenants.includes(r.tenant)) return false;
    if (filters.users?.length && !filters.users.includes(r.user)) return false;
    if (filters.startDate && r.date < filters.startDate) return false;
    if (filters.endDate && r.date > filters.endDate) return false;
    return true;
  });
}

export function getCloseDateAlertColor(projectedCloseDate: string, actualCloseDate: string | null): string {
  if (actualCloseDate) return 'text-green-600';
  const today = new Date();
  const projected = parseISO(projectedCloseDate);
  const daysOverdue = differenceInDays(today, projected);
  if (daysOverdue <= 0) return 'text-green-600';
  if (daysOverdue <= 7) return 'text-yellow-600';
  if (daysOverdue <= 30) return 'text-orange-500';
  return 'text-red-600';
}

export function exportToCsv(data: UserSummary[], filename: string) {
  const headers = [
    'Tenant', 'User', 'Calls', 'Texts', 'Emails',
    'New Relationships', 'Upgraded Relationships', 'Offers Sent',
    'In Negotiation', 'Accepted', 'Acquired', 'Total Actions',
  ];
  const rows = data.map(d => [
    d.tenant, d.user, d.calls, d.texts, d.emails,
    d.newRelationships, d.upgradedRelationships, d.offersSent,
    d.inNegotiation, d.accepted, d.acquired, d.totalActions,
  ]);
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
