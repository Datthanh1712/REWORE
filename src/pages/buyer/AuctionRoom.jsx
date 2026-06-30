import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Gavel, MessageCircle, Trophy, TrendingUp, Users, Zap } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Countdown from '../../components/ui/Countdown';
import Modal from '../../components/ui/Modal';
import { getAuctionById, getUserById, updateAuction } from '../../utils/storage';
import { ANTI_SNIPE_THRESHOLD_S, MIN_SCORE_TO_HOLD, endAuction, formatPrice, placeBid } from '../../utils/mvpLogic';

const DEMO_USER_ID = 'user_001';
const QUICK_BIDS = [50000, 100000, 200000];

const BOT_BIDDERS = [
  { name: 'Mi Tran', username: '@mitran', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=mi&backgroundColor=ffd5dc' },
  { name: 'Jake Vu', username: '@jakevintage', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=jake&backgroundColor=c0aede' },
];

function clampScore(score) {
  const numeric = Number(score);
  if (!Number.isFinite(numeric)) return 100;
  return Math.max(0, Math.min(100, Math.round(numeric)));
}

export default function AuctionRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [auction, setAuction] = useState(null);
  const [bidInput, setBidInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [antiSnipeMsg, setAntiSnipeMsg] = useState(null);
  const [winnerModal, setWinnerModal] = useState(false);
  const bidsEndRef = useRef(null);
  const pollingRef = useRef(null);

  const refresh = useCallback(() => {
    const nextAuction = getAuctionById(id);
    if (!nextAuction) return;

    if (nextAuction.status === 'live' && new Date(nextAuction.endsAt) < new Date()) {
      endAuction(id);
      setAuction(getAuctionById(id));
      setWinnerModal(true);
      return;
    }

    setAuction(nextAuction);
  }, [id]);

  useEffect(() => {
    refresh();
    pollingRef.current = window.setInterval(refresh, 2000);
    return () => window.clearInterval(pollingRef.current);
  }, [refresh]);

  useEffect(() => {
    bidsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [auction?.bids]);

  if (!auction) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-20 text-center text-[#A08060] sm:px-6 lg:px-8">
        Auction not found.
      </div>
    );
  }

  const user = getUserById(DEMO_USER_ID);
  const userScore = clampScore(user?.creditScore);
  const canBid = userScore >= (auction.minCreditScore || MIN_SCORE_TO_HOLD);
  const currentPrice = auction.currentBid || auction.startingPrice;
  const minNextBid = currentPrice + auction.bidStep;
  const isEnded = auction.status === 'ended';
  const isMyBid = auction.topBidder?.id === DEMO_USER_ID;
  const secsLeft = auction.endsAt ? Math.max(0, (new Date(auction.endsAt) - Date.now()) / 1000) : 0;

  const handleBid = (amount) => {
    const bidAmount = amount || Number(bidInput);
    if (!bidAmount || Number.isNaN(bidAmount)) {
      setFeedback({ type: 'error', text: 'Enter a valid bid amount.' });
      return;
    }

    setPlacing(true);
    setFeedback(null);

    window.setTimeout(() => {
      const result = placeBid(id, DEMO_USER_ID, bidAmount);
      setPlacing(false);

      if (result.success) {
        setBidInput('');
        if (result.antiSnipeTriggered) {
          setAntiSnipeMsg('Anti-snipe: +1 minute added.');
          window.setTimeout(() => setAntiSnipeMsg(null), 4000);
        }
        setFeedback({ type: 'success', text: result.message });
      } else {
        setFeedback({ type: 'error', text: result.message });
      }

      refresh();
    }, 400);
  };

  const handleSimBotBid = () => {
    const bot = BOT_BIDDERS[Math.floor(Math.random() * BOT_BIDDERS.length)];
    const amount = currentPrice + auction.bidStep + Math.floor(Math.random() * 5) * 10000;
    const latestAuction = getAuctionById(id);
    if (!latestAuction || latestAuction.status !== 'live') return;

    const newBid = {
      userId: 'bot',
      name: bot.name,
      username: bot.username,
      avatar: bot.avatar,
      amount,
      time: new Date().toISOString(),
    };

    updateAuction(id, {
      currentBid: amount,
      topBidder: { id: 'bot', name: bot.name, username: bot.username, avatar: bot.avatar },
      bids: [...latestAuction.bids, newBid],
    });
    refresh();
  };

  const handleEndAuction = () => {
    endAuction(id);
    refresh();
    setWinnerModal(true);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF7F2]">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/auctions')}
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-[#7A685D] transition hover:bg-white hover:text-[#4A3728]"
          >
            <ArrowLeft size={16} /> Back to auctions
          </button>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#7A5C3E]">
            {auction.status === 'live' ? (
              <>
                <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                Live
              </>
            ) : (
              'Auction ended'
            )}
            <span className="hidden items-center gap-1 sm:inline-flex">
              <Users size={12} /> {auction.watchers} watching
            </span>
          </div>
        </div>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,52%)_minmax(360px,480px)] lg:items-start lg:justify-center">
          <div className="overflow-hidden rounded-[24px] border border-[#E8DFD0] bg-white shadow-[0_16px_44px_rgba(44,36,32,0.08)]">
            <div className="bg-[#F2EDE4] p-3 sm:p-4">
              <div className="relative aspect-[16/10] max-h-[500px] overflow-hidden rounded-2xl bg-[#E8DFD0]">
                <img src={auction.image} alt={auction.title} className="h-full w-full object-cover" />
                <div className="absolute left-3 top-3">
                  {auction.status === 'live' ? <Badge variant="live" dot>Live auction</Badge> : <Badge variant="muted">Ended</Badge>}
                </div>
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A08060]">{auction.shopName}</p>
              <h1 className="mt-2 max-w-3xl font-serif text-3xl font-bold leading-tight text-[#2C2420] sm:text-4xl">
                {auction.title}
              </h1>
              <p className="mt-3 text-sm leading-6 text-[#6B584C]">
                Bid on this curated piece with localStorage demo state. No real payment, shipping, backend, or WebSocket is used.
              </p>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-[24px] border border-[#E8DFD0] bg-white p-5 text-center shadow-sm sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A08060]">
                {auction.currentBid ? 'Current highest bid' : 'Starting bid'}
              </p>
              <p className={['mt-2 font-mono text-[32px] font-bold leading-none sm:text-[38px]', isEnded ? 'text-[#4A3728]' : 'text-[#B94A3A]'].join(' ')}>
                {formatPrice(currentPrice)}
              </p>
              {auction.topBidder && (
                <div className="mt-4 flex items-center justify-center gap-2">
                  <img
                    src={auction.topBidder.avatar || `https://api.dicebear.com/7.x/notionists/svg?seed=${auction.topBidder.name}`}
                    alt={auction.topBidder.name}
                    className="h-8 w-8 rounded-full bg-[#F2EDE4]"
                  />
                  <span className="text-sm font-semibold text-[#2C2420]">{auction.topBidder.name}</span>
                  <Badge variant={isMyBid ? 'gold' : 'default'} className="text-[10px] py-0">
                    <Trophy size={10} /> {isMyBid ? 'Your bid' : 'Top bidder'}
                  </Badge>
                </div>
              )}
            </div>

            {!isEnded && (
              <div className="rounded-[24px] border border-[#E8DFD0] bg-[#F7F4F0] p-5">
                <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-[#7A5C3E]">
                  <span>Time remaining</span>
                  {secsLeft <= ANTI_SNIPE_THRESHOLD_S && <span className="inline-flex items-center gap-1 text-[#B94A3A]"><Zap size={12} /> Anti-snipe</span>}
                </div>
                <Countdown targetDate={auction.endsAt} urgent={ANTI_SNIPE_THRESHOLD_S} />
                {antiSnipeMsg && (
                  <div className="mt-3 rounded-xl bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-800">
                    {antiSnipeMsg}
                  </div>
                )}
              </div>
            )}

            {!isEnded && (
              <div className="rounded-[24px] border border-[#E8DFD0] bg-white p-5 shadow-sm">
                {!canBid ? (
                  <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3">
                    <AlertCircle size={16} className="mt-0.5 flex-none text-red-500" />
                    <div>
                      <p className="text-xs font-bold text-red-700">Credit score too low to bid</p>
                      <p className="mt-0.5 text-xs text-red-600">
                        Your score: {userScore}. Required: {auction.minCreditScore || MIN_SCORE_TO_HOLD}.{' '}
                        <Link to="/credit-score" className="font-bold underline">View score</Link>
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-[#A08060]">
                      Min next bid: <strong className="font-mono text-[#4A3728]">{formatPrice(minNextBid)}</strong>
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {QUICK_BIDS.map((step) => {
                        const amount = currentPrice + step;
                        return (
                          <Button key={step} variant="secondary" size="sm" onClick={() => handleBid(amount)} disabled={placing || isMyBid}>
                            +{formatPrice(step)}
                          </Button>
                        );
                      })}
                    </div>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#A08060]">VND</span>
                        <input
                          type="number"
                          value={bidInput}
                          onChange={(event) => setBidInput(event.target.value)}
                          onKeyDown={(event) => event.key === 'Enter' && handleBid()}
                          placeholder={String(minNextBid)}
                          className="input-base h-11 pl-12 font-mono text-sm"
                        />
                      </div>
                      <Button variant="primary" size="md" icon={<Gavel size={15} />} loading={placing} disabled={!bidInput || isMyBid} onClick={() => handleBid()}>
                        Place bid
                      </Button>
                    </div>
                    {isMyBid && (
                      <p className="flex items-center justify-center gap-1 text-xs font-semibold text-[#9A7628]">
                        <Trophy size={12} /> You are the highest bidder.
                      </p>
                    )}
                  </div>
                )}

                {feedback && (
                  <div className={['mt-3 rounded-xl px-3 py-2 text-xs', feedback.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'].join(' ')}>
                    {feedback.text}
                  </div>
                )}
              </div>
            )}

            {!isEnded && (
              <div className="rounded-2xl border border-[#E8DFD0] bg-[#FCFAF7] p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A08060]">Demo controls</p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Button variant="ghost" size="xs" icon={<TrendingUp size={12} />} onClick={handleSimBotBid}>
                    Simulate bot bid
                  </Button>
                  <Button variant="ghost" size="xs" className="text-[#B94A3A] hover:bg-red-50" onClick={handleEndAuction}>
                    End auction now
                  </Button>
                </div>
              </div>
            )}

            <div className="overflow-hidden rounded-[24px] border border-[#E8DFD0] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#E8DFD0] bg-[#F7F4F0] px-4 py-3.5">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#4A3728]">
                  <TrendingUp size={14} /> Bid history
                </h2>
                <span className="text-xs text-[#A08060]">{auction.bids?.length || 0} bids</span>
              </div>
              <div className="max-h-64 divide-y divide-[#F2EDE4] overflow-y-auto">
                {[...(auction.bids || [])].reverse().map((bid, index) => (
                  <div key={`${bid.time}-${index}`} className={['flex items-center gap-3 px-4 py-3', bid.userId === DEMO_USER_ID ? 'bg-[#FBF5E6]' : 'hover:bg-[#FDFAF7]'].join(' ')}>
                    <img
                      src={bid.avatar || `https://api.dicebear.com/7.x/notionists/svg?seed=${bid.name}`}
                      alt={bid.name}
                      className="h-8 w-8 flex-none rounded-full bg-[#F2EDE4]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#2C2420]">
                        {bid.name} {bid.userId === DEMO_USER_ID && <Badge variant="gold" className="ml-1 text-[9px] py-0">You</Badge>}
                      </p>
                      <p className="text-[10px] text-[#A08060]">{new Date(bid.time).toLocaleTimeString('vi-VN')}</p>
                    </div>
                    <p className="font-mono text-sm font-bold text-[#4A3728]">{formatPrice(bid.amount)}</p>
                    {index === 0 && <Badge variant="live" className="text-[9px]">Latest</Badge>}
                  </div>
                ))}
                {(!auction.bids || auction.bids.length === 0) && (
                  <p className="py-8 text-center text-sm text-[#A08060]">No bids yet. Be the first.</p>
                )}
                <div ref={bidsEndRef} />
              </div>
            </div>
          </aside>
        </section>
      </div>

      <Modal isOpen={winnerModal} onClose={() => setWinnerModal(false)} title="Auction ended" size="sm">
        {auction.winner ? (
          <div className="space-y-3 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FBF5E6]">
              <Trophy size={28} className="text-[#C9A84C]" />
            </div>
            <p className="font-serif text-xl font-bold text-[#2C2420]">{auction.winner.name} won</p>
            <p className="font-mono text-3xl font-bold text-[#4A3728]">{formatPrice(auction.winner.amount)}</p>
            <p className="text-sm text-[#A08060]">{auction.bids?.length || 0} bids placed</p>
            {auction.winner.id === DEMO_USER_ID && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-3">
                <p className="text-sm font-semibold text-green-700">You won this auction.</p>
              </div>
            )}
            <Button variant="primary" className="w-full" icon={<MessageCircle size={15} />} onClick={() => setWinnerModal(false)}>
              Close result
            </Button>
          </div>
        ) : (
          <div className="py-4 text-center">
            <p className="text-[#A08060]">Auction ended with no bids.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
