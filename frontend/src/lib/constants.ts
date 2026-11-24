export const CATEGORIES = [
  'Indoor Plants',
  'Air Purifying Plants',
  'Succulents & Cactus',
  'Hanging Plants',
  'Flowering Plants',
  'Fruit Plants',
  'Vegetable Plants',
  'Outdoor Plants',
  'Medicinal Plants',
  'Gardening Accessories',
  'Soil, Fertilizer & Pots',
] as const;

export const SHOP_FILTERS = [
  'All Plants',
  'Indoor Plants',
  'Outdoor Plants',
  'Flowering Plants',
  'Air Purifying Plants',
  'Succulents & Cactus',
  'Hanging Plants',
  'Fruit Plants',
  'Vegetable Plants',
  'Gardening Accessories',
  'Soil, Fertilizer & Pots',
  'Medicinal Plants',
  'Herb Plants',
  'Ornamental Plants',
  'Climbing Plants',
  'Bonsai Plants',
  'Seeds & Bulbs',
  'Plant Pots & Planters',
  'Gardening Tools',
  'Soil & Fertilizers',
  'Plant Care Accessories',
] as const;

export const ADMIN_SECTIONS = [
  'Overview',
  'Products',
  'Categories',
  'Orders',
  'Inventory',
  'Customers',
  'Coupons',
  'Blog',
  'Delivery',
  'Reviews',
  'Plant Care',
  'Reports',
  'Settings',
] as const;

export const formatINR = (n: number): string => `₹${n.toLocaleString('en-IN')}`;

export const discountPercent = (price: number, salePrice: number): number =>
  Math.round(((price - salePrice) / price) * 100);
