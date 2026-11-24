import { useState } from 'react';
import { Package, Search, ChevronRight, MapPin, CreditCard, Calendar, ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import type { OrderRow } from '@/lib/models';
import { formatINR } from '@/lib/constants';

type Props = {
  onBack: () => void;
};

const STATUS_COLORS: Record<string, string> = {
  Processing: 'bg-sun-100 text-sun-700',
  Shipped: 'bg-sky-100 text-sky-700',
  Delivered: 'bg-leaf-100 text-leaf-700',
  Cancelled: 'bg-coral-100 text-coral-700',
  Pending: 'bg-sun-100 text-sun-700',
};

export function OrderHistoryPage({ onBack }: Props) {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchEmail, setSearchEmail] = useState('');
  const [searchOrderNumber, setSearchOrderNumber] = useState('');
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null);

  const searchOrders = async () => {
    if (!searchEmail.trim() || !searchOrderNumber.trim()) return;
    setLoading(true);
    setSearched(true);
    setError(null);
    try {
      const data = await api<OrderRow[]>('orders', {
        query: {
          email: searchEmail.trim(),
          order_number: searchOrderNumber.trim(),
        },
      });
      setOrders(data);
    } catch (err) {
      setOrders([]);
      setError(err instanceof Error ? err.message : 'Could not find this order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-leaf-50/40 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-leaf-500 to-leaf-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-sm text-leaf-50/90 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Shop
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-700 mb-2">Order History</h1>
          <p className="text-leaf-50/90 text-sm">Track your past nursery purchases and their status.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search bar */}
        <div className="bg-white rounded-2xl border border-leaf-100 p-4 mb-6 shadow-sm">
          <p className="text-sm font-600 text-leaf-800 mb-2">Find your order using your email and order number</p>
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_14rem_auto] gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-leaf-400" />
              <input
                type="email"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && searchOrders()}
                placeholder="Enter your email (e.g. rahul@email.com)"
                className="w-full pl-10 pr-4 py-2.5 bg-leaf-50/50 border border-leaf-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
              />
            </div>
            <input
              type="text"
              value={searchOrderNumber}
              onChange={(e) => setSearchOrderNumber(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchOrders()}
              placeholder="Order number (MG-XXXXXXXX)"
              className="min-w-0 px-4 py-2.5 bg-leaf-50/50 border border-leaf-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
            />
            <button
              onClick={searchOrders}
              disabled={!searchEmail.trim() || !searchOrderNumber.trim()}
              className="px-5 py-2.5 bg-gradient-to-r from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-600 rounded-xl transition-colors shadow-sm"
            >
              Search
            </button>
          </div>
        </div>
        {error && <p className="mb-5 p-3 rounded-xl bg-coral-50 text-coral-700 text-sm">{error}</p>}

        {/* Orders list */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-leaf-100 p-5 animate-pulse">
                <div className="h-5 w-1/3 bg-leaf-100 rounded mb-3" />
                <div className="h-4 w-1/2 bg-leaf-100 rounded" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-leaf-50 flex items-center justify-center mx-auto mb-4">
              <Package className="w-7 h-7 text-leaf-300" />
            </div>
            <h3 className="font-display text-lg font-600 text-leaf-900 mb-1">
              {searched ? 'No matching order found' : 'Look up an order'}
            </h3>
            <p className="text-sm text-leaf-500">
              {searched ? 'Check that your email and order number match your order confirmation.' : 'Enter the email and order number from your order confirmation.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-leaf-100 overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Order header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 border-b border-leaf-50">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-leaf-400 to-leaf-600 flex items-center justify-center flex-shrink-0">
                      <Package className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-display font-700 text-leaf-900">{order.order_number}</p>
                      <p className="text-xs text-leaf-500 flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-600 ${STATUS_COLORS[order.status] ?? 'bg-leaf-100 text-leaf-700'}`}>
                      {order.status}
                    </span>
                    <span className="font-display text-lg font-700 text-leaf-900">{formatINR(order.total)}</span>
                  </div>
                </div>

                {/* Order body */}
                <div className="p-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
                    {/* Items */}
                    <div>
                      <p className="text-xs font-600 text-leaf-500 uppercase tracking-wide mb-2">Items ({order.items.length})</p>
                      <div className="space-y-1">
                        {order.items.slice(0, 3).map((item, i) => (
                          <p key={i} className="text-sm text-leaf-700">
                            {item.name} × {item.quantity}
                          </p>
                        ))}
                        {order.items.length > 3 && (
                          <p className="text-xs text-leaf-400">+{order.items.length - 3} more items</p>
                        )}
                      </div>
                    </div>
                    {/* Address */}
                    <div>
                      <p className="text-xs font-600 text-leaf-500 uppercase tracking-wide mb-2">Shipping Address</p>
                      <p className="text-sm text-leaf-700 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-leaf-400 mt-0.5 flex-shrink-0" />
                        <span>{order.address_line}, {order.city}, {order.state} — {order.pincode}</span>
                      </p>
                      <p className="text-sm text-leaf-500 flex items-center gap-1.5 mt-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-leaf-400" />
                        {order.payment_method === 'COD' ? 'Cash on Delivery' : order.payment_method}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="flex items-center gap-1 text-sm font-600 text-leaf-600 hover:text-leaf-700 mt-2"
                  >
                    View Details
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order detail modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-leaf-950/50 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} />
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 animate-scale-in shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-700 text-leaf-900">{selectedOrder.order_number}</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-leaf-500 hover:text-leaf-700">✕</button>
            </div>
            <div className="space-y-3 text-sm">
              <DetailRow label="Customer" value={selectedOrder.customer_name} />
              <DetailRow label="Email" value={selectedOrder.email} />
              <DetailRow label="Phone" value={selectedOrder.phone} />
              <DetailRow label="Address" value={`${selectedOrder.address_line}, ${selectedOrder.city}, ${selectedOrder.state} — ${selectedOrder.pincode}`} />
              <DetailRow label="Payment" value={selectedOrder.payment_method === 'COD' ? 'Cash on Delivery' : selectedOrder.payment_method} />
              <DetailRow label="Status" value={selectedOrder.status} />
              <div className="border-t border-leaf-100 pt-3">
                <p className="text-xs font-600 text-leaf-500 uppercase mb-2">Items</p>
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="flex justify-between py-1">
                    <span className="text-leaf-700">{item.name} × {item.quantity}</span>
                    <span className="font-600 text-leaf-900">{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-leaf-100 pt-3 space-y-1.5">
                <div className="flex justify-between"><span className="text-leaf-500">Subtotal</span><span className="font-600">{formatINR(selectedOrder.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-leaf-500">Shipping</span><span className="font-600">{selectedOrder.shipping === 0 ? 'Free' : formatINR(selectedOrder.shipping)}</span></div>
                <div className="flex justify-between pt-1.5 border-t border-leaf-100">
                  <span className="font-600 text-leaf-900">Total</span>
                  <span className="font-display font-700 text-leaf-900">{formatINR(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-leaf-500 flex-shrink-0">{label}</span>
      <span className="font-600 text-leaf-900 text-right">{value}</span>
    </div>
  );
}
