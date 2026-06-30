import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts, getAuctions } from '../../utils/storage';
import { createAuction, formatPrice } from '../../utils/mvpLogic';
import StatusBadge from '../../components/ui/StatusBadge';
import Countdown from '../../components/ui/Countdown';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import { Gavel, Plus, Eye, TrendingUp, Trophy } from 'lucide-react';

const SHOP = 'ThreadsVault';

const AUCTION_FORM_INIT = {
  productId: '', startingPrice: '', bidStep: '50000',
  durationMinutes: '60', minCreditScore: '70', antiSnipe: true,
};

export default function AuctionManagement() {
  const [products, setProducts]   = useState([]);
  const [auctions, setAuctions]   = useState([]);
  const [modal, setModal]         = useState(false);
  const [form, setForm]           = useState(AUCTION_FORM_INIT);
  const [creating, setCreating]   = useState(false);
  const [feedback, setFeedback]   = useState(null);
  const navigate = useNavigate();

  const refresh = () => {
    setProducts(getProducts().filter((p) => p.shopName === SHOP && (p.status === 'available' || p.status === 'coming_soon')));
    setAuctions(getAuctions().filter((a) => a.shopName === SHOP));
  };
  useEffect(() => { refresh(); }, []);

  const selectedProduct = products.find((p) => p.id === form.productId) || null;

  const handleCreate = () => {
    if (!form.productId) { setFeedback('Please select a product.'); return; }
    setCreating(true);
    setTimeout(() => {
      const result = createAuction(form.productId, {
        startingPrice:   Number(form.startingPrice) || selectedProduct?.price || 100000,
        bidStep:         Number(form.bidStep),
        durationMinutes: Number(form.durationMinutes),
        minCreditScore:  Number(form.minCreditScore),
        antiSnipe:       form.antiSnipe,
      });
      setCreating(false);
      if (result.success) {
        refresh();
        setFeedback('Auction created. Opening the auction room...');
        window.setTimeout(() => {
          setModal(false);
          setForm(AUCTION_FORM_INIT);
          setFeedback(null);
          navigate(`/auction/${result.auction.id}`);
        }, 650);
      } else {
        setFeedback(result.message);
      }
    }, 600);
  };

  const live     = auctions.filter((a) => a.status === 'live');
  const upcoming = auctions.filter((a) => a.status === 'upcoming');
  const ended    = auctions.filter((a) => a.status === 'ended');

  function AuctionRow({ a }) {
    return (
      <div className="flex items-center gap-4 px-5 py-4 hover:bg-[#FDFAF7] transition-colors">
        <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F2EDE4] flex-shrink-0">
          <img src={a.image} alt={a.title} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[#2C2420] truncate">{a.title}</p>
          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[#A08060]">
            <TrendingUp size={11} /> {a.bids?.length || 0} bids
            <span>·</span> Step: {formatPrice(a.bidStep)}
          </div>
        </div>
        <StatusBadge status={a.status} />
        <div className="text-right hidden sm:block min-w-max">
          <p className="text-sm font-bold font-mono text-[#4A3728]">{formatPrice(a.currentBid || a.startingPrice)}</p>
          {a.topBidder && <p className="text-[11px] text-[#A08060] flex items-center gap-1 justify-end"><Trophy size={10} className="text-[#C9A84C]" />{a.topBidder.name}</p>}
        </div>
        {a.status === 'live' && <Countdown targetDate={a.endsAt} compact urgent={300} className="text-xs hidden md:flex" />}
        {a.status === 'ended' && a.winner && <p className="text-xs text-green-600 hidden md:block">Won: {formatPrice(a.winner.amount)}</p>}
        <Link to={`/auction/${a.id}`}>
          <Button variant="ghost" size="xs" icon={<Eye size={13} />}>View</Button>
        </Link>
      </div>
    );
  }

  function Section({ title, items, empty }) {
    return (
      <div className="bg-white rounded-2xl border border-[#E8DFD0] overflow-hidden mb-5">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F7F4F0] border-b border-[#E8DFD0]">
          <h3 className="text-sm font-semibold text-[#4A3728]">{title}</h3>
          <span className="text-xs text-[#A08060] bg-white px-2 py-0.5 rounded-full border border-[#E8DFD0]">{items.length}</span>
        </div>
        {items.length === 0
          ? <p className="text-sm text-[#A08060] text-center py-10">{empty}</p>
          : <div className="divide-y divide-[#F2EDE4]">{items.map((a) => <AuctionRow key={a.id} a={a} />)}</div>
        }
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex justify-end">
        <Button variant="primary" icon={<Plus size={15} />} onClick={() => setModal(true)}>Create Auction</Button>
      </div>

      <Section title="Live Auctions" items={live} empty="No live auctions. Create one to get started." />
      <Section title="Upcoming" items={upcoming} empty="No upcoming auctions." />
      <Section title="Ended" items={ended} empty="No ended auctions yet." />

      {/* Create Auction Modal */}
      <Modal isOpen={modal} onClose={() => { setModal(false); setFeedback(null); }} title="Create Auction" size="lg">
        <div className="space-y-5">
          {/* Product selector */}
          <div>
            <label className="block text-sm font-medium text-[#4A3728] mb-2">Select Product *</label>
            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
              {products.length === 0 && (
                <p className="text-sm text-[#A08060] py-4 text-center">No available products. Add a product first.</p>
              )}
              {products.map((p) => (
                <button key={p.id} type="button" onClick={() => setForm((f) => ({ ...f, productId: p.id, startingPrice: String(p.price) }))}
                  className={['flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all', form.productId === p.id ? 'border-[#4A3728] bg-[#F7F2EC]' : 'border-[#E8DFD0] hover:border-[#D4C5B0]'].join(' ')}>
                  <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#2C2420] truncate">{p.name}</p>
                    <p className="text-xs text-[#A08060]">{p.brand} · {p.size} · {formatPrice(p.price)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Starting Price (VND)', key: 'startingPrice', placeholder: '500000' },
              { label: 'Bid Step (VND)',        key: 'bidStep',       placeholder: '50000' },
              { label: 'Duration (minutes)',   key: 'durationMinutes', placeholder: '60' },
              { label: 'Min Credit Score',     key: 'minCreditScore',  placeholder: '70' },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-[#4A3728] mb-1">{label}</label>
                <input type="number" value={form[key]} placeholder={placeholder}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="input-base text-sm h-9" />
              </div>
            ))}
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.antiSnipe}
              onChange={(e) => setForm((f) => ({ ...f, antiSnipe: e.target.checked }))}
              className="w-4 h-4 rounded accent-[#4A3728]" />
            <span className="text-sm text-[#4A3728]">Enable anti-sniping - extends +1 min if bid in last 30s</span>
          </label>

          {feedback && (
            <p className={['rounded-lg px-3 py-2 text-sm', feedback.includes('created') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'].join(' ')}>
              {feedback}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <Button variant="primary" className="flex-1" icon={<Gavel size={15} />} loading={creating} onClick={handleCreate}>
              Start Auction
            </Button>
            <Button variant="ghost" onClick={() => { setModal(false); setFeedback(null); }}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
