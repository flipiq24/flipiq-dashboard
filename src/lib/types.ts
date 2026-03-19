export interface ActivityRecord {
  tenant: string;
  user: string;
  date: string;
  dailyCheckIn: number;
  calls: number;
  texts: number;
  emails: number;
  newRelationships: number;
  upgradedRelationships: number;
  offersSent: number;
  inNegotiation: number;
  accepted: number;
  acquired: number;
  timeSpent: number;
}

export type DealStatus =
  | 'offerSent'
  | 'inNegotiation'
  | 'accepted'
  | 'underContract'
  | 'dueDiligence'
  | 'financingApproved'
  | 'finalWalkthrough'
  | 'acquired'
  | 'dead';

export type ExitStrategy = 'flip' | 'wholesale' | 'buyAndHold';

export interface DealRecord {
  id: string;
  tenant: string;
  user: string;
  propertyAddress: string;
  offerStatus: DealStatus;
  purchasePrice: number;
  projectedCloseDate: string;
  actualCloseDate: string | null;
  daysInCurrentStatus: number;
  exitStrategy: ExitStrategy;
  createdAt: string;
}

export interface StatusConfig {
  name: DealStatus;
  label: string;
  probability: number;
  avgDaysToClose: number;
  color: string;
  order: number;
}

export interface UserSummary {
  tenant: string;
  user: string;
  calls: number;
  texts: number;
  emails: number;
  newRelationships: number;
  upgradedRelationships: number;
  offersSent: number;
  inNegotiation: number;
  accepted: number;
  acquired: number;
  totalActions: number;
  timeSpent: number;
}
