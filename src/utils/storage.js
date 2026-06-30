import { mockProducts } from '../data/mockProducts';
import { mockUsers } from '../data/mockUsers';
import { mockAuctions } from '../data/mockAuctions';

const KEYS = {
  PRODUCTS: 'rewore_products',
  USERS: 'rewore_users',
  AUCTIONS: 'rewore_auctions',
  INITIALIZED: 'rewore_initialized',
};

// ─── Initialize ──────────────────────────────────────────────────────────────
export function initializeStorage() {
  if (!localStorage.getItem(KEYS.INITIALIZED)) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(mockProducts));
    localStorage.setItem(KEYS.USERS, JSON.stringify(mockUsers));
    localStorage.setItem(KEYS.AUCTIONS, JSON.stringify(mockAuctions));
    localStorage.setItem(KEYS.INITIALIZED, 'true');
  }
}

// ─── Products ─────────────────────────────────────────────────────────────────
export function getProducts() {
  const raw = localStorage.getItem(KEYS.PRODUCTS);
  return raw ? JSON.parse(raw) : [...mockProducts];
}

export function saveProducts(products) {
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
}

export function getProductById(id) {
  return getProducts().find((p) => p.id === id) || null;
}

export function updateProduct(id, updates) {
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  products[idx] = { ...products[idx], ...updates };
  saveProducts(products);
  return products[idx];
}

export function addProduct(product) {
  const products = getProducts();
  products.unshift(product);
  saveProducts(products);
  return product;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export function getUsers() {
  const raw = localStorage.getItem(KEYS.USERS);
  return raw ? JSON.parse(raw) : [...mockUsers];
}

export function saveUsers(users) {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
}

export function getUserById(id) {
  return getUsers().find((u) => u.id === id) || null;
}

export function updateUser(id, updates) {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...updates };
  saveUsers(users);
  return users[idx];
}

// ─── Auctions ─────────────────────────────────────────────────────────────────
export function getAuctions() {
  const raw = localStorage.getItem(KEYS.AUCTIONS);
  return raw ? JSON.parse(raw) : [...mockAuctions];
}

export function saveAuctions(auctions) {
  localStorage.setItem(KEYS.AUCTIONS, JSON.stringify(auctions));
}

export function getAuctionById(id) {
  return getAuctions().find((a) => a.id === id) || null;
}

export function getAuctionByProductId(productId) {
  return getAuctions().find((a) => a.productId === productId) || null;
}

export function updateAuction(id, updates) {
  const auctions = getAuctions();
  const idx = auctions.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  auctions[idx] = { ...auctions[idx], ...updates };
  saveAuctions(auctions);
  return auctions[idx];
}

export function addAuction(auction) {
  const auctions = getAuctions();
  auctions.unshift(auction);
  saveAuctions(auctions);
  return auction;
}

// ─── Reset ────────────────────────────────────────────────────────────────────
export function resetDemoData() {
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(mockProducts));
  localStorage.setItem(KEYS.USERS, JSON.stringify(mockUsers));
  localStorage.setItem(KEYS.AUCTIONS, JSON.stringify(mockAuctions));
  console.log('[REWORE] Demo data reset to defaults.');
}

export function clearAllStorage() {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  console.log('[REWORE] All localStorage cleared.');
}
