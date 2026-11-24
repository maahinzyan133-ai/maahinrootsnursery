import { useEffect, useState } from 'react';
import type { Customer } from '@/lib/types';
import { formatINR } from '@/lib/constants';
import { api } from '@/lib/api';

type Props = { customers: Customer[] };
type Subscriber = { id: string; email: string; subscribed_at: string };

export function CustomersSection({ customers }: Props) {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadSubscribers = () => api<Subscriber[]>('admin/newsletter').then(setSubscribers);
  useEffect(() => { loadSubscribers().catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : 'Could not load newsletter subscribers.')); }, []);

  const removeSubscriber = async (id: string) => {
    try {
      await api(`admin/newsletter/${id}`, { method: 'DELETE' });
      await loadSubscribers();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not remove subscriber.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-leaf-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-leaf-100 bg-leaf-50/50">
              <th className="text-left px-5 py-3 font-600 text-leaf-700">Customer</th>
              <th className="text-left px-4 py-3 font-600 text-leaf-700 hidden sm:table-cell">Mobile</th>
              <th className="text-left px-4 py-3 font-600 text-leaf-700">Orders</th>
              <th className="text-left px-4 py-3 font-600 text-leaf-700">Order Value</th>
              <th className="text-left px-4 py-3 font-600 text-leaf-700 hidden md:table-cell">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-leaf-50">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-leaf-50/30">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-leaf-400 to-leaf-600 flex items-center justify-center text-white text-xs font-700">
                      {c.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <span className="font-600 text-leaf-900">{c.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-leaf-600 hidden sm:table-cell">{c.phone}</td>
                <td className="px-4 py-3 font-600 text-leaf-900">{c.orders}</td>
                <td className="px-4 py-3 font-600 text-leaf-900">{formatINR(c.total_order_value)}</td>
                <td className="px-4 py-3 text-leaf-500 hidden md:table-cell">
                  {new Date(c.joined_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
      <section className="bg-white rounded-2xl border border-leaf-100 overflow-hidden">
        <div className="p-5 border-b border-leaf-100"><h2 className="font-display font-700 text-leaf-900">Newsletter subscribers</h2><p className="text-xs text-leaf-500 mt-1">Separate opt-in list; these are not customer accounts.</p></div>
        {error && <p className="p-3 text-sm text-clay-600">{error}</p>}
        <div className="divide-y divide-leaf-50">
          {subscribers.map((subscriber) => <div key={subscriber.id} className="flex items-center justify-between gap-3 p-4 text-sm"><span>{subscriber.email}</span><span className="text-leaf-500">{new Date(subscriber.subscribed_at).toLocaleDateString('en-IN')}</span><button onClick={() => void removeSubscriber(subscriber.id)} className="text-clay-600">Remove</button></div>)}
          {!subscribers.length && <p className="p-5 text-sm text-leaf-500">No newsletter subscribers yet.</p>}
        </div>
      </section>
    </div>
  );
}
