import {
  getProductById, updateProduct,
  getUserById, updateUser,
  getAuctionById, updateAuction, addAuction,
  getProducts, saveProducts,
} from './storage';

// ─── Constants ────────────────────────────────────────────────────────────────
export const HOLD_DURATION_MS = 10 * 60 * 1000; // 10 minutes (demo)
export const ANTI_SNIPE_EXTENSION_MS = 60 * 1000; // +1 min anti-snipe
export const ANTI_SNIPE_THRESHOLD_S = 30; // last 30 seconds triggers anti-snipe

// ─── Credit Score System ──────────────────────────────────────────────────────
export const CREDIT_LEVELS = [
  { min: 150, level: 'Excellent', color: '#C9A84C', bg: '#FBF5E6', canHold: true, canBid: true, canVip: true },
  { min: 100, level: 'Good',      color: '#4A7C59', bg: '#EDF7F1', canHold: true, canBid: true, canVip: false },
  { min: 70,  level: 'Restricted',color: '#C4714A', bg: '#FFF7ED', canHold: true, canBid: true, canVip: false },
  { min: 1,   level: 'Blocked',   color: '#DC2626', bg: '#FEF2F2', canHold: false, canBid: false, canVip: false },
  { min: 0,   level: 'Blocked',   color: '#DC2626', bg: '#FEF2F2', canHold: false, canBid: false, canVip: false },
];

export const CREDIT_EVENTS = {
  PURCHASE_COMPLETE:  { points: +2,  reason: 'Completed transaction on time' },
  HOLD_EXPIRED:       { points: -5,  reason: 'Hold expired without confirmation' },
  SELLER_REPORT:      { points: -30, reason: 'No-show / order bombing — seller report' },
  LEAVE_REVIEW:       { points: +1,  reason: 'Left a review' },
};

export const MIN_SCORE_TO_HOLD = 70;

export function getCreditLevel(score) {
  return CREDIT_LEVELS.find((l) => score >= l.min) || CREDIT_LEVELS[CREDIT_LEVELS.length - 1];
}

// ─── Credit Score Update ──────────────────────────────────────────────────────
export function updateCreditScore(userId, points, reason) {
  const user = getUserById(userId);
  if (!user) return { success: false, message: 'User not found.' };

  const newScore = Math.max(0, Math.min(200, (user.creditScore || 100) + points));
  const newEntry = {
    date: new Date().toISOString().split('T')[0],
    ts: new Date().toISOString(),
    points,
    reason,
  };

  updateUser(userId, {
    creditScore: newScore,
    creditHistory: [...(user.creditHistory || []), newEntry],
  });

  return { success: true, newScore, message: `Credit score updated: ${points > 0 ? '+' : ''}${points} (${reason})` };
}

// ─── Hold System ──────────────────────────────────────────────────────────────
export function holdItem(productId, userId) {
  const product = getProductById(productId);
  if (!product) return { success: false, message: 'Product not found.' };

  if (product.status === 'sold')       return { success: false, message: 'This item is already sold.' };
  if (product.status === 'auctioning') return { success: false, message: 'This item is currently in an auction.' };
  if (product.status === 'coming_soon') return { success: false, message: 'This item has not dropped yet.' };

  if (product.status === 'holding') {
    if (new Date(product.holdExpiresAt) > new Date()) {
      if (product.currentHolderId === userId) {
        return { success: false, message: 'You already have a hold on this item.' };
      }
      return joinQueue(productId, userId);
    }
    // Expired hold — release first
    releaseHold(productId);
  }

  const user = getUserById(userId);
  if (!user) return { success: false, message: 'User not found.' };

  if (user.creditScore < MIN_SCORE_TO_HOLD) {
    return {
      success: false,
      message: `Your credit score (${user.creditScore}) is too low. Minimum required: ${MIN_SCORE_TO_HOLD}.`,
      creditBlocked: true,
    };
  }

  const holdExpiresAt = new Date(Date.now() + HOLD_DURATION_MS).toISOString();
  const updated = updateProduct(productId, {
    status: 'holding',
    currentHolderId: userId,
    holdExpiresAt,
  });

  return { success: true, message: 'Item held! You have 10 minutes to confirm.', product: updated };
}

export function joinQueue(productId, userId) {
  const product = getProductById(productId);
  if (!product) return { success: false, message: 'Product not found.' };

  const queue = product.queue || [];
  if (queue.includes(userId)) {
    return { success: false, message: 'You are already in the queue.', alreadyInQueue: true };
  }

  const updatedQueue = [...queue, userId];
  updateProduct(productId, { queue: updatedQueue });

  return {
    success: true,
    message: `You are #${updatedQueue.length} in queue.`,
    position: updatedQueue.length,
    isQueue: true,
  };
}

export function releaseHold(productId, penalizeHolder = false) {
  const product = getProductById(productId);
  if (!product) return { success: false, message: 'Product not found.' };

  const prevHolder = product.currentHolderId;
  const queue = [...(product.queue || [])];
  const nextHolder = queue.shift() || null;

  // Penalize the holder who let hold expire
  if (penalizeHolder && prevHolder) {
    updateCreditScore(prevHolder, CREDIT_EVENTS.HOLD_EXPIRED.points, CREDIT_EVENTS.HOLD_EXPIRED.reason);
  }

  if (nextHolder) {
    const holdExpiresAt = new Date(Date.now() + HOLD_DURATION_MS).toISOString();
    updateProduct(productId, {
      status: 'holding',
      currentHolderId: nextHolder,
      holdExpiresAt,
      queue,
    });
    return { success: true, message: 'Hold passed to next in queue.', nextHolder, prevHolder };
  }

  updateProduct(productId, {
    status: 'available',
    currentHolderId: null,
    holdExpiresAt: null,
    queue: [],
  });
  return { success: true, message: 'Hold released. Item is now available.', prevHolder };
}

export function confirmOrder(productId, userId) {
  const product = getProductById(productId);
  if (!product) return { success: false, message: 'Product not found.' };
  if (product.currentHolderId !== userId) {
    return { success: false, message: 'You do not hold this item.' };
  }

  updateProduct(productId, {
    status: 'sold',
    currentHolderId: null,
    holdExpiresAt: null,
    queue: [],
    soldAt: new Date().toISOString(),
    soldTo: userId,
  });

  updateCreditScore(userId, CREDIT_EVENTS.PURCHASE_COMPLETE.points, CREDIT_EVENTS.PURCHASE_COMPLETE.reason);
  return { success: true, message: 'Purchase confirmed! 🎉' };
}

// ─── Auction System ───────────────────────────────────────────────────────────
export function createAuction(productId, auctionData) {
  const product = getProductById(productId);
  if (!product) return { success: false, message: 'Product not found.' };
  if (product.status !== 'available' && product.status !== 'coming_soon') {
    return { success: false, message: 'Product must be available to start an auction.' };
  }

  const auctionId = `auc_${Date.now()}`;
  const now = new Date();
  const endsAt = auctionData.endsAt || new Date(Date.now() + (auctionData.durationMinutes || 60) * 60 * 1000).toISOString();

  const auction = {
    id: auctionId,
    productId,
    title: product.name,
    image: product.image,
    shopName: product.shopName,
    startingPrice: auctionData.startingPrice || 100000,
    bidStep: auctionData.bidStep || 50000,
    currentBid: null,
    topBidder: null,
    bids: [],
    status: 'live',
    startedAt: now.toISOString(),
    endsAt,
    watchers: Math.floor(Math.random() * 50) + 10,
    antiSnipe: auctionData.antiSnipe !== false,
    minCreditScore: auctionData.minCreditScore || 70,
    antiSnipeExtensions: 0,
  };

  addAuction(auction);
  updateProduct(productId, { status: 'auctioning', auctionId });

  return { success: true, message: 'Auction started!', auction };
}

export function placeBid(auctionId, userId, amount) {
  const auction = getAuctionById(auctionId);
  if (!auction) return { success: false, message: 'Auction not found.' };
  if (auction.status !== 'live') return { success: false, message: 'Auction is not live.' };

  const now = new Date();
  const endsAt = new Date(auction.endsAt);
  if (endsAt < now) return { success: false, message: 'Auction has ended.' };

  const user = getUserById(userId);
  if (!user) return { success: false, message: 'User not found.' };

  const minScore = auction.minCreditScore || MIN_SCORE_TO_HOLD;
  if (user.creditScore < minScore) {
    return {
      success: false,
      message: `Your credit score (${user.creditScore}) is below the minimum required (${minScore}) to bid.`,
      creditBlocked: true,
    };
  }

  if (auction.topBidder?.id === userId) {
    return { success: false, message: 'You are already the highest bidder.' };
  }

  const minBid = (auction.currentBid || auction.startingPrice) + auction.bidStep;
  if (amount < minBid) {
    return { success: false, message: `Minimum bid is ${formatPrice(minBid)}.` };
  }

  // Anti-snipe: if bid in last ANTI_SNIPE_THRESHOLD_S seconds, extend by 1 minute
  const secondsLeft = (endsAt - now) / 1000;
  let newEndsAt = auction.endsAt;
  let antiSnipeTriggered = false;
  if (auction.antiSnipe && secondsLeft <= ANTI_SNIPE_THRESHOLD_S) {
    newEndsAt = new Date(endsAt.getTime() + ANTI_SNIPE_EXTENSION_MS).toISOString();
    antiSnipeTriggered = true;
  }

  const newBid = {
    userId,
    name: user.name,
    username: user.username,
    avatar: user.avatar,
    amount,
    time: now.toISOString(),
  };

  const updatedAuction = updateAuction(auctionId, {
    currentBid: amount,
    topBidder: { id: userId, name: user.name, username: user.username, avatar: user.avatar },
    bids: [...auction.bids, newBid],
    endsAt: newEndsAt,
    antiSnipeExtensions: (auction.antiSnipeExtensions || 0) + (antiSnipeTriggered ? 1 : 0),
  });

  return {
    success: true,
    message: `Bid of ${formatPrice(amount)} placed!${antiSnipeTriggered ? ' ⏱ Anti-snipe: +1 minute added.' : ''}`,
    auction: updatedAuction,
    antiSnipeTriggered,
  };
}

export function endAuction(auctionId) {
  const auction = getAuctionById(auctionId);
  if (!auction) return { success: false };

  const winner = auction.topBidder;
  updateAuction(auctionId, {
    status: 'ended',
    winner: winner ? { ...winner, amount: auction.currentBid } : null,
  });

  if (auction.productId) {
    updateProduct(auction.productId, { status: winner ? 'sold' : 'available' });
  }

  return { success: true, winner };
}

// ─── Seller Actions ───────────────────────────────────────────────────────────
export function markProductSold(productId) {
  return updateProduct(productId, {
    status: 'sold', currentHolderId: null, holdExpiresAt: null, queue: [],
    soldAt: new Date().toISOString(),
  });
}

export function markProductAvailable(productId) {
  return updateProduct(productId, { status: 'available' });
}

export function markProductHidden(productId) {
  return updateProduct(productId, { status: 'hidden' });
}

export function reportBuyer(buyerId, sellerId) {
  const result = updateCreditScore(buyerId, CREDIT_EVENTS.SELLER_REPORT.points, CREDIT_EVENTS.SELLER_REPORT.reason);
  return result;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
export function formatPrice(amount) {
  if (!amount && amount !== 0) return '—';
  return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
}

export function isHoldExpired(product) {
  if (!product?.holdExpiresAt) return false;
  return new Date(product.holdExpiresAt) < new Date();
}
