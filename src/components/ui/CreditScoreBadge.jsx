import React from 'react';
import { Star, TrendingUp } from 'lucide-react';
import { getCreditLevel } from '../../utils/mvpLogic';

export default function CreditScoreBadge({ score = 0, size = 'md', showLabel = false, compact = false }) {
  const normalizedScore = Math.max(0, Math.min(100, Number(score) || 0));
  const level = getCreditLevel(normalizedScore);

  if (compact) {
    return (
      <span
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
        style={{ backgroundColor: level.bg, color: level.color }}
        title={`Credit Score: ${normalizedScore} - ${level.level}`}
      >
        <Star size={11} fill="currentColor" />
        {normalizedScore}
      </span>
    );
  }

  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm';
  const scoreSize = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-4xl' : 'text-2xl';

  return (
    <div
      className={['inline-flex flex-col items-center gap-1 rounded-2xl border px-4 py-3', textSize].join(' ')}
      style={{ backgroundColor: level.bg, borderColor: `${level.color}40`, color: level.color }}
    >
      {showLabel && (
        <span className="text-xs font-medium uppercase tracking-widest opacity-65">Credit Score</span>
      )}
      <div className="flex items-end gap-1.5">
        <span className={['font-mono font-bold leading-none', scoreSize].join(' ')}>{normalizedScore}</span>
        <span className="mb-0.5 text-xs opacity-65">/ 100</span>
      </div>
      <span
        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold"
        style={{ backgroundColor: `${level.color}20` }}
      >
        <TrendingUp size={10} />
        {level.level}
      </span>
    </div>
  );
}
