import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  Bookmark,
  Clock3,
  Gavel,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from 'lucide-react';
import { getProducts, getUserById } from '../../utils/storage';
import { formatPrice, holdItem, MIN_SCORE_TO_HOLD } from '../../utils/mvpLogic';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Countdown from '../../components/ui/Countdown';
import Modal from '../../components/ui/Modal';
import StatusBadge from '../../components/ui/StatusBadge';
import StoryViewer from '../../components/ui/StoryViewer';
import { mockStories } from '../../data/mockStories';

const DEMO_USER_ID = 'user_001';

const SHOP_META = {
  ThreadsVault: { initials: 'TV', rating: '4.98', response: '98%', orders: 342, color: '#765846' },
  SoftCornerShop: { initials: 'SC', rating: '4.91', response: '96%', orders: 184, color: '#6B8CA0' },
  VaultHunter: { initials: 'VH', rating: '4.95', response: '99%', orders: 267, color: '#485F55' },
  LuxFinds: { initials: 'LF', rating: '4.97', response: '99%', orders: 189, color: '#866C78' },
};

function shopMeta(name) {
  return SHOP_META[name] || {
    initials: name?.slice(0, 2).toUpperCase() || 'RW',
    rating: '4.90',
    response: '95%',
    orders: 120,
    color: '#6B8CA0',
  };
}

const STORY_META = {
  live_drop: { label: 'Live Drop', ring: 'from-red-500 via-[#C4714A] to-[#E8C97A]', pill: 'bg-red-50 text-red-600' },
  upcoming_drop: { label: 'Upcoming', ring: 'from-[#C9A84C] via-[#E8C97A] to-[#6B8CA0]', pill: 'bg-amber-50 text-amber-700' },
  auction: { label: 'Auction', ring: 'from-[#6B8CA0] via-[#4A3728] to-[#C4714A]', pill: 'bg-[#EEF4F8] text-[#58798D]' },
  new_items: { label: 'New Items', ring: 'from-[#8A9E8A] via-[#6B8CA0] to-[#C9A84C]', pill: 'bg-emerald-50 text-emerald-700' },
};

function StoryRow({ stories, onSelect }) {

  return (
    <section className="overflow-hidden rounded-3xl border border-[#E8DFD0] bg-white px-4 py-5 shadow-sm sm:px-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6B8CA0]">Shop stories</p>
          <h1 className="mt-0.5 font-serif text-xl font-bold text-[#2C2420]">Fresh from the community</h1>
        </div>
        <Sparkles size={18} className="text-[#C9A84C]" />
      </div>
      <div className="flex gap-5 overflow-x-auto pb-1 scrollbar-hide">
        {stories.map((story, index) => {
          const meta = STORY_META[story.status] || STORY_META.new_items;
          return (
            <button type="button" key={story.id} onClick={() => onSelect(index)} aria-label={`View ${story.shopName} story`}
              className="group flex w-[76px] flex-none flex-col items-center text-center">
              <span className={['rounded-full bg-gradient-to-br p-[2px] transition-transform group-hover:scale-105', meta.ring].join(' ')}>
                <span className="block rounded-full bg-white p-[3px]">
                  <img src={story.shopAvatar} alt={story.shopName} className="h-14 w-14 rounded-full bg-[#F2EDE4] object-cover" />
                </span>
              </span>
              <span className="mt-2 w-full truncate text-xs font-semibold text-[#2C2420]">{story.shopName}</span>
              <span className={['mt-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide', meta.pill].join(' ')}>{meta.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function PostActionButton({ label, children, active = false, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label={label}
      className={['rounded-full p-2 transition-colors', active ? 'bg-[#F2EDE4] text-[#4A3728]' : 'text-[#4A3728] hover:bg-[#F2EDE4]'].join(' ')}>
      {children}
    </button>
  );
}

function ProductPost({ product, saved, onSave, onAction, actionLoading }) {
  const navigate = useNavigate();
  const meta = shopMeta(product.shopName);
  const isMine = product.currentHolderId === DEMO_USER_ID;

  const action = (() => {
    if (product.status === 'sold') return { label: 'Sold', disabled: true, variant: 'muted' };
    if (product.status === 'auctioning') return { label: 'View Auction', icon: <Gavel size={14} />, variant: 'primary' };
    if (product.status === 'coming_soon') {
      const time = product.dropTime
        ? new Date(product.dropTime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
        : '20:00';
      return { label: `Opens at ${time}`, disabled: true, variant: 'muted' };
    }
    if (product.status === 'holding' && isMine) return { label: 'Continue Hold', icon: <Clock3 size={14} />, variant: 'gold' };
    if (product.status === 'holding') return { label: 'Join Queue', icon: <Users size={14} />, variant: 'secondary' };
    return { label: 'Hold Item', icon: <Clock3 size={14} />, variant: 'primary' };
  })();

  return (
    <article className="overflow-hidden rounded-3xl border border-[#E8DFD0] bg-white shadow-[0_8px_30px_rgba(44,36,32,0.06)]">
      <header className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full text-xs font-bold text-white shadow-sm"
          style={{ backgroundColor: meta.color }}>
          {meta.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-sm font-bold text-[#2C2420]">{product.shopName}</span>
            <BadgeCheck size={15} className="flex-none fill-[#6B8CA0] text-white" />
          </div>
          <p className="text-[11px] text-[#8B7769]">Curated vintage · Ho Chi Minh City</p>
        </div>
        <StatusBadge status={product.status} />
        <button type="button" aria-label="More options" className="rounded-full p-1.5 text-[#7A5C3E] hover:bg-[#F2EDE4]">
          <MoreHorizontal size={20} />
        </button>
      </header>

      <Link to={`/product/${product.id}`} className="block bg-[#F2EDE4]">
        <div className="relative aspect-[4/5] overflow-hidden sm:aspect-square">
          <img src={product.image} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]" />
          {product.status === 'sold' && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#1A1410]/35">
              <span className="rounded-full bg-white/95 px-5 py-2 text-sm font-bold uppercase tracking-widest text-[#2C2420]">Sold</span>
            </div>
          )}
        </div>
      </Link>

      <div className="px-4 pb-5 pt-3 sm:px-5">
        <div className="flex items-center gap-0.5">
          <PostActionButton label="Like"><Heart size={21} /></PostActionButton>
          <PostActionButton label="Comment" onClick={() => navigate(`/product/${product.id}`)}><MessageCircle size={21} /></PostActionButton>
          <PostActionButton label="Share"><Send size={20} /></PostActionButton>
          <PostActionButton label="Save" active={saved} onClick={onSave}>
            <Bookmark size={21} className={saved ? 'fill-current' : ''} />
          </PostActionButton>
          <Button variant={action.variant} size="sm" className="ml-auto min-w-[128px]" icon={action.icon}
            disabled={action.disabled} loading={actionLoading} onClick={() => onAction(product)}>
            {action.label}
          </Button>
        </div>

        {product.status === 'coming_soon' && product.dropTime && (
          <div className="mt-2 flex items-center gap-2 rounded-xl bg-[#FBF5E6] px-3 py-2 text-xs text-[#9A7628]">
            <Zap size={13} />
            <span>Drop opens in</span>
            <Countdown targetDate={product.dropTime} compact className="font-semibold" />
          </div>
        )}

        <div className="mt-3 flex flex-col items-start gap-2 sm:flex-row sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <Link to={`/product/${product.id}`} className="font-serif text-lg font-bold leading-snug text-[#2C2420] hover:text-[#7A5C3E]">
              {product.name}
            </Link>
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#695A51]">
              <span className="mr-1 font-semibold text-[#2C2420]">{product.shopName}</span>
              {product.description}
            </p>
          </div>
          <p className="flex-none font-mono text-base font-bold text-[#4A3728] sm:text-right">
            {product.status === 'auctioning' ? 'Live bid' : formatPrice(product.price)}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {[product.brand, `Size ${product.size}`, product.condition].map((value) => (
            <span key={value} className="rounded-full bg-[#F2EDE4] px-2.5 py-1 text-[11px] font-medium text-[#6B584C]">{value}</span>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-[#EEE7DE] bg-[#FCFAF7] px-3 py-3 text-center">
          <div><p className="flex items-center justify-center gap-1 text-xs font-bold text-[#2C2420]"><Star size={12} className="fill-[#C9A84C] text-[#C9A84C]" /> {meta.rating}</p><p className="mt-0.5 text-[10px] text-[#8B7769]">Rating</p></div>
          <div className="border-x border-[#E8DFD0]"><p className="text-xs font-bold text-[#2C2420]">{meta.response}</p><p className="mt-0.5 text-[10px] text-[#8B7769]">Response</p></div>
          <div><p className="text-xs font-bold text-[#2C2420]">{meta.orders}</p><p className="mt-0.5 text-[10px] text-[#8B7769]">Orders</p></div>
        </div>
      </div>
    </article>
  );
}

function RightSidebar({ products, user }) {
  const upcoming = products.filter((p) => p.status === 'coming_soon').slice(0, 2);
  const auctions = products.filter((p) => p.status === 'auctioning').slice(0, 2);
  const suggestions = Object.entries(SHOP_META).slice(0, 3);

  return (
    <aside className="sticky top-24 hidden h-fit w-[300px] flex-none space-y-4 lg:block">
      <div className="rounded-3xl border border-[#E8DFD0] bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <img src={user?.avatar} alt={user?.name} className="h-12 w-12 rounded-full bg-[#F2EDE4]" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[#2C2420]">{user?.name}</p>
            <p className="text-xs text-[#8B7769]">{user?.username}</p>
          </div>
          <Link to="/credit-score" className="text-xs font-semibold text-[#6B8CA0]">View</Link>
        </div>
        <Link to="/credit-score" className="mt-4 flex items-center justify-between rounded-2xl bg-[#F2EDE4] px-3.5 py-3">
          <span className="flex items-center gap-2 text-xs font-semibold text-[#4A3728]"><ShieldCheck size={15} /> Credit score</span>
          <Badge variant={user?.creditScore >= MIN_SCORE_TO_HOLD ? 'success' : 'danger'}>{user?.creditScore ?? 100}</Badge>
        </Link>
      </div>

      <div className="rounded-3xl border border-[#E8DFD0] bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-bold text-[#2C2420]">Suggested shops</h2><span className="text-[11px] text-[#6B8CA0]">For you</span></div>
        <div className="space-y-4">
          {suggestions.map(([name, meta]) => (
            <div key={name} className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-bold text-white" style={{ backgroundColor: meta.color }}>{meta.initials}</div>
              <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-[#2C2420]">{name} <BadgeCheck size={12} className="inline fill-[#6B8CA0] text-white" /></p><p className="text-[10px] text-[#8B7769]">{meta.rating} rating</p></div>
              <button className="text-[11px] font-bold text-[#6B8CA0]">Follow</button>
            </div>
          ))}
        </div>
      </div>

      {(upcoming.length > 0 || auctions.length > 0) && (
        <div className="rounded-3xl border border-[#E8DFD0] bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-bold text-[#2C2420]">Happening soon</h2>
          <div className="space-y-3">
            {[...upcoming, ...auctions].slice(0, 3).map((product) => (
              <Link key={product.id} to={product.status === 'auctioning' ? `/auction/${product.auctionId}` : `/product/${product.id}`} className="flex gap-3 group">
                <img src={product.image} alt={product.name} className="h-12 w-12 rounded-xl object-cover" />
                <div className="min-w-0 flex-1"><p className="line-clamp-1 text-xs font-semibold text-[#2C2420] group-hover:text-[#7A5C3E]">{product.name}</p><p className="mt-0.5 text-[10px] font-semibold text-[#6B8CA0]">{product.status === 'auctioning' ? 'Hot auction' : 'Upcoming drop'}</p></div>
              </Link>
            ))}
          </div>
          <Link to="/auctions" className="mt-4 block text-center text-xs font-semibold text-[#7A5C3E]">Explore all activity</Link>
        </div>
      )}
    </aside>
  );
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [saved, setSaved] = useState(() => new Set());
  const [loadingId, setLoadingId] = useState(null);
  const [warningOpen, setWarningOpen] = useState(false);
  const [activeStoryIndex, setActiveStoryIndex] = useState(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q')?.trim().toLowerCase() || '';

  const refresh = () => setProducts(getProducts().filter((p) => p.status !== 'hidden'));
  useEffect(() => { refresh(); }, []);
  useEffect(() => {
    document.body.classList.toggle('story-viewer-open', activeStoryIndex !== null);
    return () => document.body.classList.remove('story-viewer-open');
  }, [activeStoryIndex]);

  const user = getUserById(DEMO_USER_ID);
  const feed = products.filter((product) => !query || [product.name, product.brand, product.shopName].some((value) => value?.toLowerCase().includes(query)));

  const toggleSaved = (id) => {
    setSaved((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleAction = (product) => {
    if (product.status === 'auctioning') { navigate(`/auction/${product.auctionId}`); return; }
    if (product.currentHolderId === DEMO_USER_ID) { navigate(`/hold/${product.id}`); return; }
    if ((user?.creditScore ?? 0) < MIN_SCORE_TO_HOLD) { setWarningOpen(true); return; }

    setLoadingId(product.id);
    const result = holdItem(product.id, DEMO_USER_ID);
    setLoadingId(null);
    refresh();
    if (result.success) navigate(`/hold/${product.id}`);
    else if (result.creditBlocked) setWarningOpen(true);
  };

  const handleViewStoryProduct = (story) => {
    setActiveStoryIndex(null);
    const storyProduct = products.find((item) => item.id === story.productPreview.id);
    if (story.status === 'auction' && storyProduct?.auctionId) navigate(`/auction/${storyProduct.auctionId}`);
    else navigate(`/product/${story.productPreview.id}`);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-6">
      <div className="mx-auto flex max-w-[1000px] items-start gap-7 px-0 py-5 sm:px-5 sm:py-8">
        <main className="min-w-0 w-full max-w-[640px] space-y-6">
          <StoryRow stories={mockStories} onSelect={setActiveStoryIndex} />

          {query && (
            <div className="px-4 sm:px-0">
              <p className="text-sm text-[#8B7769]">Showing posts for <strong className="text-[#2C2420]">“{searchParams.get('q')}”</strong></p>
            </div>
          )}

          <div className="space-y-6">
            {feed.map((product) => (
              <ProductPost key={product.id} product={product} saved={saved.has(product.id)}
                onSave={() => toggleSaved(product.id)} onAction={handleAction} actionLoading={loadingId === product.id} />
            ))}
          </div>

          {feed.length === 0 && (
            <div className="rounded-3xl border border-[#E8DFD0] bg-white px-6 py-16 text-center">
              <Sparkles size={30} className="mx-auto text-[#D4C5B0]" />
              <p className="mt-3 font-serif text-xl font-bold text-[#2C2420]">No posts found</p>
              <p className="mt-1 text-sm text-[#8B7769]">Try a different shop, brand, or product name.</p>
            </div>
          )}
        </main>

        <RightSidebar products={products} user={user} />
      </div>

      <Modal isOpen={warningOpen} onClose={() => setWarningOpen(false)} title="Credit score required" size="sm">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600"><ShieldCheck size={23} /></div>
          <p className="text-sm leading-relaxed text-[#695A51]">A score of at least {MIN_SCORE_TO_HOLD} is required to hold an item or join its queue. Your current score is {user?.creditScore ?? 0}.</p>
          <Button className="mt-5 w-full" onClick={() => navigate('/credit-score')}>View Credit Score</Button>
        </div>
      </Modal>

      {activeStoryIndex !== null && (
        <StoryViewer
          stories={mockStories}
          activeIndex={activeStoryIndex}
          onChange={setActiveStoryIndex}
          onClose={() => setActiveStoryIndex(null)}
          onView={handleViewStoryProduct}
        />
      )}
    </div>
  );
}
