import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock3, Gavel, RefreshCw, ShieldCheck, Store, Users } from 'lucide-react';
import Button from '../../components/ui/Button';
import { mockProducts } from '../../data/mockProducts';
import { formatPrice } from '../../utils/mvpLogic';
import { resetDemoData, setDemoRole } from '../../utils/storage';

const FEATURES = [
  { icon: Users, title: 'Curated social shopping', text: 'Discover one-of-one pieces through a focused community feed.' },
  { icon: Clock3, title: 'Fair holds and queues', text: 'Short hold windows keep sought-after items moving fairly.' },
  { icon: Gavel, title: 'Live auction demos', text: 'Bid history, timers and anti-snipe behavior using local state.' },
  { icon: ShieldCheck, title: 'Trust-led commerce', text: 'A simple 0-100 score makes buyer eligibility visible.' },
];

export default function Landing() {
  const navigate = useNavigate();
  const [resetDone, setResetDone] = useState(false);
  const featured = mockProducts[0];
  const auction = mockProducts.find((product) => product.status === 'auctioning');

  const enter = (role) => {
    setDemoRole(role);
    navigate(role === 'seller' ? '/seller' : '/home');
  };

  const reset = () => {
    resetDemoData();
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 1600);
  };

  return (
    <div className="min-h-screen bg-[#F8F3EA] text-[#241B16]">
      <header className="border-b border-[#E4D8C9] bg-[#F8F3EA]/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">
          <Link to="/" className="rewore-logo text-xl tracking-[0.14em]">REWORE</Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" icon={<RefreshCw size={14} />} onClick={reset}>{resetDone ? 'Demo reset' : 'Reset demo'}</Button>
            <Button variant="secondary" size="sm" icon={<Store size={15} />} onClick={() => enter('seller')}>Shop owner</Button>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid min-h-[calc(100vh-72px)] max-w-7xl items-center gap-12 px-5 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_520px] lg:gap-16 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-[#D9CBB9] bg-white/70 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#795E49]">Secondhand marketplace demo</span>
            <h1 className="mt-6 max-w-[680px] text-[42px] font-extrabold leading-[1.04] tracking-[-0.03em] text-[#241B16] sm:text-5xl lg:text-[62px]">
              Better pieces.<br /><span className="text-[#765441]">Fairer ways to shop.</span>
            </h1>
            <p className="mt-6 max-w-[560px] text-base leading-7 text-[#66564C] sm:text-lg">REWORE brings curated resale posts, timed holds and live auction flows into one polished frontend MVP.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button variant="primary" size="lg" className="min-w-48" iconRight={<ArrowRight size={17} />} onClick={() => enter('buyer')}>Explore as buyer</Button>
              <Button variant="secondary" size="lg" className="min-w-48" icon={<Store size={17} />} onClick={() => enter('seller')}>Open seller demo</Button>
            </div>
            <p className="mt-5 text-xs font-medium text-[#806F64]">Frontend-only demo. LocalStorage state, no payment or backend services.</p>
          </div>

          <div className="rounded-[30px] border border-[#DFD2C3] bg-white p-4 shadow-[0_30px_80px_rgba(69,46,31,0.16)]">
            <div className="overflow-hidden rounded-[22px] bg-[#F0E8DE]">
              <div className="relative aspect-[4/3]">
                <img src={featured.image} alt={featured.name} className="h-full w-full object-cover" />
                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#39734D] shadow-sm">Available now</span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-5 pb-5 pt-16 text-white">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-white/75">{featured.shopName}</p>
                  <h2 className="mt-1 text-xl font-bold">{featured.name}</h2>
                  <p className="mt-1 text-xl font-extrabold tabular-nums">{formatPrice(featured.price)}</p>
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-[72px_1fr_auto] items-center gap-3 rounded-2xl border border-[#E8DED2] bg-[#FCFAF7] p-3">
              <img src={auction.image} alt={auction.name} className="h-16 w-[72px] rounded-xl object-cover" />
              <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#A94738]">Live auction</p><p className="mt-1 truncate text-sm font-bold text-[#2C2420]">{auction.name}</p></div>
              <div className="rounded-xl bg-[#F4EDE5] px-3 py-2 text-center"><p className="text-lg font-extrabold">100</p><p className="text-[10px] font-bold uppercase text-[#806F64]">Score</p></div>
            </div>
          </div>
        </section>

        <section className="border-y border-[#E4D8C9] bg-white/60">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#80624A]">Built for the demo journey</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Everything needed to tell the REWORE story.</h2></div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon: Icon, title, text }) => <article key={title} className="rounded-3xl border border-[#E4D8C9] bg-white p-6 shadow-[0_10px_30px_rgba(55,38,25,0.05)]"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F0E8DE] text-[#5C4031]"><Icon size={20} /></div><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#6E5D52]">{text}</p></article>)}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#DCCEBF] bg-[#EFE4D7] p-8 sm:flex-row sm:items-center lg:p-10"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#80624A]">Ready to explore</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Choose a role and start the demo.</h2></div><div className="flex flex-wrap gap-3"><Button variant="primary" onClick={() => enter('buyer')}>Buyer experience</Button><Button variant="secondary" onClick={() => enter('seller')}>Seller workspace</Button></div></div>
        </section>
      </main>
    </div>
  );
}
