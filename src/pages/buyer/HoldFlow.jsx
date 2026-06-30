import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById, getUserById } from '../../utils/storage';
import { confirmOrder, releaseHold, joinQueue, CREDIT_EVENTS, formatPrice, HOLD_DURATION_MS } from '../../utils/mvpLogic';
import Countdown from '../../components/ui/Countdown';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import {
  ArrowLeft, CheckCircle, Clock, Users, CreditCard, AlertTriangle,
  MessageCircle, Send, Zap, Flag, Phone,
} from 'lucide-react';

const DEMO_USER_ID  = 'user_001';
const DEMO_USER_NAME = 'Alex Nguyen';

const QUICK_MESSAGES = [
  'I want to confirm this item.',
  'Can I ask about the condition?',
  'Please send payment information.',
  'Here is my delivery address.',
];

const STEPS = [
  { id: 1, label: 'Hold Item' },
  { id: 2, label: 'Review & Chat' },
  { id: 3, label: 'Confirm Purchase' },
];

export default function HoldFlow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct]       = useState(null);
  const [user, setUser]             = useState(null);
  const [step, setStep]             = useState(2);
  const [confirmed, setConfirmed]   = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);
  const [cancelModal, setCancelModal]   = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { from: 'seller', text: 'Hi! Thanks for holding this piece. Let me know if you have any questions 😊', time: new Date().toISOString() },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [simulating, setSimulating] = useState(false);
  const chatEndRef = useRef(null);

  const refresh = () => {
    const p = getProductById(id);
    if (!p) { navigate('/home'); return; }
    setProduct(p);
    setUser(getUserById(DEMO_USER_ID));
  };

  useEffect(() => { refresh(); }, [id]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages]);

  if (!product) return null;

  const isMyHold  = product.currentHolderId === DEMO_USER_ID;
  const isInQueue = product.queue?.includes(DEMO_USER_ID);
  const queuePos  = isInQueue ? product.queue.indexOf(DEMO_USER_ID) + 1 : null;

  const sendMessage = (text) => {
    const msg = text || chatInput.trim();
    if (!msg) return;
    setChatMessages((prev) => [...prev, { from: 'buyer', text: msg, time: new Date().toISOString() }]);
    setChatInput('');
    // Simulate seller auto-reply after short delay
    if (Math.random() > 0.4) {
      const replies = [
        'Sure! Here are the payment details: Bank transfer to 0123456789.',
        'The condition is as described — all photos are accurate.',
        'I ship within 24h of payment confirmation.',
        "Let me know your address and I'll prepare the package.",
        'No problem! Feel free to ask anything.',
      ];
      setTimeout(() => {
        setChatMessages((prev) => [...prev, {
          from: 'seller',
          text: replies[Math.floor(Math.random() * replies.length)],
          time: new Date().toISOString(),
        }]);
      }, 1200 + Math.random() * 800);
    }
  };

  const handleConfirm = () => {
    const result = confirmOrder(id, DEMO_USER_ID);
    if (result.success) { setConfirmed(true); setStep(3); }
    setConfirmModal(false);
  };

  const handleCancel = () => {
    releaseHold(id, true); // penalize -5
    setCancelModal(false);
    navigate('/home');
  };

  const handleSimulateTimeout = () => {
    setSimulating(true);
    setTimeout(() => {
      releaseHold(id, true); // penalize current holder -5
      refresh();
      setSimulating(false);
      setChatMessages((prev) => [...prev, {
        from: 'system',
        text: '⏱ Hold expired. -5 credit score applied to previous holder. Hold passed to next in queue.',
        time: new Date().toISOString(),
      }]);
    }, 1000);
  };

  const handleExpire = () => {
    releaseHold(id, true);
    refresh();
  };

  // Success screen
  if (confirmed) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center animate-fade-in">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-green-600" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-[#2C2420] mb-3">Purchase Confirmed! 🎉</h1>
        <p className="text-[#7A5C3E] mb-2">Your order for <strong>{product.name}</strong> is complete.</p>
        <p className="text-sm text-[#A08060] mb-2">{product.shopName} will arrange shipping soon.</p>
        <p className="text-sm text-green-600 font-medium mb-8">+{CREDIT_EVENTS.PURCHASE_COMPLETE.points} credit score added.</p>
        <Button variant="primary" onClick={() => navigate('/home')}>Back to Shopping</Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-[#A08060] hover:text-[#4A3728] mb-5 transition-colors">
        <ArrowLeft size={15} /> Back
      </button>

      {/* Stepper */}
      <div className="flex items-center gap-2 mb-7">
        {STEPS.map((s, i) => (
          <React.Fragment key={s.id}>
            <div className={['flex items-center gap-2 text-sm font-medium', step >= s.id ? 'text-[#4A3728]' : 'text-[#A08060]'].join(' ')}>
              <div className={['w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold', step > s.id ? 'bg-green-500 text-white' : step === s.id ? 'bg-[#4A3728] text-white' : 'bg-[#E8DFD0] text-[#A08060]'].join(' ')}>
                {step > s.id ? '✓' : s.id}
              </div>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && <div className={['flex-1 h-0.5 rounded', step > s.id ? 'bg-green-400' : 'bg-[#E8DFD0]'].join(' ')} />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT — Hold info + actions */}
        <div className="space-y-4">
          {/* Status banners */}
          {isMyHold && product.holdExpiresAt && (
            <div className="bg-[#FFF7ED] border border-[#C4714A]/30 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Clock size={16} className="text-[#C4714A]" />
                <p className="text-sm font-semibold text-[#C4714A]">Hold expires in</p>
              </div>
              <Countdown targetDate={product.holdExpiresAt} onExpire={handleExpire} urgent={120} />
              <p className="text-xs text-[#A08060] mt-3 flex items-center gap-1">
                <AlertTriangle size={11} /> Your credit score may decrease if you do not confirm in time.
              </p>
              {product.queue?.length > 0 && (
                <p className="text-xs text-[#7A5C3E] mt-2 flex items-center gap-1">
                  <Users size={11} /> {product.queue.length} buyer(s) waiting in queue
                </p>
              )}
            </div>
          )}

          {isInQueue && !isMyHold && (
            <div className="bg-[#FBF5E6] border border-[#E8C97A]/40 rounded-2xl p-5 text-center">
              <Users size={24} className="text-[#C9A84C] mx-auto mb-2" />
              <p className="font-semibold text-[#4A3728]">You are in the queue</p>
              <p className="text-3xl font-bold font-mono text-[#C9A84C] mt-1">#{queuePos}</p>
              <p className="text-xs text-[#A08060] mt-2">You'll be notified when the current hold expires.</p>
            </div>
          )}

          {!isMyHold && !isInQueue && product.status === 'holding' && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
              <AlertTriangle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Item is currently held</p>
                <p className="text-xs text-amber-700 mt-0.5">Another buyer has this item. You can join the queue.</p>
              </div>
            </div>
          )}

          {/* Product card */}
          <Card>
            <div className="flex gap-4">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F2EDE4] flex-shrink-0">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-xs text-[#A08060]">{product.shopName}</p>
                <h2 className="font-semibold text-[#2C2420] mt-0.5 leading-snug">{product.name}</h2>
                <p className="text-xs text-[#A08060] mt-1">{product.brand} · Size {product.size} · {product.condition}</p>
                <p className="font-bold font-mono text-lg text-[#4A3728] mt-2">{formatPrice(product.price)}</p>
              </div>
            </div>
          </Card>

          {/* Buyer info */}
          {user && (
            <Card>
              <p className="text-xs font-semibold text-[#A08060] uppercase tracking-wider mb-3">Your Profile</p>
              <div className="flex items-center gap-3">
                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full bg-[#F2EDE4]" />
                <div>
                  <p className="text-sm font-medium text-[#2C2420]">{user.name}</p>
                  <p className="text-xs text-[#A08060]">Credit Score: <strong className="text-[#C9A84C]">{user.creditScore}</strong></p>
                </div>
              </div>
            </Card>
          )}

          {/* Demo: simulate timeout */}
          {isMyHold && (
            <div className="bg-[#F7F4F0] border border-[#E8DFD0] rounded-2xl p-4">
              <p className="text-xs font-semibold text-[#A08060] mb-2 uppercase tracking-wider">Demo Controls</p>
              <Button variant="secondary" size="sm" className="w-full" icon={<Zap size={13} />}
                loading={simulating} onClick={handleSimulateTimeout}>
                Simulate 10-min Timeout (−{Math.abs(CREDIT_EVENTS.HOLD_EXPIRED.points)} score)
              </Button>
            </div>
          )}

          {/* Action buttons */}
          {isMyHold && (
            <div className="flex gap-3">
              <Button variant="primary" size="lg" className="flex-1" icon={<CreditCard size={16} />}
                onClick={() => setConfirmModal(true)}>
                Confirm Purchase
              </Button>
              <Button variant="ghost" size="lg" onClick={() => setCancelModal(true)}>
                Cancel Hold
              </Button>
            </div>
          )}
          {!isMyHold && !isInQueue && product.status === 'holding' && (
            <Button variant="secondary" size="lg" className="w-full" icon={<Users size={16} />}
              onClick={() => { joinQueue(id, DEMO_USER_ID); refresh(); }}>
              Join Queue
            </Button>
          )}
        </div>

        {/* RIGHT — Chat panel */}
        <div className="flex flex-col">
          <div className="bg-white rounded-2xl border border-[#E8DFD0] shadow-sm flex flex-col" style={{ height: '520px' }}>
            {/* Chat header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#F2EDE4]">
              <div className="w-8 h-8 rounded-full bg-[#4A3728] flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-[#E8C97A]">TV</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#2C2420]">{product.shopName}</p>
                <p className="text-[11px] text-green-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" /> Online
                </p>
              </div>
              <div className="ml-auto flex items-center gap-1.5">
                <span className="text-[10px] text-[#A08060] bg-[#F2EDE4] px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Clock size={9} />
                  {product.holdExpiresAt && isMyHold
                    ? <Countdown targetDate={product.holdExpiresAt} compact className="text-[10px]" />
                    : 'Hold Flow'}
                </span>
              </div>
            </div>

            {/* Pinned product */}
            <div className="px-4 py-2 bg-[#FDFAF7] border-b border-[#F2EDE4] flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#F2EDE4] flex-shrink-0">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-[#2C2420] truncate">{product.name}</p>
                <p className="text-[10px] text-[#A08060]">{formatPrice(product.price)}</p>
              </div>
              <span className="ml-auto flex-shrink-0">
                <span className="text-[10px] bg-[#FBF5E6] text-[#C9A84C] px-2 py-0.5 rounded-full font-semibold">📌 Pinned</span>
              </span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {chatMessages.map((msg, i) => {
                if (msg.from === 'system') {
                  return (
                    <div key={i} className="text-center">
                      <span className="text-[11px] text-[#A08060] bg-[#F2EDE4] px-3 py-1 rounded-full">{msg.text}</span>
                    </div>
                  );
                }
                const isBuyer = msg.from === 'buyer';
                return (
                  <div key={i} className={['flex', isBuyer ? 'justify-end' : 'justify-start'].join(' ')}>
                    <div className={['max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                      isBuyer ? 'bg-[#4A3728] text-[#FAF7F2] rounded-br-sm' : 'bg-[#F2EDE4] text-[#2C2420] rounded-bl-sm'].join(' ')}>
                      {msg.text}
                      <p className={['text-[10px] mt-1 opacity-60', isBuyer ? 'text-right' : ''].join(' ')}>
                        {new Date(msg.time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {/* Quick messages */}
            <div className="px-4 py-2 border-t border-[#F2EDE4]">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {QUICK_MESSAGES.map((msg) => (
                  <button key={msg} onClick={() => sendMessage(msg)}
                    className="flex-shrink-0 text-[11px] bg-[#F2EDE4] text-[#7A5C3E] hover:bg-[#E8DFD0] px-2.5 py-1 rounded-full transition-colors whitespace-nowrap">
                    {msg}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat input */}
            <div className="px-4 pb-4 pt-2 flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message…"
                className="input-base text-sm flex-1 h-9"
              />
              <Button variant="primary" size="sm" icon={<Send size={14} />} onClick={() => sendMessage()} />
            </div>
          </div>

          {/* Report Seller */}
          <button className="mt-2 text-xs text-[#A08060] hover:text-red-500 flex items-center gap-1 justify-center transition-colors py-2">
            <Flag size={12} /> Report Seller
          </button>
        </div>
      </div>

      {/* Confirm Purchase Modal */}
      <Modal isOpen={confirmModal} onClose={() => setConfirmModal(false)} title="Confirm Purchase" size="sm">
        <p className="text-sm text-[#7A5C3E] mb-4">
          You're about to purchase <strong>{product.name}</strong> for <strong>{formatPrice(product.price)}</strong>.
        </p>
        <p className="text-xs text-[#A08060] mb-5">This action cannot be undone. Your credit score will increase by <strong>+{CREDIT_EVENTS.PURCHASE_COMPLETE.points}</strong>.</p>
        <div className="flex gap-3">
          <Button variant="primary" className="flex-1" onClick={handleConfirm}>Yes, Confirm</Button>
          <Button variant="ghost" className="flex-1" onClick={() => setConfirmModal(false)}>Cancel</Button>
        </div>
      </Modal>

      {/* Cancel Hold Modal */}
      <Modal isOpen={cancelModal} onClose={() => setCancelModal(false)} title="Cancel Hold" size="sm">
        <p className="text-sm text-[#7A5C3E] mb-2">
          Are you sure you want to cancel your hold on <strong>{product.name}</strong>?
        </p>
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-5">
          <p className="text-xs text-red-700 flex items-center gap-1">
            <AlertTriangle size={12} /> Your credit score will decrease by <strong>{Math.abs(CREDIT_EVENTS.HOLD_EXPIRED.points)} points</strong>.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="danger" className="flex-1" onClick={handleCancel}>Cancel Hold</Button>
          <Button variant="ghost" className="flex-1" onClick={() => setCancelModal(false)}>Keep Hold</Button>
        </div>
      </Modal>
    </div>
  );
}
