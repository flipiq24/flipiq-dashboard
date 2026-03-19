import { ActivityRecord, DealRecord, DealStatus } from './types';

const DATA_MODE = process.env.NEXT_PUBLIC_DATA_MODE || 'static';

async function loadStaticActivities(): Promise<ActivityRecord[]> {
  const data = await import('@/data/activities.json');
  return data.default as ActivityRecord[];
}

async function loadStaticDeals(): Promise<DealRecord[]> {
  const data = await import('@/data/deals.json');
  return data.default as DealRecord[];
}

export async function fetchActivities(params?: {
  tenantId?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}): Promise<ActivityRecord[]> {
  if (DATA_MODE === 'static') {
    const all = await loadStaticActivities();
    return all.filter(r => {
      if (params?.tenantId && r.tenant !== params.tenantId) return false;
      if (params?.userId && r.user !== params.userId) return false;
      if (params?.startDate && r.date < params.startDate) return false;
      if (params?.endDate && r.date > params.endDate) return false;
      return true;
    });
  }

  const url = new URL(`${process.env.NEXT_PUBLIC_FLIPIQ_API_URL}/activities`);
  if (params?.tenantId) url.searchParams.set('tenantId', params.tenantId);
  if (params?.userId) url.searchParams.set('userId', params.userId);
  if (params?.startDate) url.searchParams.set('startDate', params.startDate);
  if (params?.endDate) url.searchParams.set('endDate', params.endDate);
  const res = await fetch(url.toString());
  return res.json();
}

export async function fetchDeals(params?: {
  tenantId?: string;
  userId?: string;
  status?: DealStatus[];
}): Promise<DealRecord[]> {
  if (DATA_MODE === 'static') {
    const all = await loadStaticDeals();
    return all.filter(r => {
      if (params?.tenantId && r.tenant !== params.tenantId) return false;
      if (params?.userId && r.user !== params.userId) return false;
      if (params?.status?.length && !params.status.includes(r.offerStatus)) return false;
      return true;
    });
  }

  const url = new URL(`${process.env.NEXT_PUBLIC_FLIPIQ_API_URL}/deals`);
  if (params?.tenantId) url.searchParams.set('tenantId', params.tenantId);
  if (params?.userId) url.searchParams.set('userId', params.userId);
  if (params?.status?.length) url.searchParams.set('status', params.status.join(','));
  const res = await fetch(url.toString());
  return res.json();
}
