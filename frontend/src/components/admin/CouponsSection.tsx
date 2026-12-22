import { useEffect, useState, type FormEvent } from 'react';
import { Plus, TicketPercent, Trash2 } from 'lucide-react';
import type { Coupon } from '@/lib/types';
import { api } from '@/lib/api';

export function CouponsSection() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState(10);
  const [maxUses, setMaxUses] = useState(0);
  const [expiresAt, setExpiresAt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = () => api<Coupon[]>('admin/coupons').then(setCoupons);
  useEffect(() => { load().catch((loadError: unknown) => setError(loadError instanceof Error ? loadError.message : 'Could not load coupons.')); }, []);

  const createCoupon = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      await api<Coupon>('admin/coupons', {
        method: 'POST',
        body: { code: code.trim(), discount_percent: discount, max_uses: maxUses, expires_at: expiresAt || undefined },
      });
      setCode('');
      setExpiresAt('');
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save coupon.');
    }
  };

  const updateActive = async (coupon: Coupon) => {
    try {
      await api<{ updated: boolean }>(`admin/coupons/${coupon.id}`, { method: 'PATCH', body: { active: !coupon.active } });
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not update coupon.');
    }
  };

  const deleteCoupon = async (coupon: Coupon) => {
    try {
      await api<{ deleted: boolean }>(`admin/coupons/${coupon.id}`, { method: 'DELETE' });
      await load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete coupon.');
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={createCoupon} className="grid gap-3 rounded-2xl border border-leaf-100 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input required maxLength={40} value={code} onChange={(event) => setCode(event.target.value)} placeholder="Coupon code" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
        <input required type="number" min={1} max={100} value={discount} onChange={(event) => setDiscount(Number(event.target.value))} aria-label="Discount percent" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
        <input type="number" min={0} value={maxUses} onChange={(event) => setMaxUses(Number(event.target.value))} placeholder="Max uses (0 = unlimited)" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
        <input type="date" value={expiresAt} onChange={(event) => setExpiresAt(event.target.value)} aria-label="Expiry date" className="rounded-xl border border-leaf-200 px-3 py-2.5 text-sm" />
        <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-leaf-600 px-4 py-2.5 text-sm font-600 text-white"><Plus className="w-4 h-4" /> Add Coupon</button>
      </form>
      {error && <p className="rounded-xl bg-clay-50 p-3 text-sm text-clay-700">{error}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((coupon) => (
          <div key={coupon.id} className="bg-white rounded-2xl border border-leaf-100 overflow-hidden">
            <div className="p-5 border-b border-leaf-50 border-dashed">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2"><TicketPercent className="w-5 h-5 text-leaf-600" /><span className="font-display text-lg font-700 text-leaf-900">{coupon.code}</span></div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-600 ${coupon.active ? 'bg-leaf-100 text-leaf-700' : 'bg-clay-100 text-clay-700'}`}>{coupon.active ? 'Active' : 'Inactive'}</span>
              </div>
              <p className="font-display text-3xl font-700 text-leaf-600 mt-3">{coupon.discount_percent}% OFF</p>
            </div>
            <div className="p-5 space-y-3 text-sm">
              <p className="text-leaf-600">Used {coupon.used} {coupon.max_uses ? `/ ${coupon.max_uses}` : '· unlimited'}</p>
              <p className="text-leaf-500">Expires {coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString('en-IN') : 'Never'}</p>
              <div className="flex gap-2">
                <button onClick={() => updateActive(coupon)} className="flex-1 rounded-lg border border-leaf-200 py-2 text-leaf-700">{coupon.active ? 'Deactivate' : 'Activate'}</button>
                <button onClick={() => deleteCoupon(coupon)} aria-label={`Delete ${coupon.code}`} className="rounded-lg border border-clay-100 px-3 text-clay-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {!coupons.length && !error && <p className="text-center text-sm text-leaf-500 py-8">No coupons created yet.</p>}
    </div>
  );
}
