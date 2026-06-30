import React from 'react';

const variants = {
  default: 'bg-[#E8DFD0] text-[#7A5C3E]',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-blue-100 text-blue-800',
  gold: 'bg-[#FBF5E6] text-[#C9A84C]',
  dark: 'bg-[#2C2420] text-[#FAF7F2]',
  live: 'bg-red-600 text-white',
};

export default function Badge({ children, variant = 'default', className = '', dot = false }) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full tracking-wide uppercase',
        variants[variant] || variants.default,
        className,
      ].join(' ')}
    >
      {dot && (
        <span
          className={[
            'w-1.5 h-1.5 rounded-full',
            variant === 'live' ? 'bg-white animate-pulse' : 'bg-current opacity-70',
          ].join(' ')}
        />
      )}
      {children}
    </span>
  );
}
