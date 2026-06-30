import React, { useState, useEffect, useRef } from 'react';
import { Clock } from 'lucide-react';

/**
 * Countdown — displays a live countdown to a target ISO date string.
 * Props:
 *   targetDate  — ISO string of the target time
 *   onExpire    — callback when timer hits 0
 *   compact     — show only h:m:s without labels
 *   urgent      — number of seconds to start urgent styling (default 300 = 5min)
 *   className
 */
export default function Countdown({ targetDate, onExpire, compact = false, urgent = 300, className = '' }) {
  const [timeLeft, setTimeLeft] = useState(calculateTime(targetDate));
  const [tick, setTick] = useState(false);
  const expiredRef = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const t = calculateTime(targetDate);
      setTimeLeft(t);
      setTick((v) => !v); // trigger animation
      if (t.total <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpire?.();
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate, onExpire]);

  const isUrgent = timeLeft.total > 0 && timeLeft.total <= urgent;
  const isExpired = timeLeft.total <= 0;

  if (isExpired) {
    return (
      <span className={['inline-flex items-center gap-1 text-red-500 font-mono text-sm font-medium', className].join(' ')}>
        <Clock size={14} />
        Expired
      </span>
    );
  }

  if (compact) {
    const str = [
      timeLeft.hours > 0 ? String(timeLeft.hours).padStart(2, '0') : null,
      String(timeLeft.minutes).padStart(2, '0'),
      String(timeLeft.seconds).padStart(2, '0'),
    ].filter(Boolean).join(':');

    return (
      <span
        className={[
          'inline-flex items-center gap-1.5 font-mono font-semibold',
          isUrgent ? 'text-red-500 animate-pulse-soft' : 'text-[#4A3728]',
          className,
        ].join(' ')}
      >
        <Clock size={13} className="opacity-70" />
        {str}
      </span>
    );
  }

  // Full display
  const segments = [];
  if (timeLeft.days > 0) segments.push({ value: timeLeft.days, label: 'days' });
  if (timeLeft.hours > 0 || timeLeft.days > 0) segments.push({ value: timeLeft.hours, label: 'hrs' });
  segments.push({ value: timeLeft.minutes, label: 'min' });
  segments.push({ value: timeLeft.seconds, label: 'sec' });

  return (
    <div className={['inline-flex items-center gap-2', className].join(' ')}>
      {segments.map(({ value, label }) => (
        <div key={label} className="flex flex-col items-center">
          <span
            key={`${label}-${value}`}
            className={[
              'font-mono text-xl font-bold leading-none px-2 py-1 rounded-lg min-w-[44px] text-center',
              isUrgent
                ? 'bg-red-50 text-red-600 countdown-tick'
                : 'bg-[#F2EDE4] text-[#2C2420]',
            ].join(' ')}
          >
            {String(value).padStart(2, '0')}
          </span>
          <span className="text-[10px] text-[#A08060] uppercase tracking-wider mt-0.5">{label}</span>
        </div>
      ))}
    </div>
  );
}

function calculateTime(targetDate) {
  const total = Math.max(0, new Date(targetDate) - new Date());
  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours   = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days    = Math.floor(total / (1000 * 60 * 60 * 24));
  return { total, seconds, minutes, hours, days };
}
