import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Bell, Search, Plus } from 'lucide-react';
import Button from '../ui/Button';

const PAGE_TITLES = {
  '/seller':            'Dashboard',
  '/seller/products':   'Products',
  '/seller/products/add': 'Add Product',
  '/seller/inventory':  'Inventory',
  '/seller/drops':      'Drops',
  '/seller/auctions':   'Auctions',
  '/seller/orders':     'Orders',
};

export default function SellerLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const pageTitle = PAGE_TITLES[location.pathname] || 'Seller Panel';

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content — offset by sidebar width */}
      <div style={{ marginLeft: '240px' }} className="flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-[#E8DFD0] shadow-sm">
          <div className="flex items-center gap-4 px-6 h-16">
            {/* Page title */}
            <h1 className="text-lg font-semibold text-[#2C2420] font-serif min-w-max">{pageTitle}</h1>

            {/* Search */}
            <div className="flex-1 max-w-sm mx-6 relative hidden md:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A08060]" />
              <input
                type="text"
                placeholder="Search products, orders..."
                className="input-base pl-9 text-sm h-9"
              />
            </div>

            {/* Right actions */}
            <div className="ml-auto flex items-center gap-3">
              <button className="relative p-2 rounded-xl text-[#A08060] hover:bg-[#F2EDE4] transition-colors">
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
              </button>

              {/* Shop avatar */}
              <div className="w-8 h-8 rounded-full bg-[#4A3728] flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-[#E8C97A]">TV</span>
              </div>

              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={14} />}
                onClick={() => navigate('/seller/products/add')}
              >
                Add Product
              </Button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
