import type { Product } from '@/lib/models';

export function matchesProductSearch(product: Product, search: string): boolean {
  const query = search.trim().toLowerCase();
  if (!query) return true;

  return [
    product.name,
    product.sku,
    product.category,
    product.subcategory,
    product.description,
    product.light_needs,
    product.water_frequency,
    product.care_tips,
    product.difficulty,
  ].some((value) => value?.toLowerCase().includes(query));
}
