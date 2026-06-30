import React from 'react';
import { AlertCircle, Info, ShieldCheck, Star, TrendingDown, TrendingUp } from 'lucide-react';
import CreditScoreBadge from '../../components/ui/CreditScoreBadge';
import Card, { CardHeader, CardTitle } from '../../components/ui/Card';
import { CREDIT_LEVELS, getCreditLevel, MIN_SCORE_TO_HOLD } from '../../utils/mvpLogic';
import { getUserById } from '../../utils/storage';

const DEMO_USER_ID = 'user_001';

const TIPS = [
  { icon: ShieldCheck, title: 'Complete purchases on time', points: '+2', desc: 'Confirm orders before the hold timer expires.' },
  { icon: Star, title: 'Leave useful reviews', points: '+1', desc: 'Help the community understand item quality and seller care.' },
  { icon: AlertCircle, title: 'Avoid expired holds', points: '-5', desc: 'Cancel only when needed and do not leave sellers waiting.' },
  { icon: TrendingUp, title: 'Pay quickly after auctions', points: '+2', desc: 'Fast follow-through keeps rare-item auctions fair.' },
];

export default function CreditScore() {
  const user = getUserById(DEMO_USER_ID);
  if (!user) return null;

  const { creditScore, name, creditHistory = [], stats } = user;
  const score = Math.max(0, Math.min(100, creditScore ?? 100));
  const level = getCreditLevel(score);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6B8CA0]">Buyer trust</p>
        <h1 className="mt-1 font-serif text-3xl font-bold leading-tight text-[#2C2420] sm:text-4xl">Credit Score</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#7A685D]">
          Demo trust score for holding items, joining queues, and bidding. The MVP uses a simple 0-100 scale.
        </p>
      </div>

      <section
        className="relative mb-6 overflow-hidden rounded-[28px] border p-5 shadow-sm sm:p-7"
        style={{ backgroundColor: level.bg, borderColor: `${level.color}40` }}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
          <CreditScoreBadge score={score} size="lg" showLabel />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-2xl font-bold text-[#2C2420]">{name}</h2>
              <span
                className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
                style={{ backgroundColor: `${level.color}20`, color: level.color }}
              >
                {level.level}
              </span>
            </div>
            <p className="mt-1 text-sm text-[#7A685D]">
              Minimum score for holds, queues, and auctions: <strong>{MIN_SCORE_TO_HOLD}</strong>.
            </p>
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-xs font-semibold text-[#7A685D]">
                <span>0</span>
                <span>100</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-white/70">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${score}%`, backgroundColor: level.color }}
                />
              </div>
              <p className="mt-2 text-xs font-medium" style={{ color: level.color }}>
                {score >= 90 ? 'Top-tier demo buyer' : `${Math.max(0, 90 - score)} points to Excellent`}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-80 lg:grid-cols-1">
            {CREDIT_LEVELS.map((item) => (
              <div key={item.level} className="flex items-center gap-2 rounded-2xl bg-white/55 px-3 py-2 text-xs">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: score >= item.min ? item.color : '#D4C5B0' }} />
                <span className="font-semibold text-[#4A3728]">{item.level}</span>
                <span className="ml-auto text-[#8B7769]">{item.min}+</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Purchases', value: stats.totalPurchases },
            { label: 'Successful holds', value: stats.successfulHolds },
            { label: 'Late payments', value: stats.latePayments },
            { label: 'Disputes', value: stats.disputesOpened },
          ].map(({ label, value }) => (
            <Card key={label} className="text-center">
              <p className="font-mono text-2xl font-bold text-[#4A3728]">{value}</p>
              <p className="mt-1 text-xs text-[#8B7769]">{label}</p>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Score History</CardTitle>
            <span className="text-xs text-[#8B7769]">{creditHistory.length} events</span>
          </CardHeader>
          <div className="max-h-80 space-y-3 overflow-y-auto">
            {[...creditHistory].reverse().map((entry, index) => (
              <div key={`${entry.ts}-${index}`} className="flex items-start justify-between gap-3 rounded-2xl bg-[#FCFAF7] px-3 py-2.5">
                <div className="flex items-start gap-2">
                  {entry.points > 0
                    ? <TrendingUp size={15} className="mt-0.5 flex-none text-green-600" />
                    : <TrendingDown size={15} className="mt-0.5 flex-none text-red-500" />}
                  <div>
                    <p className="text-sm text-[#2C2420]">{entry.reason}</p>
                    <p className="text-[11px] text-[#8B7769]">{entry.date}</p>
                  </div>
                </div>
                <span className={['flex-none font-mono text-sm font-bold', entry.points > 0 ? 'text-green-600' : 'text-red-500'].join(' ')}>
                  {entry.points > 0 ? '+' : ''}{entry.points}
                </span>
              </div>
            ))}
            {creditHistory.length === 0 && <p className="py-8 text-center text-sm text-[#8B7769]">No score events yet.</p>}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How to Improve</CardTitle>
            <Info size={16} className="text-[#8B7769]" />
          </CardHeader>
          <div className="space-y-4">
            {TIPS.map(({ icon: Icon, title, points, desc }) => (
              <div key={title} className="flex gap-3">
                <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-[#F2EDE4] text-[#7A5C3E]">
                  <Icon size={16} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[#2C2420]">{title}</p>
                    <span className={['font-mono text-xs font-bold', points.startsWith('+') ? 'text-green-600' : 'text-red-500'].join(' ')}>
                      {points}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-5 text-[#8B7769]">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
