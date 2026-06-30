import React from 'react';

const STATUS_MAP = {
  available:    { label: 'Available',    bg: '#EDF7F1', color: '#4A7C59' },
  coming_soon:  { label: 'Coming Soon',  bg: '#FBF5E6', color: '#C9A84C' },
  holding:      { label: 'On Hold',      bg: '#FFF7ED', color: '#C4714A' },
  sold:         { label: 'Sold',         bg: '#F3F4F6', color: '#6B7280' },
  auctioning:   { label: 'Live Auction', bg: '#FEF2F2', color: '#DC2626' },
  upcoming:     { label: 'Upcoming',     bg: '#EEF4F8', color: '#6B8CA0' },
  live:         { label: '● Live',       bg: '#FEF2F2', color: '#DC2626' },
  ended:        { label: 'Ended',        bg: '#F3F4F6', color: '#6B7280' },
};

export default function StatusBadge({ status, className = '' }) {
  const config = STATUS_MAP[status] || { label: status, bg: '#F3F4F6', color: '#6B7280' };
  const isLive = status === 'live' || status === 'auctioning';

  return (
    <span
      className={[
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold',
        isLive ? 'animate-pulse-soft' : '',
        className,
      ].join(' ')}
      style={{ backgroundColor: config.bg, color: config.color }}
    >
      {isLive && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-red-500"
          style={{ animation: 'pulse-soft 1.2s ease-in-out infinite' }}
        />
      )}
      {config.label}
    </span>
  );
}
