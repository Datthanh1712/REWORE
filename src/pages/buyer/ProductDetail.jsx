import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  Gavel,
  Heart,
  MessageCircle,
  RotateCcw,
  Ruler,
  Share2,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Truck,
  Users,
} from 'lucide-react';
import { getProductById, getProducts, getUserById } from '../../utils/storage';
import { formatPrice, holdItem, MIN_SCORE_TO_HOLD } from '../../utils/mvpLogic';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Countdown from '../../components/ui/Countdown';
import Modal from '../../components/ui/Modal';
import StatusBadge from '../../components/ui/StatusBadge';

const DEMO_USER_ID = 'user_001';

const TRUST_ITEMS = [
  { icon: ShieldCheck, title: 'Buyer protected', detail: 'Purchase with confidence' },
  { icon: Truck, title: 'Fast dispatch', detail: 'Ships within 24 hours' },
  { icon: RotateCcw, title: 'Honest listing', detail: 'Defects shown clearly' },
];

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImg, setActiveImg] = useState(0);
  const [modal, setModal] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const refresh = useCallback(() => {
    const nextProduct = getProductById(id);
    if (!nextProduct) {
      navigate('/home');
      return;
    }
    setProduct(nextProduct);
    setRelated(
      getProducts()
        .filter((item) => item.id !== id && item.status !== 'hidden')
        .sort((a, b) => Number(b.brand === nextProduct.brand) - Number(a.brand === nextProduct.brand))
        .slice(0, 4),
    );
  }, [id, navigate]);

  useEffect(() => {
    refresh();
    setActiveImg(0);
  }, [refresh]);

  if (!product) return null;

  const user = getUserById(DEMO_USER_ID);
  const canHold = user && user.creditScore >= MIN_SCORE_TO_HOLD;
  const isMine = product.currentHolderId === DEMO_USER_ID;
  const imageList = product.images?.length ? product.images : [product.image];

  const handleHold = () => {
    setLoading(true);
    window.setTimeout(() => {
      const nextResult = holdItem(id, DEMO_USER_ID);
      setResult(nextResult);
      setModal(true);
      setLoading(false);
      refresh();
    }, 450);
  };

  function HoldAction() {
    if (product.status === 'sold') {
      return <Button variant="muted" size="lg" className="flex-1" disabled>Sold</Button>;
    }
    if (product.status === 'auctioning') {
      return (
        <Button variant="primary" size="lg" className="flex-1" icon={<Gavel size={16} />}
          onClick={() => navigate(`/auction/${product.auctionId}`)}>
          Join Live Auction
        </Button>
      );
    }
    if (product.status === 'coming_soon') {
      const openingTime = product.dropTime
        ? new Date(product.dropTime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
        : 'Soon';
      return <Button variant="muted" size="lg" className="flex-1" disabled>Opens at {openingTime}</Button>;
    }
    if (product.status === 'holding' && isMine) {
      return <Button variant="gold" size="lg" className="flex-1" onClick={() => navigate(`/hold/${id}`)}>Continue Hold <ChevronRight size={16} /></Button>;
    }
    if (product.status === 'holding') {
      return (
        <Button variant="secondary" size="lg" className="flex-1" icon={<Users size={16} />}
          loading={loading} onClick={handleHold} disabled={!canHold}>
          Join Queue · {product.queue?.length || 0} waiting
        </Button>
      );
    }
    return (
      <Button variant="primary" size="lg" className="flex-1" icon={<Clock size={16} />}
        loading={loading} onClick={handleHold} disabled={!canHold}
        title={!canHold ? `Minimum credit score: ${MIN_SCORE_TO_HOLD}` : undefined}>
        Hold for 10 minutes
      </Button>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F4EE] animate-fade-in">
      <div className="mx-auto max-w-7xl px-3 py-5 sm:px-5 sm:py-7 lg:px-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-[#7A685D] transition hover:bg-white hover:text-[#4A3728]">
            <ArrowLeft size={16} /> Back to feed
          </button>
          <div className="hidden items-center gap-1 text-xs text-[#9A877A] sm:flex">
            <Link to="/home" className="hover:text-[#4A3728]">Home</Link>
            <ChevronRight size={12} />
            <span className="max-w-52 truncate text-[#6B584C]">{product.name}</span>
          </div>
        </div>

        <section className="overflow-hidden rounded-[28px] border border-[#E5DCCE] bg-white shadow-[0_20px_60px_rgba(74,55,40,0.10)]">
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1.08fr)_minmax(300px,.92fr)]">
            <div className="bg-[#EFE8DE] p-3 sm:p-4 lg:p-6">
              <div className="relative overflow-hidden rounded-2xl bg-[#E5DDD2] shadow-inner">
                <div className="aspect-[4/5] sm:aspect-[5/6] lg:aspect-[4/5]">
                  <img src={imageList[activeImg]} alt={product.name} className="h-full w-full object-cover" />
                </div>
                <div className="absolute left-3 top-3"><StatusBadge status={product.status} /></div>
                <div className="absolute right-3 top-3 flex gap-2">
                  <button type="button" aria-label="Save product" onClick={() => setSaved((value) => !value)}
                    className="rounded-full bg-white/90 p-2.5 text-[#4A3728] shadow-md backdrop-blur transition hover:scale-105">
                    <Heart size={18} className={saved ? 'fill-[#C4714A] text-[#C4714A]' : ''} />
                  </button>
                  <button type="button" aria-label="Share product" className="rounded-full bg-white/90 p-2.5 text-[#4A3728] shadow-md backdrop-blur transition hover:scale-105">
                    <Share2 size={18} />
                  </button>
                </div>
              </div>

              {imageList.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {imageList.map((image, index) => (
                    <button key={image} type="button" onClick={() => setActiveImg(index)}
                      aria-label={`View product image ${index + 1}`}
                      className={['h-16 w-16 flex-none overflow-hidden rounded-xl border-2 bg-white p-0.5 transition', index === activeImg ? 'border-[#4A3728] shadow-md' : 'border-transparent opacity-70 hover:opacity-100'].join(' ')}>
                      <img src={image} alt="" className="h-full w-full rounded-lg object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col border-[#E8DFD0] p-5 sm:border-l sm:p-6 lg:p-8">
              <div className="flex items-center gap-3 border-b border-[#F0E9E1] pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#4A3728] text-xs font-bold text-[#E8C97A]">TV</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-bold text-[#2C2420]">{product.shopName}</p>
                    <BadgeCheck size={15} className="fill-[#6B8CA0] text-white" />
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#8B7769]">
                    <Star size={11} className="fill-[#C9A84C] text-[#C9A84C]" /> 4.98 · 342 successful orders
                  </p>
                </div>
                <Button variant="ghost" size="xs" icon={<MessageCircle size={13} />}>Message</Button>
              </div>

              <div className="pt-6">
                <div className="mb-3 flex flex-wrap gap-2">
                  <Badge variant="info"><Store size={11} /> Curated vintage</Badge>
                  <Badge variant="success"><CheckCircle2 size={11} /> One of one</Badge>
                </div>
                <h1 className="font-serif text-[28px] font-bold leading-[1.08] text-[#251D19] lg:text-4xl">{product.name}</h1>
                <p className="mt-4 font-mono text-3xl font-bold tracking-tight text-[#4A3728] lg:text-4xl">
                  {product.status === 'auctioning' ? <span className="text-2xl text-red-600">Live Auction</span> : formatPrice(product.price)}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EEE7] px-3 py-1.5 text-xs font-semibold text-[#5F4C40]"><Tag size={12} /> {product.brand}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EEE7] px-3 py-1.5 text-xs font-semibold text-[#5F4C40]"><Ruler size={12} /> Size {product.size}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4F0] px-3 py-1.5 text-xs font-semibold text-[#4A7358]"><ShieldCheck size={12} /> {product.condition}</span>
                </div>
              </div>

              {product.status === 'holding' && product.holdExpiresAt && (
                <div className={['mt-5 rounded-2xl border p-4', isMine ? 'border-[#E8C97A]/50 bg-[#FBF5E6]' : 'border-[#E8DFD0] bg-[#F8F5F1]'].join(' ')}>
                  <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-[#8B6447]">
                    <span className="flex items-center gap-1.5"><Clock size={13} /> {isMine ? 'Your hold expires in' : 'Current hold ends in'}</span>
                    {product.queue?.length > 0 && <span>{product.queue.length} waiting</span>}
                  </div>
                  <Countdown targetDate={product.holdExpiresAt} urgent={120} />
                </div>
              )}

              {product.status === 'coming_soon' && product.dropTime && (
                <div className="mt-5 rounded-2xl border border-[#E8C97A]/40 bg-[#FBF5E6] p-4">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-[#9A7628]">Drop opens in</p>
                  <Countdown targetDate={product.dropTime} />
                </div>
              )}

              <div className="mt-6">
                <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-[#8B7769]">About this piece</h2>
                <p className="mt-2 text-sm leading-6 text-[#5F5149]">{product.description}</p>
              </div>

              {product.defects && !['None.', 'None visible.', 'None'].includes(product.defects) && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-amber-800"><AlertCircle size={13} /> Condition note</p>
                  <p className="mt-1 text-xs leading-5 text-amber-800/80">{product.defects}</p>
                </div>
              )}

              {!canHold && product.status === 'available' && (
                <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                  A minimum score of {MIN_SCORE_TO_HOLD} is required. Your score is {user?.creditScore ?? 0}.{' '}
                  <Link to="/credit-score" className="font-bold underline">View score</Link>
                </div>
              )}

              <div className="mt-6 flex gap-2 border-t border-[#F0E9E1] pt-5">
                <HoldAction />
                <button type="button" aria-label="Save product" onClick={() => setSaved((value) => !value)}
                  className={['rounded-xl border p-3 transition', saved ? 'border-[#C4714A] bg-[#FFF5F0] text-[#C4714A]' : 'border-[#DED4C7] text-[#7A685D] hover:border-[#A08060]'].join(' ')}>
                  <Heart size={20} className={saved ? 'fill-current' : ''} />
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] text-[#9A877A]">No payment required to hold · Your score: {user?.creditScore ?? 0}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 border-t border-[#E8DFD0] bg-[#FCFAF7] sm:grid-cols-3">
            {TRUST_ITEMS.map(({ icon: Icon, title, detail }, index) => (
              <div key={title} className={['flex items-center gap-3 px-5 py-4', index > 0 ? 'border-t border-[#E8DFD0] sm:border-l sm:border-t-0' : ''].join(' ')}>
                <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-[#F0E8DE] text-[#6B584C]"><Icon size={16} /></div>
                <div><p className="text-xs font-bold text-[#3E3028]">{title}</p><p className="mt-0.5 text-[10px] text-[#8B7769]">{detail}</p></div>
              </div>
            ))}
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-10 sm:mt-12">
            <div className="mb-5 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6B8CA0]">More to discover</p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#2C2420]">You might also like</h2>
              </div>
              <Link to="/home" className="flex items-center gap-1 text-xs font-semibold text-[#7A5C3E] hover:text-[#4A3728]">View feed <ChevronRight size={14} /></Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
              {related.map((item) => (
                <Link key={item.id} to={item.status === 'auctioning' ? `/auction/${item.auctionId}` : `/product/${item.id}`}
                  className="group overflow-hidden rounded-2xl border border-[#E5DCCE] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#F2EDE4]">
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute left-2 top-2"><StatusBadge status={item.status} /></div>
                  </div>
                  <div className="p-3.5">
                    <p className="text-[10px] font-semibold text-[#8B7769]">{item.shopName}</p>
                    <p className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-[#2C2420]">{item.name}</p>
                    <div className="mt-2 flex items-end justify-between gap-2">
                      <p className="font-mono text-sm font-bold text-[#4A3728]">{item.status === 'auctioning' ? 'Live bid' : formatPrice(item.price)}</p>
                      <span className="text-[10px] text-[#9A877A]">{item.size}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)}
        title={result?.success ? (result?.isQueue ? 'Joined the queue' : 'Item held') : 'Unable to hold'} size="sm">
        <p className="mb-4 text-sm leading-6 text-[#6B584C]">{result?.message}</p>
        {result?.isQueue && <p className="mb-4 rounded-xl bg-[#FBF5E6] p-3 text-sm font-bold text-[#9A7628]">Your queue position: #{result.position}</p>}
        {result?.success && !result?.isQueue && (
          <Button variant="primary" className="w-full" onClick={() => { setModal(false); navigate(`/hold/${id}`); }}>
            Continue to hold page <ChevronRight size={16} />
          </Button>
        )}
        {result?.creditBlocked && (
          <Button variant="secondary" className="mt-2 w-full" onClick={() => { setModal(false); navigate('/credit-score'); }}>
            View my credit score
          </Button>
        )}
      </Modal>
    </div>
  );
}
