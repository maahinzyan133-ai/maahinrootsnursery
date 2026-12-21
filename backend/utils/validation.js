import ApiError from '../errors/ApiError.js';

export function requiredString(value, field, maxLength) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
    throw new ApiError(422, `Invalid ${field}.`);
  }
  return value.trim();
}

export function positiveInteger(value, field, { allowZero = false } = {}) {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < (allowZero ? 0 : 1)) {
    throw new ApiError(422, `Invalid ${field}.`);
  }
  return parsed;
}

export function normalizeBoolean(value) {
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'on'].includes(normalized)) return true;
    if (['false', '0', 'no', 'off', ''].includes(normalized)) return false;
  }
  return Boolean(value);
}

export function validateProduct(body) {
  const fields = [
    'name', 'sku', 'category', 'subcategory', 'description', 'price', 'sale_price', 'stock',
    'image_url', 'is_bestseller', 'is_active', 'light_needs', 'water_frequency',
    'care_tips', 'difficulty',
  ];
  const product = {};
  for (const field of fields) {
    if (!Object.hasOwn(body, field)) continue;
    if (['price', 'stock', 'sale_price'].includes(field)) {
      product[field] = field === 'sale_price' && body[field] === null
        ? null
        : positiveInteger(body[field], field, { allowZero: field !== 'price' });
    } else if (['is_bestseller', 'is_active'].includes(field)) {
      product[field] = Number(normalizeBoolean(body[field]));
    } else {
      product[field] = body[field] === null ? null : String(body[field]).trim();
    }
  }
  for (const field of ['name', 'sku', 'category', 'price']) {
    if (!Object.hasOwn(product, field)) throw new ApiError(422, `Missing ${field}.`);
  }
  if (!product.name || !product.sku || !product.category) {
    throw new ApiError(422, 'Name, SKU, and category cannot be empty.');
  }
  return product;
}
