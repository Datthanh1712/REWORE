import React, { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Home, Menu, Plus, Search, X } from 'lucide-react';
import Sidebar from './Sidebar';
import Button from '../ui/Button';
import { setDemoRole } from '../../utils/storage';

const PAGE_TITLES = {
  '/seller': 'Dashboard',
  '/seller/products': 'Products',
  '/seller/products/add': 'Add Product',
  '/seller/inventory': 'Inventory',
  '/seller/drops': 'Drops',
  '/seller/auctions': 'Auctions',
  '/seller/orders': 'Orders',
};

export default function SellerLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pageTitle = PAGE_TITLES[location.pathname] || 'Seller Panel';

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const goLanding = () => {
    setDemoRole('buyer');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F8F3EA] lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close seller menu"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-20 border-b border-[#E8DFD0] bg-white shadow-sm">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              className="rounded-xl p-2 text-[#7A5C3E] hover:bg-[#F2EDE4] lg:hidden"
              onClick={() => setSidebarOpen((value) => !value)}
              aria-label="Toggle seller menu"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <h1 className="min-w-0 truncate text-lg font-bold text-[#2C2420]">{pageTitle}</h1>

            <div className="relative mx-4 hidden max-w-sm flex-1 md:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A08060]" />
              <input
                type="text"
                placeholder="Search products, orders..."
                className="input-base h-9 pl-9 text-sm"
              />
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <button className="relative rounded-xl p-2 text-[#A08060] transition-colors hover:bg-[#F2EDE4]" aria-label="Notifications">
                <Bell size={18} />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
              </button>

              <button
                type="button"
                className="hidden rounded-xl p-2 text-[#A08060] transition-colors hover:bg-[#F2EDE4] sm:inline-flex"
                onClick={goLanding}
                aria-label="Back to demo landing"
              >
                <Home size={18} />
              </button>

              <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[#4A3728]">
                <span className="text-xs font-bold text-[#E8C97A]">TV</span>
              </div>

              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={14} />}
                className="hidden sm:inline-flex"
                onClick={() => navigate('/seller/products/add')}
              >
                Add Product
              </Button>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
