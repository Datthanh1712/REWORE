import React from 'react';

const variants = {
  primary: 'bg-[#4A3728] text-white shadow-sm hover:bg-[#34271F] hover:shadow-md active:scale-[0.98]',
  secondary: 'bg-white text-[#4A3728] border border-[#D4C5B0] hover:bg-[#F5F1EB] active:scale-[0.98]',
  outline: 'bg-transparent text-[#4A3728] border-2 border-[#4A3728] hover:bg-[#4A3728] hover:text-[#FAF7F2] active:scale-95',
  ghost: 'bg-transparent text-[#654E3C] hover:bg-[#F2EDE4] active:scale-[0.98]',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:scale-95',
  gold: 'bg-[#C9A84C] text-[#2C2420] hover:bg-[#E8C97A] active:scale-95',
  muted: 'bg-[#E8DFD0] text-[#7A5C3E] hover:bg-[#D4C5B0] active:scale-95',
};

const sizes = {
  xs: 'px-2.5 py-1 text-xs rounded-md',
  sm: 'min-h-9 px-3.5 py-1.5 text-sm rounded-lg',
  md: 'min-h-11 px-5 py-2.5 text-sm rounded-xl',
  lg: 'min-h-12 px-7 py-3 text-base rounded-xl',
  xl: 'px-9 py-4 text-base rounded-2xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  icon,
  iconRight,
  disabled,
  ...props
}) {
  return (
    <button
      className={[
        'inline-flex items-center justify-center gap-2 font-semibold font-sans transition-all duration-150',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        (disabled || loading) ? 'opacity-50 cursor-not-allowed pointer-events-none' : 'cursor-pointer',
        className,
      ].join(' ')}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : icon ? (
        <span className="flex-shrink-0">{icon}</span>
      ) : null}
      {children}
      {iconRight && !loading && <span className="flex-shrink-0">{iconRight}</span>}
    </button>
  );
}
