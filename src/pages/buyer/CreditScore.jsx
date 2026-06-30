import React from 'react';
import CreditScoreBadge from '../../components/ui/CreditScoreBadge';
import Card, { CardHeader, CardTitle } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { getCreditLevel, CREDIT_LEVELS } from '../../utils/mvpLogic';
import { getUserById } from '../../utils/storage';
import { TrendingUp, TrendingDown, Star, ShieldCheck, AlertCircle, Info } from 'lucide-react';

const DEMO_USER_ID = 'user_001';

const TIPS = [
  { icon: ShieldCheck, title: 'Complete purchases on time', points: '+20', desc: 'Confirm orders before your hold expires.' },
  { icon: Star, title: 'Leave genuine reviews', points: '+5', desc: 'Help the community make informed decisions.' },
  { icon: AlertCircle, title: 'Avoid cancelling holds', points: '−15 to −25', desc: 'Releasing holds repeatedly hurts your score.' },
  { icon: TrendingUp, title: 'Win and pay auctions immediately', points: '+20', desc: 'Fast payment after winning improves trust.' },
];

export default function CreditScore() {
  const user = getUserById(DEMO_USER_ID);
  if (!user) return null;

  const { creditScore, name, creditHistory = [], stats } = user;
  const level = getCreditLevel(creditScore);
  const pct = Math.round((creditScore / 1000) * 100);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 animate-fade-in">
      <h1 className="font-serif text-4xl font-bold text-[#2C2420] mb-2">Credit Score</h1>
      <p className="text-[#A08060] mb-8">Your trust score on REWORE. Earn points for good behaviour.</p>

      {/* Score card */}
      <div
        className="rounded-3xl p-8 mb-8 border relative overflow-hidden"
        style={{ backgroundColor: level.bg, borderColor: level.color + '40' }}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'radial-gradient(circle at 80% 50%, currentColor 0%, transparent 50%)',
          color: level.color,
        }} />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-8">
          <CreditScoreBadge score={creditScore} size="lg" showLabel />
          <div className="flex-1">
            <p className="text-lg font-semibold" style={{ color: level.color }}>{name}</p>
            <p className="text-sm opacity-70 mt-0.5" style={{ color: level.color }}>Member since 2025</p>
            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1" style={{ color: level.color }}>
                <span>0</span>
                <span>1000</span>
              </div>
              <div className="h-2 bg-white/40 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${pct}%`, backgroundColor: level.color }}
                />
              </div>
              <div className="mt-2 text-xs" style={{ color: level.color }}>
                {creditScore >= 850 ? '🏆 Top tier buyer' : `${850 - creditScore} points to Elite`}
              </div>
            </div>
          </div>
          {/* Level breakdown */}
          <div className="hidden lg:flex flex-col gap-1.5">
            {CREDIT_LEVELS.slice(0, -1).map((l) => (
              <div key={l.level} className="flex items-center gap-2 text-xs">
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: creditScore >= l.min ? l.color : '#E8DFD0' }}
                />
                <span style={{ color: creditScore >= l.min ? l.color : '#A08060' }}>{l.level} ({l.min}+)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Purchases', value: stats.totalPurchases },
            { label: 'Successful Holds', value: stats.successfulHolds },
            { label: 'Late Payments', value: stats.latePayments },
            { label: 'Disputes', value: stats.disputesOpened },
          ].map(({ label, value }) => (
            <Card key={label} className="text-center">
              <p className="text-2xl font-bold font-mono text-[#4A3728]">{value}</p>
              <p className="text-xs text-[#A08060] mt-1">{label}</p>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* History */}
        <Card>
          <CardHeader>
            <CardTitle>Score History</CardTitle>
            <span className="text-xs text-[#A08060]">{creditHistory.length} events</span>
          </CardHeader>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {[...creditHistory].reverse().map((entry, i) => (
              <div key={i} className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  {entry.points > 0
                    ? <TrendingUp size={14} className="text-green-600 mt-0.5 flex-shrink-0" />
                    : <TrendingDown size={14} className="text-red-500 mt-0.5 flex-shrink-0" />
                  }
                  <div>
                    <p className="text-sm text-[#2C2420]">{entry.reason}</p>
                    <p className="text-[11px] text-[#A08060]">{entry.date}</p>
                  </div>
                </div>
                <span className={['text-sm font-bold font-mono flex-shrink-0', entry.points > 0 ? 'text-green-600' : 'text-red-500'].join(' ')}>
                  {entry.points > 0 ? '+' : ''}{entry.points}
                </span>
              </div>
            ))}
            {creditHistory.length === 0 && (
              <p className="text-sm text-[#A08060] text-center py-4">No history yet.</p>
            )}
          </div>
        </Card>

        {/* How to improve */}
        <Card>
          <CardHeader>
            <CardTitle>How to Improve</CardTitle>
            <Info size={15} className="text-[#A08060]" />
          </CardHeader>
          <div className="space-y-4">
            {TIPS.map(({ icon: Icon, title, points, desc }) => (
              <div key={title} className="flex gap-3">
                <div className="w-8 h-8 bg-[#F2EDE4] rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon size={15} className="text-[#7A5C3E]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-[#2C2420]">{title}</p>
                    <span className={['text-xs font-bold font-mono', points.startsWith('+') ? 'text-green-600' : 'text-red-500'].join(' ')}>
                      {points}
                    </span>
                  </div>
                  <p className="text-xs text-[#A08060] mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
