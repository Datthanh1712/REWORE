import React, { useState, useEffect } from 'react';
import { getProducts } from '../../utils/storage';
import Countdown from '../../components/ui/Countdown';
import { ShoppingBag, Clock, CheckCircle, AlertCircle } from 'lucide-react';

// Simulate orders from held/sold products
export default function OrderManagement() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const products = getProducts().filter((p) => p.shopName === 'ThreadsVault');
    const synth = products
      .filter((p) => p.status === 'holding' || p.status === 'sold')
      .map((p, i) => ({
        id: `ord_${p.id}`,
        product: p,
        buyerName: ['Alex Nguyen', 'Mi Tran', 'Jake Vu'][i % 3],
        buyerId: ['user_001', 'user_002', 'user_003'][i % 3],
        status: p.status === 'sold' ? 'completed' : 'pending',
        orderedAt: p.status === 'sold'
          ? new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000).toISOString()
          : new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        holdExpiresAt: p.holdExpiresAt,
      }));
    setOrders(synth);
  }, []);

  const formatPrice = (v) => v ? new Intl.NumberFormat('vi-VN').format(v) + ' ₫' : '-';

  const STATUS_CONFIG = {
    pending: { label: 'Pending', icon: Clock, color: '#C4714A', bg: '#FFF7ED' },
    completed: { label: 'Completed', icon: CheckCircle, color: '#4A7C59', bg: '#EDF7F1' },
    cancelled: { label: 'Cancelled', icon: AlertCircle, color: '#6B7280', bg: '#F3F4F6' },
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 rounded-2xl border border-[#E8DFD0] bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <ShoppingBag size={18} className="text-[#7A5C3E]" />
          <p className="text-sm font-semibold text-[#2C2420]">{orders.length} demo orders</p>
        </div>
        <p className="mt-1 text-xs leading-5 text-[#8B7769]">
          Orders are synthesized from local product state. Pending means a buyer is holding an item; completed means the item is marked sold. No payment or shipping backend exists.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E8DFD0] bg-white">
        <div className="overflow-x-auto">
        <table className="min-w-[720px] w-full text-sm">
          <thead className="bg-[#F7F4F0] border-b border-[#E8DFD0]">
            <tr>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider">Order</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider hidden md:table-cell">Buyer</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider">Status</th>
              <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider hidden sm:table-cell">Amount</th>
              <th className="text-right px-5 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider">Timer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EDE4]">
            {orders.map((order) => {
              const cfg = STATUS_CONFIG[order.status];
              const Icon = cfg.icon;
              return (
                <tr key={order.id} className="hover:bg-[#FDFAF7] transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#F2EDE4] flex-shrink-0">
                        <img src={order.product.image} alt={order.product.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-medium text-[#2C2420] line-clamp-1 text-sm">{order.product.name}</p>
                        <p className="text-[11px] text-[#A08060]">{order.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[#7A5C3E] hidden md:table-cell">{order.buyerName}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: cfg.bg, color: cfg.color }}
                    >
                      <Icon size={11} /> {cfg.label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#4A3728] hidden sm:table-cell">
                    {formatPrice(order.product.price)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {order.status === 'pending' && order.holdExpiresAt ? (
                      <Countdown targetDate={order.holdExpiresAt} compact urgent={600} className="text-xs justify-end" />
                    ) : (
                      <span className="text-xs text-[#A08060]">
                        {new Date(order.orderedAt).toLocaleDateString('vi-VN')}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
        {orders.length === 0 && (
          <div className="text-center py-16 text-[#A08060]">
            <ShoppingBag size={36} className="mx-auto mb-3 opacity-30" />
            <p className="font-serif text-lg">No orders yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
