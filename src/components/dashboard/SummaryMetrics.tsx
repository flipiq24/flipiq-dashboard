'use client';

import { Card, CardContent } from '@/components/ui/card';
import { formatNumber } from '@/lib/utils';
import {
  Phone, MessageSquare, Mail, HandshakeIcon,
  TrendingUp, Send, Scale, CheckCircle, Trophy,
} from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}

function MetricCard({ label, value, icon, color }: MetricCardProps) {
  return (
    <Card className="flex-1 min-w-[130px]">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold">{formatNumber(value)}</p>
            <p className="text-xs text-gray-500 mt-1">{label}</p>
          </div>
          <div className={`rounded-lg p-2 ${color}`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface SummaryMetricsProps {
  totals: {
    calls: number;
    texts: number;
    emails: number;
    offersSent: number;
    newRelationships: number;
    upgradedRelationships: number;
    inNegotiation: number;
    accepted: number;
    acquired: number;
  };
}

export default function SummaryMetrics({ totals }: SummaryMetricsProps) {
  const metrics: MetricCardProps[] = [
    { label: 'Total Calls', value: totals.calls, icon: <Phone size={18} className="text-blue-600" />, color: 'bg-blue-50' },
    { label: 'Total Texts', value: totals.texts, icon: <MessageSquare size={18} className="text-green-600" />, color: 'bg-green-50' },
    { label: 'Total Emails', value: totals.emails, icon: <Mail size={18} className="text-purple-600" />, color: 'bg-purple-50' },
    { label: 'Offers Sent', value: totals.offersSent, icon: <Send size={18} className="text-orange-600" />, color: 'bg-orange-50' },
    { label: 'New Relationships', value: totals.newRelationships, icon: <HandshakeIcon size={18} className="text-cyan-600" />, color: 'bg-cyan-50' },
    { label: 'Upgraded Rels', value: totals.upgradedRelationships, icon: <TrendingUp size={18} className="text-indigo-600" />, color: 'bg-indigo-50' },
    { label: 'In Negotiation', value: totals.inNegotiation, icon: <Scale size={18} className="text-amber-600" />, color: 'bg-amber-50' },
    { label: 'Accepted', value: totals.accepted, icon: <CheckCircle size={18} className="text-emerald-600" />, color: 'bg-emerald-50' },
    { label: 'Acquired', value: totals.acquired, icon: <Trophy size={18} className="text-yellow-600" />, color: 'bg-yellow-50' },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 lg:grid-cols-5 xl:grid-cols-9">
      {metrics.map(m => (
        <MetricCard key={m.label} {...m} />
      ))}
    </div>
  );
}
