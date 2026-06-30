import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle, Archive, ArrowUpRight, CheckCircle, Clock, Gavel,
  Package, Plus, ShoppingBag, TrendingUp, Zap,
} from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Countdown from '../../components/ui/Countdown';
import StatusBadge from '../../components/ui/StatusBadge';
import { getAuctions, getProducts } from '../../utils/storage';

const SHOP_NAME = 'ThreadsVault';

export default function SellerDashboard() {
  const [products, setProducts] = useState([]);
  const [auctions, setAuctions] = useState([]);

  useEffect(() => {
    setProducts(getProducts().filter((product) => product.shopName === SHOP_NAME));
    setAuctions(getAuctions().filter((auction) => auction.shopName === SHOP_NAME));
  }, []);

  const kpis = [
    { label: 'Total Products', value: products.length, icon: Package, color: '#6B513E', bg: '#F4EEE8' },
    { label: 'Available', value: products.filter((product) => product.status === 'available').length, icon: CheckCircle, color: '#39734D', bg: '#EAF5EE' },
    { label: 'Coming Soon', value: products.filter((product) => product.status === 'coming_soon').length, icon: Zap, color: '#9A7628', bg: '#FBF3DB' },
    { label: 'On Hold', value: products.filter((product) => product.status === 'holding').length, icon: Clock, color: '#A65235', bg: '#FCEEE8' },
    { label: 'Sold', value: products.filter((product) => product.status === 'sold').length, icon: ShoppingBag, color: '#52778D', bg: '#EAF2F6' },
    { label: 'Active Auctions', value: products.filter((product) => product.status === 'auctioning').length, icon: Gavel, color: '#A94738', bg: '#FBECEA' },
    { label: 'Pending Orders', value: products.filter((product) => product.status === 'holding').length, icon: AlertCircle, color: '#A65235', bg: '#FCEEE8' },
    { label: 'Total Revenue', value: '-', icon: TrendingUp, color: '#39734D', bg: '#EAF5EE' },
  ];

  const formatPrice = (value) => value ? `${new Intl.NumberFormat('vi-VN').format(value)} VND` : '-';
  const drops = products.filter((product) => product.status === 'coming_soon');
  const recentOrders = products.filter((product) => ['holding', 'sold'].includes(product.status)).slice(0, 5);
  const liveAuctions = auctions.filter((auction) => auction.status === 'live');
  const actions = [
    { label: 'Add Product', icon: Plus, to: '/seller/products/add', variant: 'primary' },
    { label: 'Manage Inventory', icon: Archive, to: '/seller/inventory', variant: 'secondary' },
    { label: 'Create Auction', icon: Gavel, to: '/seller/auctions', variant: 'secondary' },
    { label: 'View Orders', icon: ShoppingBag, to: '/seller/orders', variant: 'secondary' },
  ];

  return (
    <div className="animate-fade-in space-y-7">
      <section className="flex flex-col gap-4 border-b border-[#E5DDD2] pb-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#806955]">Shop overview</p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#2C2420]">Welcome back, ThreadsVault</h2>
          <p className="mt-1 text-sm text-[#6F5F55]">A quick view of inventory, orders, auctions, and upcoming drops.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {actions.map(({ label, icon: Icon, to, variant }) => (
            <Link key={to} to={to}>
              <Button variant={variant} size="sm" icon={<Icon size={14} />}>{label}</Button>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="flex min-h-[104px] items-center gap-4 !p-5">
            <div className="flex h-12 w-12 flex-none items-center justify-center rounded-xl" style={{ backgroundColor: bg }}>
              <Icon size={21} style={{ color }} />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-bold tabular-nums text-[#2C2420]">{value}</p>
              <p className="mt-0.5 truncate text-sm font-medium text-[#6F5F55]">{label}</p>
            </div>
          </Card>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card padding={false} className="overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#EEE7DE] px-5 py-4">
            <div>
              <h3 className="text-base font-bold text-[#2C2420]">Recent Orders</h3>
              <p className="mt-0.5 text-xs text-[#78685E]">Latest hold and sold activity</p>
            </div>
            <Link to="/seller/orders" className="flex items-center gap-1 text-xs font-bold text-[#654E3C] hover:text-[#2C2420]">
              View all <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="divide-y divide-[#F0EAE3]">
            {recentOrders.length === 0 && <p className="py-12 text-center text-sm text-[#78685E]">No recent orders.</p>}
            {recentOrders.map((product) => (
              <div key={product.id} className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[#FCFAF7]">
                <img src={product.image} alt={product.name} className="h-12 w-12 flex-none rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#2C2420]">{product.name}</p>
                  <p className="mt-0.5 text-xs text-[#78685E]">{product.brand} / Size {product.size}</p>
                </div>
                <StatusBadge status={product.status} />
                <p className="hidden min-w-max text-sm font-bold tabular-nums text-[#4A3728] sm:block">{formatPrice(product.price)}</p>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <div><h3 className="font-bold text-[#2C2420]">Live Auctions</h3><p className="mt-0.5 text-xs text-[#78685E]">Current bidding activity</p></div>
              {liveAuctions.length > 0 && <Badge variant="live" dot>Live</Badge>}
            </div>
            {liveAuctions.length === 0 ? (
              <div className="py-6 text-center text-[#78685E]"><Gavel size={24} className="mx-auto mb-2 opacity-50" /><p className="text-sm">No active auctions</p></div>
            ) : liveAuctions.map((auction) => (
              <div key={auction.id} className="rounded-xl border border-red-100 bg-red-50/70 p-3.5">
                <p className="line-clamp-1 text-sm font-semibold text-[#2C2420]">{auction.title}</p>
                <div className="mt-2 flex items-center justify-between"><span className="text-lg font-bold tabular-nums text-[#A94738]">{formatPrice(auction.currentBid || auction.startingPrice)}</span><span className="text-xs text-[#78685E]">{auction.bids?.length || 0} bids</span></div>
              </div>
            ))}
          </Card>

          <Card>
            <div className="mb-4 flex items-center justify-between"><div><h3 className="font-bold text-[#2C2420]">Upcoming Drops</h3><p className="mt-0.5 text-xs text-[#78685E]">Scheduled releases</p></div><Zap size={16} className="text-[#B28A2E]" /></div>
            {drops.length === 0 ? <p className="py-5 text-center text-sm text-[#78685E]">No scheduled drops.</p> : drops.map((product) => (
              <div key={product.id} className="rounded-xl bg-[#FBF5E6] p-3"><p className="line-clamp-1 text-sm font-semibold text-[#2C2420]">{product.name}</p>{product.dropTime && <Countdown targetDate={product.dropTime} compact className="mt-1 text-xs text-[#9A7628]" />}</div>
            ))}
          </Card>
        </div>
      </section>
    </div>
  );
}
