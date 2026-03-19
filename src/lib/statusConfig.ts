import { StatusConfig, DealStatus } from './types';

export const STATUS_CONFIG: StatusConfig[] = [
  { name: 'offerSent', label: 'Offer Sent', probability: 0.05, avgDaysToClose: 150, color: '#94A3B8', order: 1 },
  { name: 'inNegotiation', label: 'In Negotiation', probability: 0.10, avgDaysToClose: 130, color: '#60A5FA', order: 2 },
  { name: 'accepted', label: 'Accepted', probability: 0.15, avgDaysToClose: 120, color: '#818CF8', order: 3 },
  { name: 'underContract', label: 'Under Contract', probability: 0.35, avgDaysToClose: 90, color: '#A78BFA', order: 4 },
  { name: 'dueDiligence', label: 'Due Diligence', probability: 0.50, avgDaysToClose: 60, color: '#C084FC', order: 5 },
  { name: 'financingApproved', label: 'Financing Approved', probability: 0.65, avgDaysToClose: 30, color: '#F59E0B', order: 6 },
  { name: 'finalWalkthrough', label: 'Final Walkthrough', probability: 0.85, avgDaysToClose: 15, color: '#10B981', order: 7 },
  { name: 'acquired', label: 'Acquired', probability: 0.95, avgDaysToClose: 0, color: '#22C55E', order: 8 },
];

export function getStatusConfig(status: DealStatus): StatusConfig | undefined {
  return STATUS_CONFIG.find(s => s.name === status);
}

export function getStatusLabel(status: DealStatus): string {
  return getStatusConfig(status)?.label ?? status;
}

export function getStatusColor(status: DealStatus): string {
  return getStatusConfig(status)?.color ?? '#94A3B8';
}
