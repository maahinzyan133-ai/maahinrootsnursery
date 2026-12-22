import { normalizeBoolean } from './validation.js';

export function productRow(row) {
  return {
    ...row,
    id: String(row.id),
    price: Number(row.price),
    sale_price: row.sale_price === null ? null : Number(row.sale_price),
    stock: Number(row.stock),
    is_bestseller: normalizeBoolean(row.is_bestseller),
    is_active: normalizeBoolean(row.is_active),
  };
}

export function orderRow(row) {
  const items = typeof row.items === 'string' ? JSON.parse(row.items) : row.items;
  return {
    ...row,
    id: String(row.id),
    items,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount ?? 0),
    shipping: Number(row.shipping),
    total: Number(row.total),
    items_count: items.reduce((count, item) => count + Number(item.quantity), 0),
  };
}
