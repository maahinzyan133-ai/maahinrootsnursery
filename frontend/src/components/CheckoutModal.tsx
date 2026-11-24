import { useState } from 'react';
import { X, MapPin, Check, Package, CheckCircle2 } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { api } from '@/lib/api';
import { formatINR } from '@/lib/constants';

type Step = 'address' | 'confirmed';

export function CheckoutModal() {
  const { items, subtotal, checkoutOpen, closeCheckout, clearCart } = useCart();
  const [step, setStep] = useState<Step>('address');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState('');
  const [placedTotal, setPlacedTotal] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  if (!checkoutOpen) return null;

  const shipping = subtotal >= 499 ? 0 : 49;
  const total = subtotal + shipping;

  const set = (field: keyof typeof form, value: string) => setForm({ ...form, [field]: value });

  const validateAddress = () => {
    if (!form.name.trim() || !form.phone.trim()) return 'Please fill in your name and mobile number.';
    if (!form.address.trim()) return 'Please enter your address.';
    if (!form.city.trim() || !form.state.trim() || !form.pincode.trim()) return 'Please complete city, state, and pincode.';
    if (!/^\d{6}$/.test(form.pincode)) return 'Pincode must be 6 digits.';
    if (!/^\d{10}$/.test(form.phone.replace(/\s/g, ''))) return 'Phone must be 10 digits.';
    return null;
  };

  const handlePlaceOrder = async () => {
    const err = validateAddress();
    if (err) { setError(err); return; }
    setSubmitting(true);
    setError(null);
    try {
      const { order_number: orderNum, total: orderTotal } = await api<{ order_number: string; total: number }>('orders', {
        method: 'POST',
        body: {
          customer_name: form.name.trim(),
          phone: form.phone.replace(/\s/g, ''),
          address_line: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
          items: items.map((i) => ({
            product_id: i.product_id,
            quantity: i.quantity,
            unit_price: i.sale_price ?? i.price,
          })),
        },
      });
      setOrderNumber(orderNum);
      setPlacedTotal(orderTotal);
      setStep('confirmed');
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    closeCheckout();
    setTimeout(() => {
      setStep('address');
      setError(null);
      setOrderNumber('');
      setPlacedTotal(null);
      setForm({ name: '', phone: '', address: '', city: '', state: '', pincode: '' });
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-leaf-950/60 backdrop-blur-sm animate-fade-in" onClick={handleClose} />
      <div className="relative bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto scrollbar-hide animate-scale-in shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-5 border-b border-leaf-100 bg-white">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="font-display text-lg font-700 text-leaf-900">Checkout</h2>
              <div className="flex items-center gap-2 mt-1">
                <StepDot active={step === 'address'} done={step !== 'address'} label="Address" />
                <div className={`w-6 h-0.5 ${step === 'confirmed' ? 'bg-leaf-500' : 'bg-leaf-200'}`} />
                <StepDot active={step === 'confirmed'} done={false} label="Done" />
              </div>
            </div>
          </div>
          <button onClick={handleClose} className="w-9 h-9 flex items-center justify-center text-leaf-600 hover:bg-leaf-50 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          {/* Step 1: Address */}
          {step === 'address' && (
            <div className="animate-fade-in">
              <h3 className="flex items-center gap-2 text-sm font-700 text-leaf-800 mb-4">
                <MapPin className="w-4 h-4 text-leaf-600" /> Delivery Address
              </h3>
              {error && <p className="text-sm text-coral-600 bg-coral-50 rounded-lg p-3 mb-4">{error}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Contact Name" value={form.name} onChange={(v) => set('name', v)} placeholder="Rahul Kumar" />
                <Input label="Phone" value={form.phone} onChange={(v) => set('phone', v)} placeholder="9876543210" type="tel" />
                <Input label="Pincode" value={form.pincode} onChange={(v) => set('pincode', v)} placeholder="700024" />
                <div className="sm:col-span-2">
                  <Input label="Delivery Address" value={form.address} onChange={(v) => set('address', v)} placeholder="House, road, locality" />
                </div>
                <Input label="City" value={form.city} onChange={(v) => set('city', v)} placeholder="Hudarait" />
                <Input label="State" value={form.state} onChange={(v) => set('state', v)} placeholder="West Bengal" />
              </div>

              {/* Order summary */}
              <OrderSummary items={items} subtotal={subtotal} shipping={shipping} total={total} />

              <button
                onClick={handlePlaceOrder}
                disabled={submitting}
                className="w-full mt-5 py-3.5 bg-gradient-to-r from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 disabled:opacity-50 text-white font-600 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md active:scale-[0.98]"
              >
                {submitting ? 'Placing Order…' : (
                  <>
                    <Check className="w-5 h-5" />
                    Place Order — {formatINR(total)}
                  </>
                )}
              </button>
            </div>
          )}

          {/* Order confirmation */}
          {step === 'confirmed' && (
            <div className="text-center py-8 animate-scale-in">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-leaf-400 to-leaf-600 flex items-center justify-center mx-auto mb-5 shadow-lg">
                <CheckCircle2 className="w-10 h-10 text-white" />
              </div>
              <h3 className="font-display text-2xl font-700 text-leaf-900 mb-2">Order Placed!</h3>
              <p className="text-sm text-leaf-600 mb-1">Thank you for choosing Maahin Roots Nursery.</p>
              <p className="text-sm text-leaf-500 mb-5">Save your order number and mobile number to track this order.</p>

              <div className="inline-flex items-center gap-2 px-5 py-3 bg-leaf-50 rounded-xl border border-leaf-100 mb-5">
                <Package className="w-5 h-5 text-leaf-600" />
                <span className="text-sm font-700 text-leaf-900">Order {orderNumber}</span>
              </div>

              <div className="p-4 bg-leaf-50/70 rounded-xl border border-leaf-100 text-left mb-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-leaf-600">Order Total</span>
                  <span className="text-sm font-700 text-leaf-900">{formatINR(placedTotal ?? total)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-leaf-600">Status</span>
                  <span className="px-2.5 py-1 bg-sun-100 text-sun-700 rounded-full text-xs font-600">Processing</span>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="px-6 py-3 bg-gradient-to-r from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 text-white font-600 rounded-xl transition-colors shadow-md"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StepDot({ active, done, label }: { active: boolean; done: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-700 ${
        done ? 'bg-leaf-500 text-white' : active ? 'bg-leaf-500 text-white' : 'bg-leaf-100 text-leaf-400'
      }`}>
        {done ? <Check className="w-3 h-3" /> : label.charAt(0)}
      </div>
      <span className={`text-xs ${active || done ? 'font-600 text-leaf-700' : 'text-leaf-400'}`}>{label}</span>
    </div>
  );
}

function Input({ label, value, onChange, placeholder, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; type?: string }) {
  return (
    <div>
      <label className="block text-xs font-600 text-leaf-700 mb-1.5">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 bg-white border border-leaf-200 rounded-xl text-sm text-leaf-900 placeholder:text-leaf-300 focus:outline-none focus:ring-2 focus:ring-leaf-400"
      />
    </div>
  );
}

function OrderSummary({ items, subtotal, shipping, total }: { items: { name: string; quantity: number; image_url: string | null }[]; subtotal: number; shipping: number; total: number }) {
  return (
    <div className="mt-5 p-4 bg-leaf-50/50 rounded-xl border border-leaf-100">
      <h4 className="text-xs font-600 text-leaf-700 uppercase tracking-wide mb-3">Order Summary</h4>
      <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
        {items.map((item, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-leaf-700 line-clamp-1 flex-grow">
              {item.name} × {item.quantity}
            </span>
          </div>
        ))}
      </div>
      <div className="border-t border-leaf-100 pt-2 space-y-1.5">
        <div className="flex justify-between text-sm">
          <span className="text-leaf-600">Subtotal</span>
          <span className="font-600 text-leaf-900">{formatINR(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-leaf-600">Shipping</span>
          <span className="font-600 text-leaf-900">{shipping === 0 ? 'Free' : formatINR(shipping)}</span>
        </div>
        <div className="flex justify-between pt-1.5 border-t border-leaf-100">
          <span className="font-600 text-leaf-900">Total</span>
          <span className="font-display text-lg font-700 text-leaf-900">{formatINR(total)}</span>
        </div>
      </div>
    </div>
  );
}
