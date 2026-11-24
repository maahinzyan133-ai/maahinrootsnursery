import { useState } from 'react';
import { Search, Eye, X } from 'lucide-react';
import type { Order } from '@/lib/types';
import { formatINR } from '@/lib/constants';

type Props = {
  orders: Order[];
  onStatusChange: (id: string, status: Order['status']) => Promise<boolean>;
};

const STATUSES: Order['status'][] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const statusColors: Record<string, string> = {
  Pending: 'bg-amber-100 text-amber-700',
  Processing: 'bg-blue-100 text-blue-700',
  Shipped: 'bg-leaf-100 text-leaf-700',
  Delivered: 'bg-leaf-600 text-white',
  Cancelled: 'bg-clay-100 text-clay-700',
};

export function OrdersSection({ orders, onStatusChange }: Props) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [viewing, setViewing] = useState<Order | null>(null);

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'All' && o.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return o.order_number.toLowerCase().includes(q)
        || o.customer_name.toLowerCase().includes(q)
        || o.phone.includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-leaf-400" style={{ width: 18, height: 18 }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order number or customer..."
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-leaf-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 bg-white border border-leaf-200 rounded-xl text-sm font-500 text-leaf-800 focus:outline-none focus:ring-2 focus:ring-leaf-400"
        >
          <option>All</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-leaf-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-leaf-100 bg-leaf-50/50">
                <th className="text-left px-5 py-3 font-600 text-leaf-700">Order</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700 hidden sm:table-cell">Customer</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700 hidden md:table-cell">Date</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700">Total</th>
                <th className="text-left px-4 py-3 font-600 text-leaf-700">Status</th>
                <th className="text-right px-5 py-3 font-600 text-leaf-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-leaf-50">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-leaf-50/30">
                  <td className="px-5 py-3">
                    <p className="font-600 text-leaf-900">{o.order_number}</p>
                    <p className="text-xs text-leaf-500 sm:hidden">{o.customer_name}</p>
                  </td>
                  <td className="px-4 py-3 text-leaf-700 hidden sm:table-cell">{o.customer_name}</td>
                  <td className="px-4 py-3 text-leaf-500 hidden md:table-cell">
                    {new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </td>
                  <td className="px-4 py-3 font-600 text-leaf-900">{formatINR(o.total)}</td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Order status for ${o.order_number}`}
                      value={o.status}
                      onChange={(event) => { void onStatusChange(o.id, event.target.value as Order['status']); }}
                      className={`px-2.5 py-1 rounded-full text-xs font-600 border-0 ${statusColors[o.status]}`}
                    >
                      {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => setViewing(o)} className="w-8 h-8 inline-flex items-center justify-center text-leaf-600 hover:bg-leaf-50 rounded-lg">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-leaf-950/50 backdrop-blur-sm" onClick={() => setViewing(null)} />
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 animate-scale-in shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-700 text-leaf-900">{viewing.order_number}</h3>
              <button onClick={() => setViewing(null)} className="w-9 h-9 flex items-center justify-center text-leaf-600 hover:bg-leaf-50 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <Row label="Customer" value={viewing.customer_name} />
              <Row label="Mobile" value={viewing.phone} />
              <Row label="Address" value={`${viewing.address_line}, ${viewing.city}, ${viewing.state} — ${viewing.pincode}`} />
              <Row label="Items" value={String(viewing.items_count)} />
              <Row label="Date" value={new Date(viewing.created_at).toLocaleDateString('en-IN')} />
              <Row label="Status" value={viewing.status} />
              <div className="border-t border-leaf-100 pt-3 flex justify-between">
                <span className="font-600 text-leaf-900">Total</span>
                <span className="font-display font-700 text-leaf-900">{formatINR(viewing.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-leaf-500">{label}</span>
      <span className="font-600 text-leaf-900">{value}</span>
    </div>
  );
}
