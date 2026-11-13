export const CATEGORIES = [
  'Indoor Plants',
  'Flowering Plants',
  'Fruit Plants',
  'Outdoor Plants',
  'Medicinal Plants',
] as const;

export const SHOP_FILTERS = [
  'All Plants',
  'Indoor Plants',
  'Flowering Plants',
  'Fruit Plants',
  'Outdoor Plants',
  'Medicinal Plants',
  'Air-Purifying Plants',
  'Succulents & Cactus',
  'Vegetable Plants',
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
  'Delivery',
  'Reviews',
  'Plant Care',
  'Reports',
  'Settings',
] as const;

export const formatINR = (n: number): string => `₹${n.toLocaleString('en-IN')}`;

export const discountPercent = (price: number, salePrice: number): number =>
  Math.round(((price - salePrice) / price) * 100);
