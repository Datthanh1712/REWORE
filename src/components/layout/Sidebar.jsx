import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Archive, Zap, Gavel, ShoppingBag, ChevronRight,
} from 'lucide-react';

const MENU_ITEMS = [
  { to: '/seller',           icon: LayoutDashboard, label: 'Dashboard',   exact: true },
  { to: '/seller/products',  icon: Package,         label: 'Products' },
  { to: '/seller/inventory', icon: Archive,          label: 'Inventory' },
  { to: '/seller/drops',     icon: Zap,             label: 'Drops' },
  { to: '/seller/auctions',  icon: Gavel,           label: 'Auctions' },
  { to: '/seller/orders',    icon: ShoppingBag,     label: 'Orders' },
];

export default function Sidebar({ isOpen = false, onClose }) {
  const navigate = useNavigate();

  return (
    <aside
      className={[
        'fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0',
        isOpen ? 'translate-x-0' : '-translate-x-full',
      ].join(' ')}
      style={{ background: '#1A1410', borderRight: '1px solid #2C2420' }}
    >
      {/* Logo */}
      <div className="flex flex-col items-start px-6 pt-7 pb-6 border-b border-[#2C2420]">
        <span
          className="rewore-logo text-xl tracking-widest cursor-pointer text-[#FAF7F2]"
          onClick={() => { navigate('/seller'); onClose?.(); }}
        >
          REWORE
        </span>
        <span className="text-[10px] uppercase tracking-widest text-[#7A5C3E] mt-1 font-medium">
          Seller Dashboard
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
        {MENU_ITEMS.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            onClick={onClose}
            className={({ isActive }) => [
              'flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-150',
              isActive
                ? 'bg-[#4A3728] text-[#FAF7F2]'
                : 'text-[#A08060] hover:text-[#FAF7F2] hover:bg-[#2C2420]',
            ].join(' ')}
          >
            {({ isActive }) => (
              <>
                <Icon size={17} className={isActive ? 'text-[#E8C97A]' : ''} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight size={14} className="opacity-50" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Shop info footer */}
      <div className="px-4 py-5 border-t border-[#2C2420]">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#2C2420]">
          <div className="w-8 h-8 rounded-lg bg-[#4A3728] flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-[#E8C97A]">TV</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#FAF7F2] truncate">ThreadsVault</p>
            <p className="text-[10px] text-[#7A5C3E]">342 sales / 4.98</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
