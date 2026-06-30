import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Bell, Bookmark, User, Store, Menu, X } from 'lucide-react';
import { getCreditLevel } from '../../utils/mvpLogic';
import { getUserById } from '../../utils/storage';
import Button from '../ui/Button';

const DEMO_BUYER_ID = 'user_001';

const NAV_LINKS = [
  { to: '/home',     label: 'Home' },
  { to: '/drops',    label: 'Drops' },
  { to: '/auctions', label: 'Auctions' },
  { to: '/shops',    label: 'Shops' },
];

function CreditChip() {
  const user = getUserById(DEMO_BUYER_ID);
  const score = user?.creditScore ?? 100;
  const level = getCreditLevel(score);
  return (
    <Link
      to="/credit-score"
      className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-opacity hover:opacity-80"
      style={{ backgroundColor: level.bg, color: level.color }}
      title="View your credit score"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
      Score {score} · {level.level}
    </Link>
  );
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/home?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E8DFD0] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-4 h-16">
          {/* Logo */}
          <Link to="/home" className="flex-shrink-0 rewore-logo text-xl tracking-widest select-none">
            REWORE
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 ml-4">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => [
                  'px-3 py-1.5 text-sm font-medium rounded-lg transition-colors',
                  isActive
                    ? 'text-[#4A3728] bg-[#F2EDE4]'
                    : 'text-[#7A5C3E] hover:text-[#4A3728] hover:bg-[#F7F4F0]',
                ].join(' ')}
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Search */}
          <div className="hidden sm:flex flex-1 max-w-md mx-4 relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A08060]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              placeholder="Search vintage pieces, shops, styles..."
              className="input-base pl-9 pr-4 text-sm h-9"
            />
          </div>

          {/* Right */}
          <div className="ml-auto flex items-center gap-2">
            {/* Live credit score chip */}
            <CreditChip />

            <button className="p-2 rounded-xl text-[#A08060] hover:bg-[#F2EDE4] hover:text-[#4A3728] transition-colors relative">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button className="p-2 rounded-xl text-[#A08060] hover:bg-[#F2EDE4] hover:text-[#4A3728] transition-colors">
              <Bookmark size={18} />
            </button>
            <Link to="/credit-score" className="p-2 rounded-xl text-[#A08060] hover:bg-[#F2EDE4] hover:text-[#4A3728] transition-colors">
              <User size={18} />
            </Link>

            <Button
              variant="primary"
              size="sm"
              icon={<Store size={14} />}
              className="!hidden sm:!inline-flex ml-1"
              onClick={() => navigate('/seller')}
            >
              Open a Shop
            </Button>

            <button
              className="sm:hidden p-2 rounded-xl text-[#4A3728] hover:bg-[#F2EDE4]"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="sm:hidden border-t border-[#E8DFD0] py-3 space-y-1 animate-fade-in">
            <div className="relative mb-3">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A08060]" />
              <input type="text" placeholder="Search..." className="input-base pl-9 text-sm h-9" />
            </div>
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => [
                  'block px-4 py-2.5 text-sm font-medium rounded-lg transition-colors',
                  isActive ? 'bg-[#F2EDE4] text-[#4A3728]' : 'text-[#7A5C3E] hover:bg-[#F7F4F0]',
                ].join(' ')}
              >
                {label}
              </NavLink>
            ))}
            <div className="pt-2 flex items-center justify-between px-4">
              <CreditChip />
              <Button variant="primary" size="sm" icon={<Store size={13} />} onClick={() => navigate('/seller')}>
                Open a Shop
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
