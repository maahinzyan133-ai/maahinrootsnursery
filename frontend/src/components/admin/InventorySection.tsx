import { useMemo } from 'react';
import { Boxes, AlertTriangle, PackageX, TrendingUp } from 'lucide-react';
import type { Product } from '@/lib/models';
import { CATEGORIES, formatINR } from '@/lib/constants';

type Props = { products: Product[] };

export function InventorySection({ products }: Props) {
  const totalUnits = products.reduce((s, p) => s + p.stock, 0);
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 10);
  const outOfStock = products.filter((p) => p.stock === 0);
  const stockValue = products.reduce((s, p) => s + p.stock * (p.sale_price ?? p.price), 0);

  const byCategory = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = products.filter((p) => p.category === cat);
      const units = items.reduce((s, p) => s + p.stock, 0);
      return { category: cat, count: items.length, units };
    });
  }, [products]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStat icon={Boxes} label="Total Units" value={String(totalUnits)} tint="bg-leaf-100 text-leaf-700" />
        <MiniStat icon={TrendingUp} label="Stock Value" value={formatINR(stockValue)} tint="bg-blue-100 text-blue-700" />
        <MiniStat icon={AlertTriangle} label="Low Stock" value={String(lowStock.length)} tint="bg-amber-100 text-amber-700" />
        <MiniStat icon={PackageX} label="Out of Stock" value={String(outOfStock.length)} tint="bg-clay-100 text-clay-700" />
      </div>

      <div className="bg-white rounded-2xl border border-leaf-100 overflow-hidden">
        <div className="p-5 border-b border-leaf-100">
          <h3 className="font-display text-base font-700 text-leaf-900">Stock by Category</h3>
        </div>
        <div className="divide-y divide-leaf-50">
          {byCategory.map((c) => {
            const maxUnits = Math.max(...byCategory.map((x) => x.units), 1);
            return (
              <div key={c.category} className="p-4 flex items-center gap-4">
                <span className="text-sm font-600 text-leaf-800 w-40 flex-shrink-0">{c.category}</span>
                <div className="flex-1 h-2.5 bg-leaf-50 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-leaf-500 rounded-full transition-all"
                    style={{ width: `${(c.units / maxUnits) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-600 text-leaf-700 w-12 text-right">{c.units}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-leaf-100 overflow-hidden">
        <div className="p-5 border-b border-leaf-100">
          <h3 className="font-display text-base font-700 text-leaf-900">All Inventory</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-leaf-100 bg-leaf-50/50">
                <th className="text-left px-5 py-3 font-600 text-leaf-700">Product</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700 hidden sm:table-cell">SKU</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700">Stock</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700 hidden md:table-cell">Value</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-leaf-50">
              {products.map((p) => {
                const status = p.stock === 0 ? 'Out of stock' : p.stock <= 10 ? 'Low stock' : 'In stock';
                const color = p.stock === 0 ? 'bg-clay-100 text-clay-700' : p.stock <= 10 ? 'bg-amber-100 text-amber-700' : 'bg-leaf-100 text-leaf-700';
                return (
                  <tr key={p.id} className="hover:bg-leaf-50/30">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image_url ?? ''} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <span className="font-600 text-leaf-900 truncate">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-leaf-600 hidden sm:table-cell">{p.sku}</td>
                    <td className="px-4 py-3 font-700 text-leaf-900">{p.stock}</td>
                    <td className="px-4 py-3 text-leaf-600 hidden md:table-cell">{formatINR(p.stock * (p.sale_price ?? p.price))}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-600 ${color}`}>{status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value, tint }: { icon: typeof Boxes; label: string; value: string; tint: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-leaf-100">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${tint}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-xs text-leaf-500 mb-1">{label}</p>
      <p className="font-display text-xl font-700 text-leaf-900">{value}</p>
    </div>
  );
}
