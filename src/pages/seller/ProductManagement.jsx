import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts } from '../../utils/storage';
import { markProductSold, markProductAvailable, markProductHidden, createAuction, formatPrice } from '../../utils/mvpLogic';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import {
  Plus, Search, Edit2, CheckSquare, EyeOff, Gavel, Eye, RefreshCw,
} from 'lucide-react';

const SHOP_NAME = 'ThreadsVault';
const STATUS_FILTERS = ['All', 'available', 'coming_soon', 'holding', 'sold', 'auctioning'];

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [filter, setFilter]     = useState('All');
  const [search, setSearch]     = useState('');
  const [auctionModal, setAuctionModal] = useState(null); // product to auction
  const [auctionForm, setAuctionForm]   = useState({ startingPrice: '', bidStep: '50000', durationMinutes: '60', minCreditScore: '70', antiSnipe: true });
  const [notice, setNotice] = useState(null);
  const navigate = useNavigate();

  const refresh = () => setProducts(getProducts().filter((p) => p.shopName === SHOP_NAME));
  useEffect(() => { refresh(); }, []);

  const filtered = products.filter((p) => {
    const matchFilter = filter === 'All' || p.status === filter;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.brand?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const showNotice = (text, type = 'success') => {
    setNotice({ text, type });
    window.setTimeout(() => setNotice(null), 2400);
  };

  const handleMarkSold  = (id) => { markProductSold(id);      refresh(); showNotice('Product marked as sold in demo state.'); };
  const handleAvailable = (id) => { markProductAvailable(id); refresh(); showNotice('Product is available again.'); };
  const handleHide      = (id) => { markProductHidden(id);    refresh(); showNotice('Product hidden from buyer feed.'); };

  const handleStartAuction = () => {
    if (!auctionModal) return;
    const result = createAuction(auctionModal.id, {
      startingPrice:   Number(auctionForm.startingPrice) || auctionModal.price || 100000,
      bidStep:         Number(auctionForm.bidStep),
      durationMinutes: Number(auctionForm.durationMinutes),
      minCreditScore:  Number(auctionForm.minCreditScore),
      antiSnipe:       auctionForm.antiSnipe,
    });
    if (result.success) {
      setAuctionModal(null);
      refresh();
      showNotice('Auction created. Opening the auction room...');
      navigate(`/auction/${result.auction.id}`);
    } else {
      showNotice(result.message, 'error');
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A08060]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="input-base pl-9 text-sm h-9" />
        </div>
        {/* Status filter pills */}
        <div className="flex gap-1 flex-wrap">
          {STATUS_FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={['px-3 py-1.5 text-xs font-medium rounded-lg transition-all capitalize', filter === f ? 'bg-[#4A3728] text-white' : 'bg-[#F2EDE4] text-[#7A5C3E] hover:bg-[#E8DFD0]'].join(' ')}>
              {f === 'All' ? 'All' : f.replace('_', ' ')}
            </button>
          ))}
        </div>
        <Link to="/seller/products/add">
          <Button variant="primary" size="sm" icon={<Plus size={14} />}>Add Product</Button>
        </Link>
      </div>

      {notice && (
        <div className={['rounded-2xl border px-4 py-3 text-sm', notice.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'].join(' ')}>
          {notice.text}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E8DFD0] bg-white shadow-sm">
        <div className="overflow-x-auto">
        <table className="min-w-[760px] w-full text-sm">
          <thead className="bg-[#F7F4F0] border-b border-[#E8DFD0]">
            <tr>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider">Product</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider hidden md:table-cell">Mode</th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider">Status</th>
              <th className="text-center px-4 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider hidden sm:table-cell">Qty</th>
              <th className="text-right px-4 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider hidden sm:table-cell">Price</th>
              <th className="px-4 py-3.5 text-xs font-semibold text-[#7A5C3E] uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EDE4]">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#FDFAF7] transition-colors group">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#F2EDE4] flex-shrink-0">
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="font-medium text-[#2C2420] line-clamp-1">{p.name}</p>
                      <p className="text-[11px] text-[#A08060]">{p.brand} · Size {p.size} · {p.condition}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 hidden md:table-cell">
                  <span className="text-xs text-[#7A5C3E] capitalize">{p.sellingMode?.replace('_', ' ') || '-'}</span>
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-4 py-3.5 text-center hidden sm:table-cell">
                  <span className="text-sm font-mono text-[#2C2420]">1</span>
                </td>
                <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#4A3728] hidden sm:table-cell">
                  {p.price ? formatPrice(p.price) : '-'}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1 justify-end">
                    <Link to={`/product/${p.id}`}>
                      <button className="p-1.5 rounded-lg text-[#A08060] hover:bg-[#F2EDE4] hover:text-[#4A3728] transition-colors" title="View">
                        <Eye size={14} />
                      </button>
                    </Link>
                    <button className="p-1.5 rounded-lg text-[#A08060] hover:bg-[#F2EDE4] hover:text-[#4A3728] transition-colors" title="Edit">
                      <Edit2 size={14} />
                    </button>
                    {p.status !== 'sold' && p.status !== 'auctioning' && (
                      <button onClick={() => handleMarkSold(p.id)} className="p-1.5 rounded-lg text-[#A08060] hover:bg-green-50 hover:text-green-600 transition-colors" title="Mark Sold">
                        <CheckSquare size={14} />
                      </button>
                    )}
                    {p.status !== 'hidden' && (
                      <button onClick={() => handleHide(p.id)} className="p-1.5 rounded-lg text-[#A08060] hover:bg-[#F2EDE4] hover:text-[#4A3728] transition-colors" title="Hide">
                        <EyeOff size={14} />
                      </button>
                    )}
                    {(p.status === 'available' || p.status === 'coming_soon') && (
                      <button onClick={() => setAuctionModal(p)} className="p-1.5 rounded-lg text-[#A08060] hover:bg-red-50 hover:text-red-600 transition-colors" title="Start Auction">
                        <Gavel size={14} />
                      </button>
                    )}
                    {p.status === 'hidden' && (
                      <button onClick={() => handleAvailable(p.id)} className="p-1.5 rounded-lg text-[#A08060] hover:bg-[#F2EDE4] hover:text-[#4A3728] transition-colors" title="Make Available">
                        <RefreshCw size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-14 text-[#A08060]">
            <p className="font-serif text-lg">No products found.</p>
          </div>
        )}
      </div>
      <p className="text-xs text-[#A08060] text-right">{filtered.length} of {products.length} products</p>

      {/* Create Auction Modal */}
      <Modal isOpen={!!auctionModal} onClose={() => setAuctionModal(null)} title="Start Auction" size="md">
        {auctionModal && (
          <div className="space-y-4">
            <div className="flex gap-3 bg-[#F7F4F0] rounded-xl p-3">
              <img src={auctionModal.image} alt={auctionModal.name} className="w-14 h-14 rounded-lg object-cover" />
              <div>
                <p className="text-sm font-semibold text-[#2C2420]">{auctionModal.name}</p>
                <p className="text-xs text-[#A08060]">{auctionModal.brand} · {auctionModal.size}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Starting Price (VND)', key: 'startingPrice', placeholder: auctionModal.price || '500000' },
                { label: 'Bid Step (VND)',       key: 'bidStep',       placeholder: '50000' },
                { label: 'Duration (minutes)', key: 'durationMinutes', placeholder: '60' },
                { label: 'Min Credit Score',   key: 'minCreditScore',  placeholder: '70' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-[#4A3728] mb-1">{label}</label>
                  <input type="number" value={auctionForm[key]} onChange={(e) => setAuctionForm((f) => ({ ...f, [key]: e.target.value }))}
                    placeholder={String(placeholder)} className="input-base text-sm h-9" />
                </div>
              ))}
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={auctionForm.antiSnipe}
                onChange={(e) => setAuctionForm((f) => ({ ...f, antiSnipe: e.target.checked }))}
                className="w-4 h-4 rounded accent-[#4A3728]" />
              <span className="text-sm text-[#4A3728]">Enable anti-sniping (extends +1 min if bid in last 30s)</span>
            </label>
            <div className="flex gap-3 pt-2">
              <Button variant="primary" className="flex-1" icon={<Gavel size={15} />} onClick={handleStartAuction}>
                Start Auction Now
              </Button>
              <Button variant="ghost" onClick={() => setAuctionModal(null)}>Cancel</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
