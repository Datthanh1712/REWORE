// Mock auction data for REWORE platform
export const mockAuctions = [
  {
    id: "auc_001",
    productId: "prod_004",
    title: "Rare Nike ACG Windbreaker 1998",
    image: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600&q=80",
    shopName: "VaultHunter",
    startingPrice: 3000000,
    bidStep: 100000,
    currentBid: 4200000,
    topBidder: {
      id: "user_001",
      name: "Alex Nguyen",
      username: "@alexnguyen",
    },
    bids: [
      { userId: "user_002", name: "Mi Tran", amount: 3000000, time: new Date(Date.now() - 45 * 60 * 1000).toISOString() },
      { userId: "user_003", name: "Jake Vu", amount: 3300000, time: new Date(Date.now() - 38 * 60 * 1000).toISOString() },
      { userId: "user_002", name: "Mi Tran", amount: 3600000, time: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
      { userId: "user_001", name: "Alex Nguyen", amount: 3900000, time: new Date(Date.now() - 18 * 60 * 1000).toISOString() },
      { userId: "user_003", name: "Jake Vu", amount: 4100000, time: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
      { userId: "user_001", name: "Alex Nguyen", amount: 4200000, time: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
    ],
    status: "live",
    startedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    endsAt: new Date(Date.now() + 35 * 60 * 1000).toISOString(), // 35 min remaining
    watchers: 142,
  },
  {
    id: "auc_002",
    productId: "prod_006",
    title: "Vintage Band Tee — The Cure 1989 Tour",
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&q=80",
    shopName: "ThreadsVault",
    startingPrice: 500000,
    bidStep: 50000,
    currentBid: 950000,
    topBidder: {
      id: "user_003",
      name: "Jake Vu",
      username: "@jakevintage",
    },
    bids: [
      { userId: "user_001", name: "Alex Nguyen", amount: 500000, time: new Date(Date.now() - 120 * 60 * 1000).toISOString() },
      { userId: "user_002", name: "Mi Tran", amount: 600000, time: new Date(Date.now() - 100 * 60 * 1000).toISOString() },
      { userId: "user_001", name: "Alex Nguyen", amount: 700000, time: new Date(Date.now() - 80 * 60 * 1000).toISOString() },
      { userId: "user_003", name: "Jake Vu", amount: 800000, time: new Date(Date.now() - 60 * 60 * 1000).toISOString() },
      { userId: "user_002", name: "Mi Tran", amount: 900000, time: new Date(Date.now() - 40 * 60 * 1000).toISOString() },
      { userId: "user_003", name: "Jake Vu", amount: 950000, time: new Date(Date.now() - 15 * 60 * 1000).toISOString() },
    ],
    status: "live",
    startedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    endsAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours remaining
    watchers: 89,
  },
  {
    id: "auc_003",
    productId: "prod_008",
    title: "Carhartt WIP Chore Coat — Brown",
    image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=600&q=80",
    shopName: "VaultHunter",
    startingPrice: 800000,
    bidStep: 75000,
    currentBid: 1450000,
    topBidder: {
      id: "user_002",
      name: "Mi Tran",
      username: "@mitran",
    },
    bids: [
      { userId: "user_001", name: "Alex Nguyen", amount: 800000, time: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString() },
      { userId: "user_002", name: "Mi Tran", amount: 950000, time: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString() },
      { userId: "user_003", name: "Jake Vu", amount: 1100000, time: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() },
      { userId: "user_002", name: "Mi Tran", amount: 1450000, time: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
    ],
    status: "ended",
    startedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    endsAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // ended 1 hour ago
    winner: { id: "user_002", name: "Mi Tran", amount: 1450000 },
    watchers: 54,
  },
  {
    id: "auc_004",
    productId: null, // upcoming — no product yet
    title: "Comme des Garçons PLAY Heart Tee Drop",
    image: "https://images.unsplash.com/photo-1503341733017-1901578f9f1e?w=600&q=80",
    shopName: "LuxFinds",
    startingPrice: 2000000,
    bidStep: 200000,
    currentBid: null,
    topBidder: null,
    bids: [],
    status: "upcoming",
    startedAt: null,
    endsAt: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(), // starts in 6 hours
    watchers: 310,
  },
];

export default mockAuctions;
