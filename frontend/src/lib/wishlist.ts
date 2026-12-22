const STORAGE_KEY = 'maahin-roots-wishlist';
const CHANGE_EVENT = 'maahin-roots-wishlist-change';

export function getWishlistIds(): string[] {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return [];
  try {
    const ids: unknown = JSON.parse(saved);
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleWishlist(productId: string): string[] {
  const ids = getWishlistIds();
  const next = ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId];
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return next;
}

export function wishlistChangeEvent(): string {
  return CHANGE_EVENT;
}
