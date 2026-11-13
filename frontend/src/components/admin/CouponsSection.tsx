import { Plus, TicketPercent } from 'lucide-react';
import type { Coupon } from '@/lib/types';

type Props = { coupons: Coupon[] };

export function CouponsSection({ coupons }: Props) {
  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button className="flex items-center gap-2 px-4 py-2.5 bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-600 rounded-xl">
          <Plus className="w-4 h-4" />
          Add Coupon
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-leaf-100 overflow-hidden">
            <div className="p-5 border-b border-leaf-50 border-dashed">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TicketPercent className="w-5 h-5 text-leaf-600" />
                  <span className="font-display text-lg font-700 text-leaf-900 tracking-wide">{c.code}</span>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-600 ${c.active ? 'bg-leaf-100 text-leaf-700' : 'bg-leaf-100 text-leaf-400'}`}>
                  {c.active ? 'Active' : 'Expired'}
                </span>
              </div>
              <p className="font-display text-3xl font-700 text-leaf-600 mt-3">{c.discount_percent}% OFF</p>
            </div>
            <div className="p-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-leaf-500">Used</span>
                <span className="font-600 text-leaf-900">{c.used} / {c.max_uses}</span>
              </div>
              <div className="h-2 bg-leaf-50 rounded-full overflow-hidden">
                <div className="h-full bg-leaf-500 rounded-full" style={{ width: `${(c.used / c.max_uses) * 100}%` }} />
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-leaf-500">Expires</span>
                <span className="font-600 text-leaf-900">{new Date(c.expires_at).toLocaleDateString('en-IN')}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
