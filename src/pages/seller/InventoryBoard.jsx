import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../../utils/storage';
import { releaseHold, markProductSold, formatPrice } from '../../utils/mvpLogic';
import StatusBadge from '../../components/ui/StatusBadge';
import Countdown from '../../components/ui/Countdown';
import Button from '../../components/ui/Button';
import { Archive, Users, Clock, Gavel, Package, CheckSquare, Eye } from 'lucide-react';

const SHOP_NAME = 'ThreadsVault';

const COLUMNS = [
  { status: 'coming_soon', label: 'Coming Soon', icon: Clock,        color: '#C9A84C', bg: '#FBF5E6' },
  { status: 'available',   label: 'Available',   icon: Package,      color: '#4A7C59', bg: '#EDF7F1' },
  { status: 'holding',     label: 'On Hold',     icon: Users,        color: '#C4714A', bg: '#FFF7ED' },
  { status: 'auctioning',  label: 'Auctioning',  icon: Gavel,        color: '#DC2626', bg: '#FEF2F2' },
  { status: 'sold',        label: 'Sold',        icon: CheckSquare,  color: '#6B8CA0', bg: '#EEF4F8' },
];

export default function InventoryBoard() {
  const [products, setProducts] = useState([]);

  const refresh = () => setProducts(getProducts().filter((p) => p.shopName === SHOP_NAME));
  useEffect(() => { refresh(); }, []);

  const handleRelease = (id) => { releaseHold(id, true); refresh(); };
  const handleSold    = (id) => { markProductSold(id);   refresh(); };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-2 mb-6">
        <Archive size={18} className="text-[#7A5C3E]" />
        <span className="text-sm text-[#A08060]">{products.length} total items</span>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4" style={{ minHeight: '60vh' }}>
        {COLUMNS.map(({ status, label, icon: Icon, color, bg }) => {
          const items = products.filter((p) => p.status === status);
          return (
            <div key={status} className="flex flex-col min-w-[240px] w-64 flex-shrink-0">
              {/* Column header */}
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl mb-3" style={{ backgroundColor: bg }}>
                <Icon size={14} style={{ color }} />
                <span className="text-xs font-semibold" style={{ color }}>{label}</span>
                <span className="ml-auto text-xs font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: color + '25', color }}>
                  {items.length}
                </span>
              </div>

              {/* Cards */}
              <div className="space-y-3 flex-1">
                {items.map((p) => (
                  <div key={p.id} className="bg-white rounded-xl border border-[#E8DFD0] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    {/* Image */}
                    <div className="relative h-28 bg-[#F2EDE4]">
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                      <div className="absolute top-2 left-2">
                        <StatusBadge status={p.status} />
                      </div>
                    </div>

                    <div className="p-3 space-y-2">
                      <div>
                        <p className="text-xs font-semibold text-[#2C2420] line-clamp-2 leading-snug">{p.name}</p>
                        <p className="text-[10px] text-[#A08060] mt-0.5">{p.brand} · Size {p.size}</p>
                      </div>

                      {/* Selling mode */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#A08060] capitalize">{p.sellingMode?.replace('_', ' ') || '—'}</span>
                        <span className="text-xs font-bold font-mono text-[#4A3728]">{formatPrice(p.price)}</span>
                      </div>

                      {/* Qty */}
                      <div className="text-[10px] text-[#A08060]">Qty: <strong className="text-[#2C2420]">1</strong></div>

                      {/* Timers */}
                      {p.status === 'holding' && p.holdExpiresAt && (
                        <div>
                          <p className="text-[10px] text-[#C4714A] mb-0.5 flex items-center gap-1"><Clock size={9} /> Hold expires</p>
                          <Countdown targetDate={p.holdExpiresAt} compact urgent={120} className="text-[11px]" />
                          {p.queue?.length > 0 && (
                            <p className="text-[10px] text-[#A08060] mt-0.5 flex items-center gap-1">
                              <Users size={9} /> {p.queue.length} in queue
                            </p>
                          )}
                          {p.currentHolderId && (
                            <p className="text-[10px] text-[#A08060] mt-0.5">Holder: <strong>{p.currentHolderId}</strong></p>
                          )}
                        </div>
                      )}
                      {p.status === 'coming_soon' && p.dropTime && (
                        <div>
                          <p className="text-[10px] text-[#C9A84C] mb-0.5">Drops in</p>
                          <Countdown targetDate={p.dropTime} compact className="text-[11px] text-[#C9A84C]" />
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-1 pt-1">
                        <Link to={`/product/${p.id}`} className="flex-1">
                          <Button variant="ghost" size="xs" icon={<Eye size={11} />} className="w-full justify-center text-[10px]">View</Button>
                        </Link>
                        {p.status === 'holding' && (
                          <Button variant="ghost" size="xs" onClick={() => handleRelease(p.id)} className="flex-1 justify-center text-[10px] text-[#C4714A] hover:bg-red-50">
                            Release
                          </Button>
                        )}
                        {(p.status === 'holding' || p.status === 'available') && (
                          <Button variant="ghost" size="xs" onClick={() => handleSold(p.id)} className="flex-1 justify-center text-[10px] text-green-600 hover:bg-green-50">
                            Sold
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {items.length === 0 && (
                  <div className="text-center py-10 text-[#C5BAB0] text-xs rounded-xl border-2 border-dashed border-[#E8DFD0]">
                    No items
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
