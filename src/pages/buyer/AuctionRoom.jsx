import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getAuctionById } from '../../utils/storage';
import { getUserById } from '../../utils/storage';
import { placeBid, endAuction, formatPrice, ANTI_SNIPE_THRESHOLD_S, getCreditLevel, MIN_SCORE_TO_HOLD } from '../../utils/mvpLogic';
import Countdown from '../../components/ui/Countdown';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import { ArrowLeft, Gavel, Trophy, TrendingUp, MessageCircle, AlertCircle, Zap, Users } from 'lucide-react';

const DEMO_USER_ID = 'user_001';
const QUICK_BIDS   = [50000, 100000, 200000];

// Simulated bot bidder names
const BOT_BIDDERS = [
  { name: 'Mi Tran', username: '@mitran', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=mi&backgroundColor=ffd5dc' },
  { name: 'Jake Vu', username: '@jakevintage', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=jake&backgroundColor=c0aede' },
];

export default function AuctionRoom() {
  const { id }  = useParams();
  const navigate = useNavigate();
  const [auction, setAuction]   = useState(null);
  const [bidInput, setBidInput] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [placing, setPlacing]   = useState(false);
  const [antiSnipeMsg, setAntiSnipeMsg] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [winnerModal, setWinnerModal] = useState(false);
  const bidsEndRef = useRef(null);
  const pollingRef = useRef(null);

  const refresh = useCallback(() => {
    const a = getAuctionById(id);
    if (!a) return;
    setAuction(a);
    // Auto-end if timer ran out
    if (a.status === 'live' && new Date(a.endsAt) < new Date()) {
      const ended = endAuction(id);
      setAuction(getAuctionById(id));
      setWinnerModal(true);
    }
  }, [id]);

  useEffect(() => {
    refresh();
    pollingRef.current = setInterval(refresh, 2000); // poll every 2s
    return () => clearInterval(pollingRef.current);
  }, [refresh]);

  useEffect(() => {
    bidsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [auction?.bids]);

  if (!auction) {
    return <div className="text-center py-20 text-[#A08060]">Auction not found.</div>;
  }

  const user         = getUserById(DEMO_USER_ID);
  const creditLevel  = user ? getCreditLevel(user.creditScore) : null;
  const canBid       = user && user.creditScore >= (auction.minCreditScore || MIN_SCORE_TO_HOLD);
  const minNextBid   = (auction.currentBid || auction.startingPrice) + auction.bidStep;
  const isEnded      = auction.status === 'ended';
  const isMyBid      = auction.topBidder?.id === DEMO_USER_ID;
  const secsLeft     = auction.endsAt ? Math.max(0, (new Date(auction.endsAt) - Date.now()) / 1000) : 0;

  const handleBid = (amount) => {
    const bidAmt = amount || Number(bidInput);
    if (!bidAmt || isNaN(bidAmt)) { setFeedback('Enter a valid bid amount.'); return; }
    setPlacing(true);
    setFeedback(null);

    setTimeout(() => {
      const result = placeBid(id, DEMO_USER_ID, bidAmt);
      setPlacing(false);
      if (result.success) {
        setBidInput('');
        if (result.antiSnipeTriggered) {
          setAntiSnipeMsg('⏱ Anti-snipe: +1 minute added!');
          setTimeout(() => setAntiSnipeMsg(null), 4000);
        }
        setFeedback({ type: 'success', text: result.message });
      } else {
        setFeedback({ type: 'error', text: result.message });
      }
      refresh();
    }, 400);
  };

  // Simulate a bot bid for demo
  const handleSimBotBid = () => {
    const bot = BOT_BIDDERS[Math.floor(Math.random() * BOT_BIDDERS.length)];
    const amount = (auction.currentBid || auction.startingPrice) + auction.bidStep + Math.floor(Math.random() * 5) * 10000;
    const a = getAuctionById(id);
    if (!a || a.status !== 'live') return;
    const newBid = { userId: 'bot', name: bot.name, username: bot.username, avatar: bot.avatar, amount, time: new Date().toISOString() };
    const { updateAuction } = require('../../utils/storage');
    updateAuction(id, {
      currentBid: amount,
      topBidder: { id: 'bot', name: bot.name, username: bot.username, avatar: bot.avatar },
      bids: [...a.bids, newBid],
    });
    refresh();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-[#A08060] hover:text-[#4A3728] mb-5 transition-colors">
        <ArrowLeft size={15} /> Back to Auctions
      </button>

      {/* Live indicator */}
      <div className="flex items-center gap-2 mb-6">
        {auction.status === 'live' ? (
          <>
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-semibold text-green-600 uppercase tracking-wider">Live · Connected</span>
          </>
        ) : (
          <span className="text-xs text-[#A08060] uppercase tracking-wider font-semibold">Auction Ended</span>
        )}
        <span className="ml-auto text-xs text-[#A08060] flex items-center gap-1"><Users size={11} /> {auction.watchers} watching</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Product image — col 2 */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl overflow-hidden bg-[#F2EDE4] aspect-[4/5]">
            <img src={auction.image} alt={auction.title} className="w-full h-full object-cover" />
          </div>
          <div className="mt-3">
            <p className="text-[11px] text-[#A08060]">{auction.shopName}</p>
            <h1 className="font-serif text-xl font-bold text-[#2C2420] leading-snug mt-0.5">{auction.title}</h1>
          </div>
        </div>

        {/* Bidding panel — col 3 */}
        <div className="lg:col-span-3 space-y-4">
          {/* Current bid — BIG */}
          <div className="bg-white rounded-2xl border border-[#E8DFD0] p-6 text-center shadow-sm">
            <p className="text-xs text-[#A08060] uppercase tracking-wider mb-1">
              {auction.currentBid ? 'Current Highest Bid' : 'Starting Bid'}
            </p>
            <p className={['font-mono font-bold tabular-nums transition-all', isEnded ? 'text-4xl text-[#4A3728]' : 'text-5xl text-red-600'].join(' ')}>
              {formatPrice(auction.currentBid || auction.startingPrice)}
            </p>
            {auction.topBidder && (
              <div className="flex items-center justify-center gap-2 mt-3">
                <img src={auction.topBidder.avatar || `https://api.dicebear.com/7.x/notionists/svg?seed=${auction.topBidder.name}`}
                  alt={auction.topBidder.name} className="w-7 h-7 rounded-full bg-[#F2EDE4]" />
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-medium text-[#2C2420]">{auction.topBidder.name}</span>
                  <Badge variant={isMyBid ? 'gold' : 'default'} className="text-[10px] py-0">
                    <Trophy size={10} /> {isMyBid ? 'Your Bid' : 'Top Bidder'}
                  </Badge>
                </div>
              </div>
            )}
          </div>

          {/* Countdown */}
          {!isEnded && (
            <div className="bg-[#F7F4F0] rounded-2xl p-4">
              <p className="text-xs text-[#A08060] mb-2 flex items-center gap-1 justify-between">
                <span>Time remaining</span>
                {secsLeft <= ANTI_SNIPE_THRESHOLD_S && <span className="text-red-600 font-semibold text-[10px] flex items-center gap-0.5"><Zap size={10} /> Anti-snipe active</span>}
              </p>
              <Countdown targetDate={auction.endsAt} urgent={ANTI_SNIPE_THRESHOLD_S} />
              {auction.antiSnipe && (
                <p className="text-[11px] text-[#A08060] mt-2 italic">
                  Bids in the last {ANTI_SNIPE_THRESHOLD_S}s extend the auction by 1 minute.
                </p>
              )}
              {antiSnipeMsg && (
                <div className="mt-2 bg-amber-100 text-amber-800 text-xs px-3 py-2 rounded-xl font-semibold flex items-center gap-1 animate-fade-in">
                  <Zap size={12} /> {antiSnipeMsg}
                </div>
              )}
            </div>
          )}

          {/* Bid controls */}
          {!isEnded && (
            <div className="bg-white rounded-2xl border border-[#E8DFD0] p-4 space-y-3">
              {!canBid ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex gap-2">
                  <AlertCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-red-700">Credit score too low to bid</p>
                    <p className="text-xs text-red-600 mt-0.5">
                      Your score: {user?.creditScore ?? 0}. Required: {auction.minCreditScore}.{' '}
                      <Link to="/credit-score" className="underline">Improve score →</Link>
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-xs text-[#A08060]">Min next bid: <strong className="text-[#4A3728] font-mono">{formatPrice(minNextBid)}</strong></p>

                  {/* Quick bid buttons */}
                  <div className="grid grid-cols-3 gap-2">
                    {QUICK_BIDS.map((step) => {
                      const amt = (auction.currentBid || auction.startingPrice) + step;
                      return (
                        <Button key={step} variant="secondary" size="sm" onClick={() => handleBid(amt)} disabled={placing || isMyBid}>
                          +{formatPrice(step)}
                        </Button>
                      );
                    })}
                  </div>

                  {/* Custom input */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#A08060]">₫</span>
                      <input type="number" value={bidInput} onChange={(e) => setBidInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleBid()}
                        placeholder={String(minNextBid)}
                        className="input-base pl-7 text-sm font-mono h-10" />
                    </div>
                    <Button variant="primary" size="md" icon={<Gavel size={15} />} loading={placing}
                      disabled={!bidInput || isMyBid} onClick={() => handleBid()}>
                      Place Bid
                    </Button>
                  </div>

                  {isMyBid && (
                    <p className="text-xs text-[#C9A84C] font-semibold text-center flex items-center justify-center gap-1">
                      <Trophy size={12} /> You are the highest bidder!
                    </p>
                  )}
                </>
              )}

              {/* Feedback */}
              {feedback && (
                <div className={['text-xs px-3 py-2 rounded-xl animate-fade-in', feedback.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'].join(' ')}>
                  {feedback.text || feedback}
                </div>
              )}
            </div>
          )}

          {/* Demo sim buttons */}
          {!isEnded && (
            <div className="bg-[#F7F4F0] rounded-xl p-3 space-y-2">
              <p className="text-[10px] text-[#A08060] uppercase font-semibold tracking-wider">Demo Controls</p>
              <div className="flex gap-2">
                <Button variant="ghost" size="xs" className="flex-1" icon={<TrendingUp size={12} />} onClick={handleSimBotBid}>
                  Simulate Bot Bid
                </Button>
                <Button variant="ghost" size="xs" className="flex-1 text-red-500 hover:bg-red-50"
                  onClick={() => { endAuction(id); refresh(); setWinnerModal(true); }}>
                  End Auction Now
                </Button>
              </div>
            </div>
          )}

          {/* Bid History */}
          <div className="bg-white rounded-2xl border border-[#E8DFD0] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3.5 bg-[#F7F4F0] border-b border-[#E8DFD0]">
              <h3 className="text-sm font-semibold text-[#4A3728] flex items-center gap-1.5">
                <TrendingUp size={14} /> Bid History
              </h3>
              <span className="text-xs text-[#A08060]">{auction.bids?.length || 0} bids</span>
            </div>
            <div className="max-h-56 overflow-y-auto divide-y divide-[#F2EDE4]">
              {[...(auction.bids || [])].reverse().map((b, i) => (
                <div key={i} className={['flex items-center gap-3 px-4 py-3 transition-colors', b.userId === DEMO_USER_ID ? 'bg-[#FBF5E6]' : 'hover:bg-[#FDFAF7]'].join(' ')}>
                  <img src={b.avatar || `https://api.dicebear.com/7.x/notionists/svg?seed=${b.name}`}
                    alt={b.name} className="w-7 h-7 rounded-full bg-[#F2EDE4] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[#2C2420]">
                      {b.name} {b.userId === DEMO_USER_ID && <Badge variant="gold" className="ml-1 text-[9px] py-0">You</Badge>}
                    </p>
                    <p className="text-[10px] text-[#A08060]">{new Date(b.time).toLocaleTimeString('vi-VN')}</p>
                  </div>
                  <p className="font-mono font-semibold text-sm text-[#4A3728]">{formatPrice(b.amount)}</p>
                  {i === 0 && <Badge variant="live" className="text-[9px]">Latest</Badge>}
                </div>
              ))}
              {(!auction.bids || auction.bids.length === 0) && (
                <p className="text-sm text-[#A08060] text-center py-8">No bids yet. Be the first!</p>
              )}
              <div ref={bidsEndRef} />
            </div>
          </div>
        </div>
      </div>

      {/* Winner Modal */}
      <Modal isOpen={winnerModal} onClose={() => setWinnerModal(false)} title="🏆 Auction Ended!" size="sm">
        {auction.winner ? (
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-[#FBF5E6] rounded-full flex items-center justify-center mx-auto">
              <Trophy size={28} className="text-[#C9A84C]" />
            </div>
            <p className="font-serif text-xl font-bold text-[#2C2420]">{auction.winner.name} won!</p>
            <p className="text-3xl font-bold font-mono text-[#4A3728]">{formatPrice(auction.winner.amount)}</p>
            <p className="text-sm text-[#A08060]">{auction.bids?.length || 0} bids placed</p>
            {auction.winner.id === DEMO_USER_ID && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-3">
                <p className="text-sm text-green-700 font-semibold">🎉 You won this auction!</p>
              </div>
            )}
            <Button variant="primary" className="w-full" icon={<MessageCircle size={15} />}
              onClick={() => setWinnerModal(false)}>
              Open Chat with Seller
            </Button>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-[#A08060]">Auction ended with no bids.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
