'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback, useMemo } from 'react';
import { format, subDays } from 'date-fns';

interface GlobalFiltersProps {
  tenants: string[];
  users: string[];
}

export default function GlobalFilters({ tenants, users }: GlobalFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedTenants = searchParams.get('tenants')?.split(',').filter(Boolean) ?? [];
  const selectedUsers = searchParams.get('users')?.split(',').filter(Boolean) ?? [];
  const startDate = searchParams.get('startDate') ?? format(subDays(new Date(), 30), 'yyyy-MM-dd');
  const endDate = searchParams.get('endDate') ?? format(new Date(), 'yyyy-MM-dd');

  const updateParams = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  const filteredUsers = useMemo(() => {
    if (!selectedTenants.length) return users;
    return users;
  }, [selectedTenants, users]);

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-white p-3">
      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-gray-500 uppercase">From</label>
        <input
          type="date"
          value={startDate}
          onChange={e => updateParams({ startDate: e.target.value })}
          className="rounded border px-2 py-1 text-sm"
        />
      </div>
      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-gray-500 uppercase">To</label>
        <input
          type="date"
          value={endDate}
          onChange={e => updateParams({ endDate: e.target.value })}
          className="rounded border px-2 py-1 text-sm"
        />
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-gray-500 uppercase">Tenant</label>
        <select
          multiple
          value={selectedTenants}
          onChange={e => {
            const vals = Array.from(e.target.selectedOptions, o => o.value);
            updateParams({ tenants: vals.join(',') });
          }}
          className="rounded border px-2 py-1 text-sm min-w-[140px] h-8"
        >
          {tenants.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-gray-500 uppercase">User</label>
        <select
          multiple
          value={selectedUsers}
          onChange={e => {
            const vals = Array.from(e.target.selectedOptions, o => o.value);
            updateParams({ users: vals.join(',') });
          }}
          className="rounded border px-2 py-1 text-sm min-w-[140px] h-8"
        >
          {filteredUsers.map(u => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
      </div>

      {(selectedTenants.length > 0 || selectedUsers.length > 0) && (
        <button
          onClick={() => updateParams({ tenants: '', users: '' })}
          className="text-xs text-blue-600 hover:underline"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
