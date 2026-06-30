import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock3, Eye, Gavel, Radio, Trophy, Users } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Countdown from '../../components/ui/Countdown';
import { formatPrice } from '../../utils/mvpLogic';
import { getAuctions } from '../../utils/storage';

const FILTERS = ['All', 'Live', 'Upcoming', 'Ended'];

export default function AuctionList() {
  const [auctions, setAuctions] = useState([]);
  const [filter, setFilter] = useState('All');
  const navigate = useNavigate();
  useEffect(() => setAuctions(getAuctions()), []);
  const visible = auctions.filter((auction) => filter === 'All' || auction.status === filter.toLowerCase());
  const live = auctions.filter((auction) => auction.status === 'live').length;

  return <div className="min-h-screen bg-[#F8F3EA]">
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-6 rounded-[28px] border border-[#DFD2C3] bg-[#4A2F22] p-7 text-white shadow-[0_18px_50px_rgba(58,36,25,0.16)] sm:p-9 lg:flex-row lg:items-end lg:justify-between">
        <div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#E0C66D]"><Radio size={14} /> Marketplace events</div><h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-[42px]">Live auctions</h1><p className="mt-3 max-w-xl text-sm leading-6 text-white/72 sm:text-base">Rare pieces, transparent bids and clear timers in one focused demo marketplace.</p></div>
        <div className="flex flex-wrap gap-2 rounded-2xl bg-white/8 p-1.5">{FILTERS.map((item) => <button key={item} onClick={() => setFilter(item)} className={['rounded-xl px-4 py-2.5 text-sm font-bold transition', filter === item ? 'bg-white text-[#4A2F22] shadow-sm' : 'text-white/75 hover:bg-white/10 hover:text-white'].join(' ')}>{item}{item === 'Live' && live > 0 ? ` ${live}` : ''}</button>)}</div>
      </header>

      <section className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((auction) => <article key={auction.id} className="group overflow-hidden rounded-3xl border border-[#E0D4C6] bg-white shadow-[0_12px_36px_rgba(55,38,25,0.07)] transition hover:-translate-y-1 hover:shadow-[0_20px_46px_rgba(55,38,25,0.12)]">
          <div className="relative aspect-[4/3] overflow-hidden bg-[#EEE6DC]"><img src={auction.image} alt={auction.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.035]" /><div className="absolute left-4 top-4">{auction.status === 'live' ? <Badge variant="live" dot>Live</Badge> : auction.status === 'upcoming' ? <Badge variant="warning">Upcoming</Badge> : <Badge variant="dark">Ended</Badge>}</div>{auction.status === 'live' && <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-black/58 px-3 py-1.5 text-xs font-bold text-white"><Users size={12} /> {auction.watchers}</div>}{auction.status === 'live' && <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-4 pt-14"><Countdown targetDate={auction.endsAt} compact urgent={300} className="text-base font-bold text-white" /></div>}</div>
          <div className="p-5"><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#856B58]">{auction.shopName}</p><h2 className="mt-2 line-clamp-2 min-h-[50px] text-xl font-extrabold leading-tight text-[#241B16]">{auction.title}</h2><div className="mt-5 flex items-end justify-between gap-4"><div><p className="text-xs font-semibold text-[#7A6A5F]">{auction.status === 'ended' ? 'Final bid' : auction.currentBid ? 'Current bid' : 'Starting price'}</p><p className={['mt-1 text-[26px] font-extrabold leading-none tabular-nums', auction.status === 'live' ? 'text-[#A94738]' : 'text-[#4A2F22]'].join(' ')}>{formatPrice(auction.currentBid || auction.startingPrice)}</p></div>{auction.topBidder && <div className="max-w-[110px] text-right"><Trophy size={15} className="ml-auto text-[#C9A646]" /><p className="mt-1 truncate text-xs font-bold text-[#6C5749]">{auction.topBidder.name}</p></div>}</div>{auction.status === 'ended' && auction.winner && <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#EDF6EF] px-3 py-2.5 text-xs font-semibold text-[#39734D]"><Trophy size={13} /> Won by {auction.winner.name}</div>}<Button className="mt-5 w-full" size="md" variant={auction.status === 'live' ? 'primary' : 'secondary'} icon={auction.status === 'live' ? <Gavel size={15} /> : auction.status === 'ended' ? <Eye size={15} /> : <Clock3 size={15} />} disabled={auction.status === 'upcoming'} onClick={() => navigate(`/auction/${auction.id}`)}>{auction.status === 'live' ? 'Join auction' : auction.status === 'ended' ? 'View result' : 'Starting soon'}</Button></div>
        </article>)}
      </section>
    </main>
  </div>;
}
