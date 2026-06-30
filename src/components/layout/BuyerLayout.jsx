import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import BuyerBottomNav from './BuyerBottomNav';

export default function BuyerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] pb-16 md:pb-0">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <BuyerBottomNav />
    </div>
  );
}
