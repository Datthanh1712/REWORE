import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { initializeStorage } from './utils/storage';

// Layouts
import BuyerLayout from './components/layout/BuyerLayout';
import SellerLayout from './components/layout/SellerLayout';

// Shared pages
import Landing from './pages/shared/Landing';
import NotFound from './pages/shared/NotFound';

// Buyer pages
import Home from './pages/buyer/Home';
import ProductDetail from './pages/buyer/ProductDetail';
import HoldFlow from './pages/buyer/HoldFlow';
import AuctionList from './pages/buyer/AuctionList';
import AuctionRoom from './pages/buyer/AuctionRoom';
import CreditScore from './pages/buyer/CreditScore';

// Seller pages
import SellerDashboard from './pages/seller/SellerDashboard';
import ProductManagement from './pages/seller/ProductManagement';
import AddProduct from './pages/seller/AddProduct';
import InventoryBoard from './pages/seller/InventoryBoard';
import AuctionManagement from './pages/seller/AuctionManagement';
import OrderManagement from './pages/seller/OrderManagement';

export default function App() {
  // Seed localStorage with mock data on first visit
  useEffect(() => {
    initializeStorage();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing */}
        <Route path="/" element={<Landing />} />

        {/* Buyer routes — wrapped in BuyerLayout */}
        <Route element={<BuyerLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/hold/:id" element={<HoldFlow />} />
          <Route path="/auctions" element={<AuctionList />} />
          <Route path="/auction/:id" element={<AuctionRoom />} />
          <Route path="/credit-score" element={<CreditScore />} />
          {/* Placeholder routes for nav links */}
          <Route path="/drops" element={<Home />} />
          <Route path="/shops" element={<Home />} />
        </Route>

        {/* Seller routes — wrapped in SellerLayout */}
        <Route path="/seller" element={<SellerLayout />}>
          <Route index element={<SellerDashboard />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="products/add" element={<AddProduct />} />
          <Route path="inventory" element={<InventoryBoard />} />
          <Route path="drops" element={<InventoryBoard />} />
          <Route path="auctions" element={<AuctionManagement />} />
          <Route path="orders" element={<OrderManagement />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
