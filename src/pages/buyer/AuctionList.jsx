import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAuctions } from '../../utils/storage';
import { formatPrice } from '../../utils/mvpLogic';
import Countdown from '../../components/ui/Countdown';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Gavel, TrendingUp, Eye, Trophy, Users, Clock } from 'lucide-react';

const TABS = ['All', 'Live', 'Upcoming', 'Ended'];

export default function AuctionList() {
  const [auctions, setAuctions]   = useState([]);
  const [activeTab, setActiveTab] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    setAuctions(getAuctions());
  }, []);

  const filtered = auctions.filter((a) => {
    if (activeTab === 'All')      return true;
    if (activeTab === 'Live')     return a.status === 'live';
    if (activeTab === 'Upcoming') return a.status === 'upcoming';
    if (activeTab === 'Ended')    return a.status === 'ended';
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Gavel size={20} className="text-[#4A3728]" />
          <h1 className="font-serif text-3xl font-bold text-[#2C2420]">Auctions</h1>
          {auctions.filter((a) => a.status === 'live').length > 0 && (
            <Badge variant="live" dot>Live</Badge>
          )}
        </div>
        <p className="text-[#A08060]">Real-time bidding on rare vintage pieces. Place your bid before time runs out.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#F2EDE4] p-1 rounded-xl mb-6 w-fit">
        {TABS.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={['px-4 py-2 text-sm font-medium rounded-lg transition-all', activeTab === tab ? 'bg-white text-[#4A3728] shadow-sm' : 'text-[#A08060] hover:text-[#7A5C3E]'].join(' ')}>
            {tab}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {filtered.map((a) => (
          <div key={a.id} className="bg-white rounded-2xl border border-[#E8DFD0] overflow-hidden card-hover group">
            <div className="relative h-52 bg-[#F2EDE4] product-img-wrap">
              <img src={a.image} alt={a.title} className="w-full h-full object-cover" />

              {/* Status badge */}
              <div className="absolute top-3 left-3">
                {a.status === 'live' && <Badge variant="live" dot>Live</Badge>}
                {a.status === 'upcoming' && <Badge variant="warning">Upcoming</Badge>}
                {a.status === 'ended' && <Badge variant="muted">Ended</Badge>}
              </div>

              {/* Watchers */}
              {a.status === 'live' && (
                <div className="absolute top-3 right-3 bg-black/50 text-white text-[11px] px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Users size={10} /> {a.watchers} watching
                </div>
              )}

              {/* Countdown overlay on live */}
              {a.status === 'live' && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                  <div className="flex items-center justify-between">
                    <Countdown targetDate={a.endsAt} compact urgent={300} className="text-white text-sm" />
                    <span className="text-[10px] text-white/70">{a.bids?.length || 0} bids</span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4">
              <p className="text-[11px] text-[#A08060]">{a.shopName}</p>
              <h2 className="text-sm font-semibold text-[#2C2420] mt-0.5 line-clamp-1">{a.title}</h2>

              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="text-[11px] text-[#A08060]">
                    {a.status === 'ended' ? 'Final bid' : a.currentBid ? 'Current bid' : 'Starting'}
                  </p>
                  <p className={['font-bold font-mono text-xl', a.status === 'live' ? 'text-red-600' : 'text-[#4A3728]'].join(' ')}>
                    {formatPrice(a.currentBid || a.startingPrice)}
                  </p>
                </div>
                {a.topBidder && (
                  <p className="text-xs text-[#A08060] flex items-center gap-1">
                    <Trophy size={11} className="text-[#C9A84C]" /> {a.topBidder.name}
                  </p>
                )}
              </div>

              {/* Winner display */}
              {a.status === 'ended' && a.winner && (
                <div className="mt-2 bg-green-50 rounded-xl px-3 py-2 text-xs text-green-700 flex items-center gap-1.5">
                  <Trophy size={12} /> Winner: <strong>{a.winner.name}</strong> — {formatPrice(a.winner.amount)}
                </div>
              )}

              <div className="mt-3">
                {a.status === 'live' ? (
                  <Button variant="primary" size="sm" className="w-full" icon={<Gavel size={13} />} onClick={() => navigate(`/auction/${a.id}`)}>
                    Join Auction
                  </Button>
                ) : a.status === 'ended' ? (
                  <Button variant="ghost" size="sm" className="w-full" icon={<Eye size={13} />} onClick={() => navigate(`/auction/${a.id}`)}>
                    View Result
                  </Button>
                ) : (
                  <Button variant="secondary" size="sm" className="w-full" icon={<Clock size={13} />} disabled>
                    Starting Soon
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-[#A08060]">
          <Gavel size={36} className="mx-auto mb-3 opacity-30" />
          <p className="font-serif text-lg">No auctions in this category.</p>
        </div>
      )}
    </div>
  );
}
