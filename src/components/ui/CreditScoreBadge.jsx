import React from 'react';
import { getCreditLevel } from '../../utils/mvpLogic';
import { Star, TrendingUp } from 'lucide-react';

/**
 * CreditScoreBadge
 * Props:
 *   score     — numeric credit score (0–1000)
 *   size      — 'sm' | 'md' | 'lg'
 *   showLabel — show "Credit Score" label
 *   compact   — chip mode (score only)
 */
export default function CreditScoreBadge({ score = 0, size = 'md', showLabel = false, compact = false }) {
  const level = getCreditLevel(score);

  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold cursor-default"
        style={{ backgroundColor: level.bg, color: level.color }}
        title={`Credit Score: ${score} — ${level.level}`}
      >
        <Star size={11} fill="currentColor" />
        {score}
      </span>
    );
  }

  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm';
  const scoreSize = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-4xl' : 'text-2xl';

  return (
    <div
      className={['inline-flex flex-col items-center px-4 py-3 rounded-2xl border gap-1', textSize].join(' ')}
      style={{ backgroundColor: level.bg, borderColor: level.color + '40', color: level.color }}
    >
      {showLabel && (
        <span className="text-xs uppercase tracking-widest opacity-60 font-medium">Credit Score</span>
      )}
      <div className="flex items-end gap-1.5">
        <span className={['font-bold font-mono leading-none', scoreSize].join(' ')}>{score}</span>
        <span className="text-xs opacity-60 mb-0.5">/ 1000</span>
      </div>
      <span
        className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
        style={{ backgroundColor: level.color + '20' }}
      >
        <TrendingUp size={10} />
        {level.level}
      </span>
    </div>
  );
}
