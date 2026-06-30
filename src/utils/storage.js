import { mockAuctions } from '../data/mockAuctions';
import { mockProducts } from '../data/mockProducts';
import { mockUsers } from '../data/mockUsers';

const KEYS = {
  PRODUCTS: 'rewore_products',
  USERS: 'rewore_users',
  AUCTIONS: 'rewore_auctions',
  INITIALIZED: 'rewore_initialized',
  ROLE: 'rewore_demo_role',
};

function normalizeProducts(products) {
  const now = Date.now();
  let changed = false;
  const normalized = products.map((product) => {
    if (
      product.status === 'coming_soon'
      && product.dropTime
      && new Date(product.dropTime).getTime() <= now
    ) {
      changed = true;
      return { ...product, status: 'available' };
    }
    return product;
  });
  return { products: normalized, changed };
}

function clampCreditScore(score) {
  const numeric = Number(score);
  if (!Number.isFinite(numeric)) return 100;
  return Math.max(0, Math.min(100, Math.round(numeric)));
}

function normalizeUsers(users) {
  let changed = false;
  const normalized = users.map((user) => {
    const nextScore = clampCreditScore(user.creditScore);
    if (nextScore !== user.creditScore) {
      changed = true;
      return { ...user, creditScore: nextScore };
    }
    return user;
  });
  return { users: normalized, changed };
}

export function initializeStorage() {
  if (!localStorage.getItem(KEYS.INITIALIZED)) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(mockProducts));
    localStorage.setItem(KEYS.USERS, JSON.stringify(mockUsers));
    localStorage.setItem(KEYS.AUCTIONS, JSON.stringify(mockAuctions));
    localStorage.setItem(KEYS.ROLE, 'buyer');
    localStorage.setItem(KEYS.INITIALIZED, 'true');
  }
}

export function getDemoRole() {
  return localStorage.getItem(KEYS.ROLE) || 'buyer';
}

export function setDemoRole(role) {
  const nextRole = role === 'seller' ? 'seller' : 'buyer';
  localStorage.setItem(KEYS.ROLE, nextRole);
  return nextRole;
}

export function getProducts() {
  const raw = localStorage.getItem(KEYS.PRODUCTS);
  const source = raw ? JSON.parse(raw) : [...mockProducts];
  const { products, changed } = normalizeProducts(source);
  if (changed) saveProducts(products);
  return products;
}

export function saveProducts(products) {
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
}

export function getProductById(id) {
  return getProducts().find((product) => product.id === id) || null;
}

export function updateProduct(id, updates) {
  const products = getProducts();
  const idx = products.findIndex((product) => product.id === id);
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

export function getUsers() {
  const raw = localStorage.getItem(KEYS.USERS);
  const source = raw ? JSON.parse(raw) : [...mockUsers];
  const { users, changed } = normalizeUsers(source);
  if (changed) saveUsers(users);
  return users;
}

export function saveUsers(users) {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
}

export function getUserById(id) {
  return getUsers().find((user) => user.id === id) || null;
}

export function updateUser(id, updates) {
  const users = getUsers();
  const idx = users.findIndex((user) => user.id === id);
  if (idx === -1) return null;
  const next = { ...users[idx], ...updates };
  users[idx] = { ...next, creditScore: clampCreditScore(next.creditScore) };
  saveUsers(users);
  return users[idx];
}

export function getAuctions() {
  const raw = localStorage.getItem(KEYS.AUCTIONS);
  return raw ? JSON.parse(raw) : [...mockAuctions];
}

export function saveAuctions(auctions) {
  localStorage.setItem(KEYS.AUCTIONS, JSON.stringify(auctions));
}

export function getAuctionById(id) {
  return getAuctions().find((auction) => auction.id === id) || null;
}

export function getAuctionByProductId(productId) {
  return getAuctions().find((auction) => auction.productId === productId) || null;
}

export function updateAuction(id, updates) {
  const auctions = getAuctions();
  const idx = auctions.findIndex((auction) => auction.id === id);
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

export function resetDemoData() {
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(mockProducts));
  localStorage.setItem(KEYS.USERS, JSON.stringify(mockUsers));
  localStorage.setItem(KEYS.AUCTIONS, JSON.stringify(mockAuctions));
  localStorage.setItem(KEYS.ROLE, 'buyer');
}

export function clearAllStorage() {
  Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
}
