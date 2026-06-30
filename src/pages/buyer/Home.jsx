import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BadgeCheck, Bookmark, Clock3, Gavel, Heart, MessageCircle, Send, ShieldCheck, Sparkles, Star, Store, Users } from 'lucide-react';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import StatusBadge from '../../components/ui/StatusBadge';
import StoryViewer from '../../components/ui/StoryViewer';
import { mockStories } from '../../data/mockStories';
import { formatPrice, holdItem, MIN_SCORE_TO_HOLD } from '../../utils/mvpLogic';
import { getProducts, getUserById } from '../../utils/storage';

const USER_ID = 'user_001';
const SHOPS = {
  ThreadsVault: { initials: 'TV', rating: '4.98', color: '#6B4E3D' },
  SoftCornerShop: { initials: 'SC', rating: '4.91', color: '#52798C' },
  VaultHunter: { initials: 'VH', rating: '4.95', color: '#4E6B5D' },
  LuxFinds: { initials: 'LF', rating: '4.97', color: '#806675' },
};

const score = (value) => Math.max(0, Math.min(100, Number(value) || 100));

function Stories({ onSelect }) {
  return <section className="rounded-3xl border border-[#E4D8C9] bg-white p-5 shadow-[0_12px_34px_rgba(55,38,25,0.06)]"><div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.15em] text-[#80624A]">Shop stories</p><h1 className="mt-1 text-xl font-extrabold text-[#241B16]">Fresh from the community</h1></div><Sparkles size={19} className="text-[#C9A646]" /></div><div className="flex gap-4 overflow-x-auto pb-1 scrollbar-hide">{mockStories.map((story, index) => <button key={story.id} onClick={() => onSelect(index)} className="w-[74px] flex-none text-center"><span className="mx-auto block h-14 w-14 rounded-2xl bg-[#F1E8DE] p-0.5 ring-2 ring-[#D5B060]"><img src={story.shopAvatar} alt={story.shopName} className="h-full w-full rounded-[13px] object-cover" /></span><span className="mt-2 block truncate text-xs font-bold text-[#332720]">{story.shopName}</span><span className="mt-0.5 block text-[10px] font-semibold uppercase text-[#8A7465]">{story.status.replaceAll('_', ' ')}</span></button>)}</div></section>;
}

function FeedCard({ product, saved, onSave, onAction, loading }) {
  const meta = SHOPS[product.shopName] || { initials: 'RW', rating: '4.90', color: '#6B4E3D' };
  const action = product.status === 'auctioning' ? { label: 'View auction', icon: <Gavel size={15} /> } : product.currentHolderId === USER_ID ? { label: 'Continue hold', icon: <Clock3 size={15} /> } : { label: product.status === 'holding' ? 'Join queue' : 'Hold item', icon: product.status === 'holding' ? <Users size={15} /> : <Clock3 size={15} /> };
  const disabled = ['sold', 'coming_soon'].includes(product.status);

  return <article className="overflow-hidden rounded-3xl border border-[#E4D8C9] bg-white shadow-[0_16px_42px_rgba(55,38,25,0.07)]">
    <div className="flex items-center gap-3 px-5 py-4"><div className="flex h-11 w-11 items-center justify-center rounded-2xl text-xs font-extrabold text-white" style={{ backgroundColor: meta.color }}>{meta.initials}</div><div className="min-w-0 flex-1"><p className="flex items-center gap-1.5 text-sm font-bold text-[#241B16]">{product.shopName}<BadgeCheck size={15} className="fill-[#52798C] text-white" /></p><p className="mt-0.5 text-xs text-[#78685E]">Curated in Ho Chi Minh City</p></div><StatusBadge status={product.status} /></div>
    <Link to={`/product/${product.id}`} className="block bg-[#EEE6DC]"><div className="relative aspect-[4/3] max-h-[420px] overflow-hidden"><img src={product.image} alt={product.name} className="h-full w-full object-cover transition duration-500 hover:scale-[1.025]" /></div></Link>
    <div className="p-5">
      <div className="flex items-start justify-between gap-5"><div className="min-w-0"><Link to={`/product/${product.id}`} className="text-xl font-extrabold leading-tight text-[#241B16] hover:text-[#684A38]">{product.name}</Link><p className="mt-2 line-clamp-2 text-sm leading-6 text-[#66564C]">{product.description}</p></div><p className="flex-none text-xl font-extrabold tabular-nums text-[#4A2F22]">{product.status === 'auctioning' ? 'Live bid' : formatPrice(product.price)}</p></div>
      <div className="mt-4 flex flex-wrap gap-2">{[product.brand, `Size ${product.size}`, product.condition].map((item) => <span key={item} className="rounded-full bg-[#F2ECE5] px-3 py-1.5 text-xs font-bold text-[#675044]">{item}</span>)}</div>
      <div className="mt-5 flex items-center border-t border-[#EEE5DB] pt-4"><div className="flex items-center gap-1"><button className="rounded-xl p-2 text-[#5C473B] hover:bg-[#F3EDE6]"><Heart size={20} /></button><button className="rounded-xl p-2 text-[#5C473B] hover:bg-[#F3EDE6]"><MessageCircle size={20} /></button><button className="rounded-xl p-2 text-[#5C473B] hover:bg-[#F3EDE6]"><Send size={19} /></button><button onClick={onSave} className="rounded-xl p-2 text-[#5C473B] hover:bg-[#F3EDE6]"><Bookmark size={20} className={saved ? 'fill-current' : ''} /></button></div><Button size="sm" className="ml-auto min-w-32" icon={action.icon} loading={loading} disabled={disabled} onClick={() => onAction(product)}>{disabled ? (product.status === 'sold' ? 'Sold' : 'Coming soon') : action.label}</Button></div>
      <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#FBF8F4] px-4 py-3 text-xs text-[#6D5A4E]"><span className="flex items-center gap-1.5 font-bold"><Star size={13} className="fill-[#C9A646] text-[#C9A646]" /> {meta.rating} shop rating</span><span>Protected demo flow</span></div>
    </div>
  </article>;
}

function Sidebar({ user, products }) {
  return <aside className="sticky top-24 hidden space-y-5 lg:block"><section className="rounded-3xl border border-[#E4D8C9] bg-[#4A2F22] p-6 text-white shadow-lg"><div className="flex items-center gap-3"><img src={user?.avatar} alt={user?.name} className="h-12 w-12 rounded-2xl bg-white/10 object-cover" /><div><p className="font-bold">{user?.name}</p><p className="text-xs text-white/65">{user?.username}</p></div></div><Link to="/credit-score" className="mt-5 flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3"><span className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={16} /> Buyer trust score</span><strong className="text-xl">{score(user?.creditScore)}</strong></Link></section><section className="rounded-3xl border border-[#E4D8C9] bg-white p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-extrabold">Suggested shops</h2><Store size={17} className="text-[#80624A]" /></div><div className="space-y-4">{Object.entries(SHOPS).slice(0, 3).map(([name, meta]) => <div key={name} className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-2xl text-xs font-bold text-white" style={{ backgroundColor: meta.color }}>{meta.initials}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{name}</p><p className="text-xs text-[#78685E]">{meta.rating} rating</p></div><button className="text-xs font-bold text-[#6E4B38]">Follow</button></div>)}</div></section><section className="rounded-3xl border border-[#E4D8C9] bg-white p-5"><h2 className="mb-4 font-extrabold">Happening soon</h2><div className="space-y-4">{products.filter((p) => ['coming_soon', 'auctioning'].includes(p.status)).slice(0, 3).map((p) => <Link key={p.id} to={p.status === 'auctioning' ? `/auction/${p.auctionId}` : `/product/${p.id}`} className="flex gap-3"><img src={p.image} alt={p.name} className="h-14 w-14 rounded-2xl object-cover" /><div className="min-w-0"><p className="line-clamp-2 text-sm font-bold leading-5">{p.name}</p><p className="mt-1 text-xs font-semibold text-[#8A674F]">{p.status === 'auctioning' ? 'Live auction' : 'Upcoming drop'}</p></div></Link>)}</div></section></aside>;
}

export default function Home() {
  const [products, setProducts] = useState([]); const [saved, setSaved] = useState(new Set()); const [loading, setLoading] = useState(null); const [warning, setWarning] = useState(false); const [story, setStory] = useState(null); const [searchParams] = useSearchParams(); const navigate = useNavigate();
  const refresh = () => setProducts(getProducts().filter((p) => p.status !== 'hidden'));
  useEffect(() => { refresh(); }, []);
  const user = getUserById(USER_ID); const query = searchParams.get('q')?.toLowerCase() || ''; const feed = products.filter((p) => !query || [p.name, p.brand, p.shopName].some((v) => v?.toLowerCase().includes(query)));
  const act = (p) => { if (p.status === 'auctioning') return navigate(`/auction/${p.auctionId}`); if (p.currentHolderId === USER_ID) return navigate(`/hold/${p.id}`); if (score(user?.creditScore) < MIN_SCORE_TO_HOLD) return setWarning(true); setLoading(p.id); const result = holdItem(p.id, USER_ID); setLoading(null); refresh(); if (result.success) navigate(`/hold/${p.id}`); };
  return <div className="min-h-screen bg-[#F8F3EA]"><div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,680px)_340px] lg:justify-center lg:px-8"><main className="space-y-7"><Stories onSelect={setStory} />{feed.map((p) => <FeedCard key={p.id} product={p} saved={saved.has(p.id)} loading={loading === p.id} onSave={() => setSaved((current) => { const next = new Set(current); if (next.has(p.id)) next.delete(p.id); else next.add(p.id); return next; })} onAction={act} />)}</main><Sidebar user={user} products={products} /></div><Modal isOpen={warning} onClose={() => setWarning(false)} title="Credit score required" size="sm"><div className="text-center"><ShieldCheck size={28} className="mx-auto text-[#A94738]" /><p className="mt-4 text-sm leading-6 text-[#66564C]">A score of at least {MIN_SCORE_TO_HOLD} is required for holds and queues.</p><Button className="mt-5 w-full" onClick={() => navigate('/credit-score')}>View credit score</Button></div></Modal>{story !== null && <StoryViewer stories={mockStories} activeIndex={story} onChange={setStory} onClose={() => setStory(null)} onView={(s) => { setStory(null); navigate(`/product/${s.productPreview.id}`); }} />}</div>;
}
