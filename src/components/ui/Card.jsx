import React from 'react';

export default function Card({ children, className = '', hover = false, padding = true, onClick }) {
  return (
    <div
      onClick={onClick}
      className={[
        'bg-white rounded-2xl border border-[#E3DACE]',
        padding ? 'p-5' : '',
        hover ? 'card-hover cursor-pointer' : '',
        'shadow-[0_8px_26px_rgba(55,43,35,0.055)]',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={['flex items-center justify-between mb-4', className].join(' ')}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={['text-base font-semibold text-[#2C2420]', className].join(' ')}>
      {children}
    </h3>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={['mt-4 pt-4 border-t border-[#F2EDE4] flex items-center justify-between', className].join(' ')}>
      {children}
    </div>
  );
}
