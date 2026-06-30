import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Gavel,
  UserPlus,
  X,
} from 'lucide-react';
import Button from './Button';
import Countdown from './Countdown';
import { formatPrice } from '../../utils/mvpLogic';

const STORY_DURATION_MS = 8000;
const FOLLOWING_KEY = 'rewore_story_following';
const NOTIFIED_KEY = 'rewore_story_notifications';

function loadStoredSet(key) {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch {
    return new Set();
  }
}

const STATUS_META = {
  live_drop: { label: 'Live Now', className: 'bg-red-500 text-white', eyebrow: 'Live Drop' },
  upcoming_drop: { label: 'Upcoming', className: 'bg-amber-100 text-amber-900', eyebrow: 'Upcoming Drop' },
  auction: { label: 'Auction Live', className: 'bg-[#6B8CA0] text-white', eyebrow: 'Rare Auction' },
  new_items: { label: 'New Items', className: 'bg-[#F2EDE4] text-[#4A3728]', eyebrow: 'Fresh Listings' },
};

export default function StoryViewer({ stories, activeIndex, onChange, onClose, onView }) {
  const [progress, setProgress] = useState(0);
  const [following, setFollowing] = useState(() => loadStoredSet(FOLLOWING_KEY));
  const [notified, setNotified] = useState(() => loadStoredSet(NOTIFIED_KEY));
  const story = stories[activeIndex];

  const next = () => {
    if (activeIndex >= stories.length - 1) onClose();
    else onChange(activeIndex + 1);
  };

  const previous = () => {
    if (activeIndex > 0) onChange(activeIndex - 1);
  };

  useEffect(() => {
    setProgress(0);
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const nextProgress = Math.min(100, ((Date.now() - startedAt) / STORY_DURATION_MS) * 100);
      setProgress(nextProgress);
      if (nextProgress >= 100) {
        window.clearInterval(timer);
        if (activeIndex >= stories.length - 1) onClose();
        else onChange(activeIndex + 1);
      }
    }, 80);
    return () => window.clearInterval(timer);
  }, [activeIndex, onChange, onClose, stories.length]);

  useEffect(() => {
    localStorage.setItem(FOLLOWING_KEY, JSON.stringify([...following]));
  }, [following]);

  useEffect(() => {
    localStorage.setItem(NOTIFIED_KEY, JSON.stringify([...notified]));
  }, [notified]);

  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') previous();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  if (!story) return null;

  const status = STATUS_META[story.status] || STATUS_META.new_items;
  const isFollowing = following.has(story.shopName);
  const isNotified = notified.has(story.id);
  const startsAt = story.dropTime
    ? new Date(story.dropTime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : null;

  const toggleSet = (setter, value) => {
    setter((current) => {
      const nextSet = new Set(current);
      if (nextSet.has(value)) nextSet.delete(value); else nextSet.add(value);
      return nextSet;
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#120E0C]/95 sm:p-4" role="dialog" aria-modal="true" aria-label={`${story.shopName} story`}>
      <div className="relative h-full w-full overflow-hidden bg-[#241C18] shadow-2xl sm:h-[min(820px,calc(100vh-32px))] sm:max-w-[430px] sm:rounded-[2rem]">
        <img src={story.image} alt={story.title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/5 to-black/90" />

        <div className="absolute inset-x-0 top-0 z-20 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-4">
          <div className="flex gap-1">
            {stories.map((item, index) => (
              <div key={item.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                <div className="h-full rounded-full bg-white transition-[width] duration-100"
                  style={{ width: `${index < activeIndex ? 100 : index === activeIndex ? progress : 0}%` }} />
              </div>
            ))}
          </div>

          <div className="mt-3 flex items-center gap-2.5 text-white">
            <img src={story.shopAvatar} alt={story.shopName} className="h-9 w-9 rounded-full border-2 border-white/80 bg-[#E8DFD0] object-cover" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-bold">{story.shopName}</span>
                {story.verified && <BadgeCheck size={14} className="fill-[#82A9BF] text-white" />}
              </div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65">{status.eyebrow}</p>
            </div>
            <button type="button" onClick={onClose} aria-label="Close story" className="rounded-full bg-black/25 p-2 text-white backdrop-blur-sm hover:bg-black/45">
              <X size={20} />
            </button>
          </div>
        </div>

        <button type="button" aria-label="Previous story" onClick={previous} disabled={activeIndex === 0}
          className="absolute left-2 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/30 p-2 text-white backdrop-blur-sm transition hover:bg-black/50 disabled:cursor-default disabled:opacity-20 sm:left-3 sm:bg-black/30">
          <ChevronLeft size={24} />
        </button>
        <button type="button" aria-label="Next story" onClick={next}
          className="absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/30 p-2 text-white backdrop-blur-sm transition hover:bg-black/50 sm:right-3 sm:bg-black/30">
          <ChevronRight size={24} />
        </button>

        <div className="absolute inset-x-0 bottom-0 z-10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className={['rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider', status.className].join(' ')}>{status.label}</span>
            {story.status === 'upcoming_drop' && startsAt && (
              <span className="rounded-full bg-black/35 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">Starts at {startsAt}</span>
            )}
          </div>

          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8C97A]">{status.eyebrow}</p>
          <h2 className="mt-1 font-serif text-3xl font-bold leading-tight text-white">{story.title}</h2>

          {story.dropTime && story.status !== 'live_drop' && (
            <div className="mt-3 flex items-center gap-2 text-xs text-white/80">
              {story.status === 'auction' ? <Gavel size={14} /> : <Clock3 size={14} />}
              <span>{story.status === 'auction' ? 'Time remaining' : 'Drop begins in'}</span>
              <Countdown targetDate={story.dropTime} compact className="font-semibold text-white" />
            </div>
          )}

          <button type="button" onClick={() => onView(story)} className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-white/20 bg-white/95 p-3 text-left shadow-xl backdrop-blur-md transition hover:bg-white">
            <img src={story.productPreview.image} alt={story.productPreview.name} className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm font-bold text-[#2C2420]">{story.productPreview.name}</p>
              <p className="mt-0.5 text-[11px] text-[#7A685D]">Size {story.productPreview.size} · {story.productPreview.condition}</p>
            </div>
            <p className="flex-none font-mono text-xs font-bold text-[#4A3728]">
              {story.productPreview.price ? formatPrice(story.productPreview.price) : 'Live bid'}
            </p>
          </button>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <Button variant="secondary" size="sm" className="!px-2 text-xs" icon={<Bell size={13} />}
              onClick={() => toggleSet(setNotified, story.id)}>
              {isNotified ? 'Reminder Set' : 'Notify Me'}
            </Button>
            <Button variant="primary" size="sm" className="!px-2 text-xs" onClick={() => onView(story)}>
              {story.ctaText}
            </Button>
            <Button variant="secondary" size="sm" className="!px-2 text-xs" icon={<UserPlus size={13} />}
              onClick={() => toggleSet(setFollowing, story.shopName)}>
              {isFollowing ? 'Following' : 'Follow Shop'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
