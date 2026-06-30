import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts, getAuctions } from '../../utils/storage';
import Card from '../../components/ui/Card';
import StatusBadge from '../../components/ui/StatusBadge';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Countdown from '../../components/ui/Countdown';
import {
  Package, Clock, ShoppingBag, Gavel, TrendingUp, Plus, ArrowUpRight,
  Archive, Eye, Zap, CheckCircle, AlertCircle,
} from 'lucide-react';

const SHOP_NAME = 'ThreadsVault';

export default function SellerDashboard() {
  const [products, setProducts] = useState([]);
  const [auctions, setAuctions] = useState([]);
  const navigate = useNavigate();

  const refresh = () => {
    const all = getProducts().filter((p) => p.shopName === SHOP_NAME);
    setProducts(all);
    setAuctions(getAuctions().filter((a) => a.shopName === SHOP_NAME));
  };

  useEffect(() => { refresh(); }, []);

  const kpis = {
    total:      products.length,
    available:  products.filter((p) => p.status === 'available').length,
    comingSoon: products.filter((p) => p.status === 'coming_soon').length,
    holding:    products.filter((p) => p.status === 'holding').length,
    sold:       products.filter((p) => p.status === 'sold').length,
    auctioning: products.filter((p) => p.status === 'auctioning').length,
    pending:    products.filter((p) => p.status === 'holding').length, // pending = in hold
  };

  const KPI_ROWS = [
    [
      { label: 'Total Products', value: kpis.total,      icon: Package,      color: '#7A5C3E', bg: '#F7F2EC' },
      { label: 'Available',      value: kpis.available,  icon: CheckCircle,  color: '#4A7C59', bg: '#EDF7F1' },
      { label: 'Coming Soon',    value: kpis.comingSoon, icon: Zap,          color: '#C9A84C', bg: '#FBF5E6' },
      { label: 'On Hold',        value: kpis.holding,    icon: Clock,        color: '#C4714A', bg: '#FFF7ED' },
    ],
    [
      { label: 'Sold',           value: kpis.sold,       icon: ShoppingBag,  color: '#6B8CA0', bg: '#EEF4F8' },
      { label: 'Active Auctions',value: kpis.auctioning, icon: Gavel,        color: '#DC2626', bg: '#FEF2F2' },
      { label: 'Pending Orders', value: kpis.pending,    icon: AlertCircle,  color: '#C4714A', bg: '#FFF7ED' },
      { label: 'Total Revenue',  value: '—',             icon: TrendingUp,   color: '#4A7C59', bg: '#EDF7F1' },
    ],
  ];

  const formatPrice = (v) => v ? new Intl.NumberFormat('vi-VN').format(v) + ' ₫' : '—';

  const drops = products.filter((p) => p.status === 'coming_soon');
  const recentOrders = products.filter((p) => p.status === 'holding' || p.status === 'sold').slice(0, 5);
  const liveAuctions = auctions.filter((a) => a.status === 'live');

  const QUICK_ACTIONS = [
    { label: 'Add Product',       icon: Plus,     to: '/seller/products/add', variant: 'primary' },
    { label: 'Manage Inventory',  icon: Archive,  to: '/seller/inventory',    variant: 'secondary' },
    { label: 'Create Auction',    icon: Gavel,    to: '/seller/auctions',     variant: 'secondary' },
    { label: 'View Orders',       icon: ShoppingBag, to: '/seller/orders',   variant: 'secondary' },
  ];

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Welcome */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#2C2420]">Welcome back, ThreadsVault 👋</h2>
          <p className="text-[#A08060] text-sm mt-1">Here's your shop overview for today.</p>
        </div>
        <div className="flex gap-2">
          {QUICK_ACTIONS.map(({ label, icon: Icon, to, variant }) => (
            <Link key={to} to={to}>
              <Button variant={variant} size="sm" icon={<Icon size={14} />}>{label}</Button>
            </Link>
          ))}
        </div>
      </div>

      {/* KPI Grid — 2 rows of 4 */}
      {KPI_ROWS.map((row, ri) => (
        <div key={ri} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {row.map(({ label, value, icon: Icon, color, bg }) => (
            <Card key={label} className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bg }}>
                <Icon size={20} style={{ color }} />
              </div>
              <div>
                <p className="text-2xl font-bold font-mono text-[#2C2420]">{value}</p>
                <p className="text-xs text-[#A08060]">{label}</p>
              </div>
            </Card>
          ))}
        </div>
      ))}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2">
          <Card padding={false}>
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <h3 className="font-semibold text-[#2C2420]">Recent Orders</h3>
              <Link to="/seller/orders" className="text-xs text-[#7A5C3E] hover:text-[#4A3728] flex items-center gap-0.5">
                View all <ArrowUpRight size={12} />
              </Link>
            </div>
            <div className="divide-y divide-[#F2EDE4]">
              {recentOrders.length === 0 && (
                <p className="text-sm text-[#A08060] text-center py-10">No recent orders.</p>
              )}
              {recentOrders.map((p) => (
                <div key={p.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#F2EDE4] flex-shrink-0">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#2C2420] truncate">{p.name}</p>
                    <p className="text-xs text-[#A08060]">{p.brand} · {p.size}</p>
                  </div>
                  <StatusBadge status={p.status} />
                  <p className="text-sm font-mono font-semibold text-[#4A3728] hidden sm:block min-w-max">
                    {formatPrice(p.price)}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          {/* Live Auctions */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-[#2C2420]">Live Auctions</h3>
              {liveAuctions.length > 0 && <Badge variant="live" dot>Live</Badge>}
            </div>
            {liveAuctions.length === 0 ? (
              <div className="text-center py-6 text-[#A08060]">
                <Gavel size={24} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">No active auctions</p>
                <Link to="/seller/auctions" className="text-xs text-[#7A5C3E] hover:underline mt-1 block">Create one →</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {liveAuctions.map((a) => (
                  <div key={a.id} className="bg-[#FEF2F2] rounded-xl p-3">
                    <p className="text-xs font-semibold text-[#2C2420] line-clamp-1">{a.title}</p>
                    <div className="flex justify-between mt-1.5">
                      <span className="text-sm font-bold font-mono text-red-600">{formatPrice(a.currentBid || a.startingPrice)}</span>
                      <span className="text-[10px] text-[#A08060]">{a.bids?.length || 0} bids</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Upcoming Drops */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-[#2C2420]">Upcoming Drops</h3>
              <Zap size={15} className="text-[#C9A84C]" />
            </div>
            {drops.length === 0 ? (
              <p className="text-sm text-[#A08060] text-center py-4">No scheduled drops.</p>
            ) : (
              <div className="space-y-2">
                {drops.map((p) => (
                  <div key={p.id} className="bg-[#FBF5E6] rounded-xl p-3">
                    <p className="text-xs font-semibold text-[#2C2420] line-clamp-1">{p.name}</p>
                    {p.dropTime && (
                      <div className="mt-1">
                        <Countdown targetDate={p.dropTime} compact className="text-[10px] text-[#C9A84C]" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
