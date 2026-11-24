import { Package, ShoppingCart, Users, IndianRupee, TrendingUp, ArrowUpRight, ArrowDownRight, Leaf } from 'lucide-react';
import type { Product } from '@/lib/models';
import type { Order, Customer } from '@/lib/types';
import { formatINR } from '@/lib/constants';

type Props = {
  products: Product[];
  orders: Order[];
  customers: Customer[];
};

export function OverviewSection({ products, orders, customers }: Props) {
  const totalOrderValue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 10);
  const outOfStock = products.filter((p) => p.stock === 0);
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);

  const stats = [
    {
      label: 'Order Value',
      value: formatINR(totalOrderValue),
      change: '+12.5%',
      up: true,
      icon: IndianRupee,
      tint: 'bg-leaf-100 text-leaf-700',
    },
    {
      label: 'Orders',
      value: String(orders.length),
      change: '+8.2%',
      up: true,
      icon: ShoppingCart,
      tint: 'bg-clay-100 text-clay-700',
    },
    {
      label: 'Products',
      value: String(products.length),
      change: '+3',
      up: true,
      icon: Package,
      tint: 'bg-blue-100 text-blue-700',
    },
    {
      label: 'Customers',
      value: String(customers.length),
      change: '+5.1%',
      up: true,
      icon: Users,
      tint: 'bg-amber-100 text-amber-700',
    },
  ];

  const recentOrders = orders.slice(0, 6);
  const statusColors: Record<string, string> = {
    Pending: 'bg-amber-100 text-amber-700',
    Processing: 'bg-blue-100 text-blue-700',
    Shipped: 'bg-leaf-100 text-leaf-700',
    Delivered: 'bg-leaf-600 text-white',
    Cancelled: 'bg-clay-100 text-clay-700',
  };

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-2xl p-5 border border-leaf-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${s.tint}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <span className={`flex items-center gap-0.5 text-xs font-600 ${s.up ? 'text-leaf-600' : 'text-clay-600'}`}>
                {s.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {s.change}
              </span>
            </div>
            <p className="text-sm text-leaf-500 mb-1">{s.label}</p>
            <p className="font-display text-2xl font-700 text-leaf-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-leaf-100 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-leaf-100">
            <h3 className="font-display text-base font-700 text-leaf-900">Recent Orders</h3>
            <button className="text-sm font-600 text-leaf-600 hover:text-leaf-700">View all</button>
          </div>
          <div className="divide-y divide-leaf-50">
            {recentOrders.map((o) => (
              <div key={o.id} className="flex items-center justify-between p-4 hover:bg-leaf-50/40 transition-colors">
                <div className="min-w-0">
                  <p className="font-600 text-sm text-leaf-900">{o.order_number}</p>
                  <p className="text-xs text-leaf-500 truncate">{o.customer_name} · {o.items_count} item{o.items_count > 1 ? 's' : ''}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-600 ${statusColors[o.status]}`}>
                    {o.status}
                  </span>
                  <span className="font-display font-700 text-sm text-leaf-900">{formatINR(o.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inventory snapshot */}
        <div className="bg-white rounded-2xl border border-leaf-100 p-5">
          <h3 className="font-display text-base font-700 text-leaf-900 mb-4">Inventory Health</h3>
          <div className="space-y-4">
            <StatRow label="Total stock units" value={String(totalStock)} icon={Package} tint="text-leaf-600" />
            <StatRow label="Low stock items" value={String(lowStock.length)} icon={TrendingUp} tint="text-amber-600" />
            <StatRow label="Out of stock" value={String(outOfStock.length)} icon={ArrowDownRight} tint="text-clay-600" />
          </div>
          <div className="mt-5 p-4 bg-leaf-50 rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <Leaf className="w-4 h-4 text-leaf-600" />
              <span className="text-sm font-600 text-leaf-800">Top Seller</span>
            </div>
            {(() => {
              const best = products.find((p) => p.is_bestseller);
              return best ? (
                <div className="flex items-center gap-3">
                  <img src={best.image_url ?? ''} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  <div className="min-w-0">
                    <p className="text-sm font-600 text-leaf-900 truncate">{best.name}</p>
                    <p className="text-xs text-leaf-500">{formatINR(best.sale_price ?? best.price)} · {best.stock} in stock</p>
                  </div>
                </div>
              ) : <p className="text-sm text-leaf-500">No bestseller flagged.</p>;
            })()}
          </div>
        </div>
      </div>

      {/* Low stock alert table */}
      {lowStock.length > 0 && (
        <div className="bg-white rounded-2xl border border-leaf-100 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-leaf-100">
            <h3 className="font-display text-base font-700 text-leaf-900">Low Stock Alerts</h3>
            <span className="px-2.5 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-600">
              {lowStock.length} items
            </span>
          </div>
          <div className="divide-y divide-leaf-50">
            {lowStock.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-4 hover:bg-leaf-50/40">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={p.image_url ?? ''} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-600 text-leaf-900 truncate">{p.name}</p>
                    <p className="text-xs text-leaf-500">{p.sku}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <span className="text-xs text-leaf-500">{p.category}</span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-700 ${p.stock <= 5 ? 'bg-clay-100 text-clay-700' : 'bg-amber-100 text-amber-700'}`}>
                    {p.stock} left
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatRow({ label, value, icon: Icon, tint }: { label: string; value: string; icon: typeof Package; tint: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-sm text-leaf-600">
        <Icon className={`w-4 h-4 ${tint}`} />
        {label}
      </span>
      <span className="font-display font-700 text-leaf-900">{value}</span>
    </div>
  );
}
