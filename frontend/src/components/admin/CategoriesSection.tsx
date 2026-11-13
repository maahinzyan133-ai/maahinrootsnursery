import type { Product } from '@/lib/models';
import { CATEGORIES, formatINR } from '@/lib/constants';
import { Tags } from 'lucide-react';

type Props = { products: Product[] };

export function CategoriesSection({ products }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {CATEGORIES.map((cat) => {
        const items = products.filter((p) => p.category === cat);
        const units = items.reduce((s, p) => s + p.stock, 0);
        const avgPrice = items.length
          ? Math.round(items.reduce((s, p) => s + (p.sale_price ?? p.price), 0) / items.length)
          : 0;
        return (
          <div key={cat} className="bg-white rounded-2xl border border-leaf-100 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl bg-leaf-100 text-leaf-700 flex items-center justify-center">
                <Tags className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-700 text-leaf-900">{cat}</h3>
                <p className="text-xs text-leaf-500">{items.length} products</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-leaf-500">Total stock</span>
                <span className="font-600 text-leaf-900">{units} units</span>
              </div>
              <div className="flex justify-between">
                <span className="text-leaf-500">Avg. price</span>
                <span className="font-600 text-leaf-900">{formatINR(avgPrice)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
