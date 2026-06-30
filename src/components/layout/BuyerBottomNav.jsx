import React from 'react';
import { Bookmark, Gavel, Home, Sparkles, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const ITEMS = [
  { to: '/home', label: 'Home', icon: Home, end: true },
  { to: '/drops', label: 'Drops', icon: Sparkles },
  { to: '/auctions', label: 'Auctions', icon: Gavel },
  { to: '/home?saved=true', label: 'Saved', icon: Bookmark },
  { to: '/credit-score', label: 'Profile', icon: User },
];

export default function BuyerBottomNav() {
  return (
    <nav className="buyer-bottom-nav fixed inset-x-0 bottom-0 z-50 border-t border-[#E8DFD0] bg-[#FAF7F2]/95 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_30px_rgba(44,36,32,0.08)] backdrop-blur-xl md:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around">
        {ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={label} to={to} end={end} className={({ isActive }) => [
            'flex min-w-[58px] flex-col items-center gap-1 rounded-xl px-2 py-1 text-[10px] font-semibold transition-colors',
            isActive ? 'text-[#4A3728]' : 'text-[#9A877A]',
          ].join(' ')}>
            {({ isActive }) => <><Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} /><span>{label}</span></>}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
