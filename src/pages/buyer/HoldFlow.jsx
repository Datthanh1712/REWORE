import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle,
  Clock,
  CreditCard,
  Flag,
  Send,
  Users,
  Zap,
} from 'lucide-react';
import { getProductById, getUserById } from '../../utils/storage';
import { confirmOrder, CREDIT_EVENTS, formatPrice, joinQueue, releaseHold } from '../../utils/mvpLogic';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Countdown from '../../components/ui/Countdown';
import Modal from '../../components/ui/Modal';

const DEMO_USER_ID = 'user_001';

const QUICK_MESSAGES = [
  'I want to confirm this item.',
  'Can I ask about the condition?',
  'Please confirm the demo pickup steps.',
  'Can you hold this while I review?',
];

const STEPS = [
  { id: 1, label: 'Hold Item' },
  { id: 2, label: 'Review & Chat' },
  { id: 3, label: 'Confirm Purchase' },
];

export default function HoldFlow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [user, setUser] = useState(null);
  const [step, setStep] = useState(2);
  const [confirmed, setConfirmed] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      from: 'seller',
      text: 'Hi! Thanks for holding this piece. Ask anything before you confirm the demo purchase.',
      time: new Date().toISOString(),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [simulating, setSimulating] = useState(false);
  const [notice, setNotice] = useState(null);
  const chatEndRef = useRef(null);

  const refresh = useCallback(() => {
    const nextProduct = getProductById(id);
    if (!nextProduct) {
      navigate('/home');
      return;
    }
    setProduct(nextProduct);
    setUser(getUserById(DEMO_USER_ID));
  }, [id, navigate]);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages]);

  if (!product) return null;

  const isMyHold = product.currentHolderId === DEMO_USER_ID;
  const isInQueue = product.queue?.includes(DEMO_USER_ID);
  const queuePos = isInQueue ? product.queue.indexOf(DEMO_USER_ID) + 1 : null;

  const sendMessage = (text) => {
    const msg = text || chatInput.trim();
    if (!msg) return;
    setChatMessages((prev) => [...prev, { from: 'buyer', text: msg, time: new Date().toISOString() }]);
    setChatInput('');

    if (Math.random() > 0.4) {
      const replies = [
        'The condition is as described and all photos are accurate.',
        'For this MVP, confirmation only updates mock localStorage state.',
        'The demo order will be marked complete after you confirm.',
        'No real payment, shipping, or address exchange happens in this demo.',
        'No problem. Feel free to ask anything.',
      ];
      window.setTimeout(() => {
        setChatMessages((prev) => [...prev, {
          from: 'seller',
          text: replies[Math.floor(Math.random() * replies.length)],
          time: new Date().toISOString(),
        }]);
      }, 900 + Math.random() * 700);
    }
  };

  const handleConfirm = () => {
    const result = confirmOrder(id, DEMO_USER_ID);
    if (result.success) {
      setConfirmed(true);
      setStep(3);
    } else {
      setNotice({ type: 'error', text: result.message });
    }
    setConfirmModal(false);
  };

  const handleCancel = () => {
    releaseHold(id, true);
    setCancelModal(false);
    navigate('/home');
  };

  const handleSimulateTimeout = () => {
    setSimulating(true);
    window.setTimeout(() => {
      releaseHold(id, true);
      refresh();
      setSimulating(false);
      setNotice({ type: 'warning', text: 'Hold timeout simulated. Score and queue state were updated.' });
      setChatMessages((prev) => [...prev, {
        from: 'system',
        text: 'Hold expired. -5 credit score applied to the previous holder. Hold passed to the next buyer in queue.',
        time: new Date().toISOString(),
      }]);
    }, 700);
  };

  const handleExpire = () => {
    releaseHold(id, true);
    refresh();
    setNotice({ type: 'warning', text: 'Hold expired. The item state was refreshed.' });
  };

  const handleJoinQueue = () => {
    const result = joinQueue(id, DEMO_USER_ID);
    refresh();
    setNotice({ type: result.success ? 'success' : 'warning', text: result.message });
  };

  if (confirmed) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
          <CheckCircle size={40} className="text-green-600" />
        </div>
        <h1 className="mb-3 font-serif text-3xl font-bold text-[#2C2420]">Purchase Confirmed</h1>
        <p className="mb-2 text-[#7A5C3E]">Your demo order for <strong>{product.name}</strong> is complete.</p>
        <p className="mb-2 text-sm text-[#A08060]">No real payment, shipping, or backend transaction was created.</p>
        <p className="mb-8 text-sm font-medium text-green-600">+{CREDIT_EVENTS.PURCHASE_COMPLETE.points} credit score added.</p>
        <Button variant="primary" onClick={() => navigate('/home')}>Back to Shopping</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <button onClick={() => navigate(-1)} className="mb-5 flex items-center gap-1.5 text-sm text-[#A08060] transition-colors hover:text-[#4A3728]">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="mb-7 flex items-center gap-2">
        {STEPS.map((item, index) => (
          <React.Fragment key={item.id}>
            <div className={['flex items-center gap-2 text-sm font-medium', step >= item.id ? 'text-[#4A3728]' : 'text-[#A08060]'].join(' ')}>
              <div className={['flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold', step > item.id ? 'bg-green-500 text-white' : step === item.id ? 'bg-[#4A3728] text-white' : 'bg-[#E8DFD0] text-[#A08060]'].join(' ')}>
                {step > item.id ? '✓' : item.id}
              </div>
              <span className="hidden sm:inline">{item.label}</span>
            </div>
            {index < STEPS.length - 1 && <div className={['h-0.5 flex-1 rounded', step > item.id ? 'bg-green-400' : 'bg-[#E8DFD0]'].join(' ')} />}
          </React.Fragment>
        ))}
      </div>

      {notice && (
        <div className={['mb-4 rounded-2xl border px-4 py-3 text-sm', notice.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : notice.type === 'success' ? 'border-green-200 bg-green-50 text-green-700' : 'border-amber-200 bg-amber-50 text-amber-800'].join(' ')}>
          {notice.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {isMyHold && product.holdExpiresAt && (
            <div className="rounded-2xl border border-[#C4714A]/30 bg-[#FFF7ED] p-5">
              <div className="mb-3 flex items-center gap-2">
                <Clock size={16} className="text-[#C4714A]" />
                <p className="text-sm font-semibold text-[#C4714A]">Your hold expires in</p>
              </div>
              <Countdown targetDate={product.holdExpiresAt} onExpire={handleExpire} urgent={120} />
              <p className="mt-3 flex items-center gap-1 text-xs text-[#A08060]">
                <AlertTriangle size={11} /> Confirm before the timer ends to avoid a -5 score change.
              </p>
              {product.queue?.length > 0 && (
                <p className="mt-2 flex items-center gap-1 text-xs text-[#7A5C3E]">
                  <Users size={11} /> {product.queue.length} buyer(s) waiting in queue
                </p>
              )}
            </div>
          )}

          {isInQueue && !isMyHold && (
            <div className="rounded-2xl border border-[#E8C97A]/40 bg-[#FBF5E6] p-5 text-center">
              <Users size={24} className="mx-auto mb-2 text-[#C9A84C]" />
              <p className="font-semibold text-[#4A3728]">You are in the queue</p>
              <p className="mt-1 font-mono text-3xl font-bold text-[#C9A84C]">#{queuePos}</p>
              <p className="mt-2 text-xs text-[#A08060]">When the current hold ends, the next buyer receives the demo hold.</p>
            </div>
          )}

          {!isMyHold && !isInQueue && product.status === 'holding' && (
            <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <AlertTriangle size={18} className="mt-0.5 flex-none text-amber-600" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Item is currently held</p>
                <p className="mt-0.5 text-xs text-amber-700">Another buyer has this item. Join the queue to wait your turn.</p>
              </div>
            </div>
          )}

          <Card>
            <div className="flex gap-4">
              <div className="h-20 w-20 flex-none overflow-hidden rounded-xl bg-[#F2EDE4]">
                <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-[#A08060]">{product.shopName}</p>
                <h2 className="mt-0.5 font-semibold leading-snug text-[#2C2420]">{product.name}</h2>
                <p className="mt-1 text-xs text-[#A08060]">{product.brand} · Size {product.size} · {product.condition}</p>
                <p className="mt-2 font-mono text-lg font-bold text-[#4A3728]">{formatPrice(product.price)}</p>
              </div>
            </div>
          </Card>

          {user && (
            <Card>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#A08060]">Your Profile</p>
              <div className="flex items-center gap-3">
                <img src={user.avatar} alt={user.name} className="h-10 w-10 rounded-full bg-[#F2EDE4]" />
                <div>
                  <p className="text-sm font-medium text-[#2C2420]">{user.name}</p>
                  <p className="text-xs text-[#A08060]">Credit Score: <strong className="text-[#C9A84C]">{user.creditScore}</strong></p>
                </div>
              </div>
            </Card>
          )}

          {isMyHold && (
            <div className="rounded-2xl border border-[#E8DFD0] bg-[#F7F4F0] p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#A08060]">Demo Controls</p>
              <Button variant="secondary" size="sm" className="w-full" icon={<Zap size={13} />} loading={simulating} onClick={handleSimulateTimeout}>
                Simulate 10-min Timeout (-{Math.abs(CREDIT_EVENTS.HOLD_EXPIRED.points)} score)
              </Button>
            </div>
          )}

          {isMyHold && (
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button variant="primary" size="lg" className="flex-1" icon={<CreditCard size={16} />} onClick={() => setConfirmModal(true)}>
                Confirm Demo Purchase
              </Button>
              <Button variant="ghost" size="lg" onClick={() => setCancelModal(true)}>
                Cancel Hold
              </Button>
            </div>
          )}

          {!isMyHold && !isInQueue && product.status === 'holding' && (
            <Button variant="secondary" size="lg" className="w-full" icon={<Users size={16} />} onClick={handleJoinQueue}>
              Join Queue
            </Button>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex h-[520px] flex-col rounded-2xl border border-[#E8DFD0] bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-[#F2EDE4] px-4 py-3.5">
              <div className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-[#4A3728]">
                <span className="text-xs font-bold text-[#E8C97A]">TV</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#2C2420]">{product.shopName}</p>
                <p className="flex items-center gap-1 text-[11px] text-green-500">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-500" /> Mock chat online
                </p>
              </div>
              <div className="ml-auto">
                <span className="flex items-center gap-1 rounded-full bg-[#F2EDE4] px-2 py-0.5 text-[10px] text-[#A08060]">
                  <Clock size={9} />
                  {product.holdExpiresAt && isMyHold ? <Countdown targetDate={product.holdExpiresAt} compact className="text-[10px]" /> : 'Hold Flow'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 border-b border-[#F2EDE4] bg-[#FDFAF7] px-4 py-2">
              <div className="h-8 w-8 flex-none overflow-hidden rounded-lg bg-[#F2EDE4]">
                <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold text-[#2C2420]">{product.name}</p>
                <p className="text-[10px] text-[#A08060]">{formatPrice(product.price)}</p>
              </div>
              <span className="ml-auto flex-none rounded-full bg-[#FBF5E6] px-2 py-0.5 text-[10px] font-semibold text-[#C9A84C]">Pinned</span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {chatMessages.map((msg, index) => {
                if (msg.from === 'system') {
                  return (
                    <div key={`${msg.time}-${index}`} className="text-center">
                      <span className="rounded-full bg-[#F2EDE4] px-3 py-1 text-[11px] text-[#A08060]">{msg.text}</span>
                    </div>
                  );
                }
                const isBuyer = msg.from === 'buyer';
                return (
                  <div key={`${msg.time}-${index}`} className={['flex', isBuyer ? 'justify-end' : 'justify-start'].join(' ')}>
                    <div className={['max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed', isBuyer ? 'rounded-br-sm bg-[#4A3728] text-[#FAF7F2]' : 'rounded-bl-sm bg-[#F2EDE4] text-[#2C2420]'].join(' ')}>
                      {msg.text}
                      <p className={['mt-1 text-[10px] opacity-60', isBuyer ? 'text-right' : ''].join(' ')}>
                        {new Date(msg.time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            <div className="border-t border-[#F2EDE4] px-4 py-2">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {QUICK_MESSAGES.map((msg) => (
                  <button key={msg} onClick={() => sendMessage(msg)} className="flex-none whitespace-nowrap rounded-full bg-[#F2EDE4] px-2.5 py-1 text-[11px] text-[#7A5C3E] transition-colors hover:bg-[#E8DFD0]">
                    {msg}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 px-4 pb-4 pt-2">
              <input
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && sendMessage()}
                placeholder="Type a mock message..."
                className="input-base h-9 flex-1 text-sm"
              />
              <Button variant="primary" size="sm" icon={<Send size={14} />} onClick={() => sendMessage()} />
            </div>
          </div>

          <button className="mt-2 flex items-center justify-center gap-1 py-2 text-xs text-[#A08060] transition-colors hover:text-red-500">
            <Flag size={12} /> Report Seller (mock)
          </button>
        </div>
      </div>

      <Modal isOpen={confirmModal} onClose={() => setConfirmModal(false)} title="Confirm Demo Purchase" size="sm">
        <p className="mb-4 text-sm text-[#7A5C3E]">
          Confirm <strong>{product.name}</strong> for <strong>{formatPrice(product.price)}</strong> in local demo state.
        </p>
        <p className="mb-5 text-xs text-[#A08060]">No real payment is sent. Your credit score will increase by <strong>+{CREDIT_EVENTS.PURCHASE_COMPLETE.points}</strong>.</p>
        <div className="flex gap-3">
          <Button variant="primary" className="flex-1" onClick={handleConfirm}>Confirm</Button>
          <Button variant="ghost" className="flex-1" onClick={() => setConfirmModal(false)}>Cancel</Button>
        </div>
      </Modal>

      <Modal isOpen={cancelModal} onClose={() => setCancelModal(false)} title="Cancel Hold" size="sm">
        <p className="mb-2 text-sm text-[#7A5C3E]">
          Are you sure you want to cancel your hold on <strong>{product.name}</strong>?
        </p>
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3">
          <p className="flex items-center gap-1 text-xs text-red-700">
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
