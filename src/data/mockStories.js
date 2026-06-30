import { mockProducts } from './mockProducts';

const product = (id) => mockProducts.find((item) => item.id === id);
const preview = (id) => {
  const item = product(id);
  return {
    id: item.id,
    name: item.name,
    image: item.image,
    price: item.price,
    size: item.size,
    condition: item.condition,
  };
};

export const mockStories = [
  {
    id: 'story_001',
    shopName: 'ThreadsVault',
    shopAvatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=threadsvault&backgroundColor=ffe0b2',
    verified: true,
    status: 'live_drop',
    title: 'The archive drop is live',
    image: product('prod_001').image,
    dropTime: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    productPreview: preview('prod_001'),
    ctaText: 'View Drop',
  },
  {
    id: 'story_002',
    shopName: 'SoftCornerShop',
    shopAvatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=softcorner&backgroundColor=ffd5dc',
    verified: true,
    status: 'upcoming_drop',
    title: 'Y2K summer, arriving tonight',
    image: product('prod_002').image,
    dropTime: product('prod_002').dropTime,
    productPreview: preview('prod_002'),
    ctaText: 'View Drop',
  },
  {
    id: 'story_003',
    shopName: 'VaultHunter',
    shopAvatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=vaulthunter&backgroundColor=c0aede',
    verified: true,
    status: 'auction',
    title: 'Rare ACG bidding room is open',
    image: product('prod_004').image,
    dropTime: new Date(Date.now() + 35 * 60 * 1000).toISOString(),
    productPreview: preview('prod_004'),
    ctaText: 'Join Auction',
  },
  {
    id: 'story_004',
    shopName: 'LuxFinds',
    shopAvatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=luxfinds&backgroundColor=e1bee7',
    verified: true,
    status: 'new_items',
    title: 'Fresh designer finds, just listed',
    image: product('prod_005').image,
    dropTime: null,
    productPreview: preview('prod_005'),
    ctaText: 'Shop New Items',
  },
  {
    id: 'story_005',
    shopName: 'ThreadsVault',
    shopAvatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=threadsvault&backgroundColor=ffe0b2',
    verified: true,
    status: 'auction',
    title: 'A true 1989 tour grail',
    image: product('prod_006').image,
    dropTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    productPreview: preview('prod_006'),
    ctaText: 'Join Auction',
  },
  {
    id: 'story_006',
    shopName: 'LuxFinds',
    shopAvatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=luxfinds&backgroundColor=e1bee7',
    verified: true,
    status: 'upcoming_drop',
    title: 'Pleats Please lands tomorrow',
    image: product('prod_007').image,
    dropTime: product('prod_007').dropTime,
    productPreview: preview('prod_007'),
    ctaText: 'View Drop',
  },
];

export default mockStories;
