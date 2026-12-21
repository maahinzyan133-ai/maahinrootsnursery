import { useEffect, useState } from 'react';
import { X, MapPin, Check, Package, CheckCircle2, TicketPercent } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { api } from '@/lib/api';
import { formatINR } from '@/lib/constants';
import { useLanguage } from '@/lib/language';
import { useStoreSettings } from '@/lib/useStoreSettings';

type Step = 'address' | 'confirmed';
type DeliveryCheck = { available: boolean; shipping_charge: number; free_shipping_threshold: number; city?: string | null; state?: string | null };

export function CheckoutModal() {
  const { items, subtotal, checkoutOpen, closeCheckout, clearCart } = useCart();
  const { t } = useLanguage();
  const settings = useStoreSettings();
  const [step, setStep] = useState<Step>('address');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState('');
  const [placedTotal, setPlacedTotal] = useState<number | null>(null);
  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryCheck | null>(null);
  const [deliveryError, setDeliveryError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  useEffect(() => {
    if (!/^\d{6}$/.test(form.pincode)) {
      setDeliveryInfo(null);
      setDeliveryError(null);
      return;
    }
    const timer = window.setTimeout(() => {
      api<DeliveryCheck>('delivery/check', { query: { pincode: form.pincode } })
        .then((result) => {
          setDeliveryInfo(result);
          setDeliveryError(result.available ? null : 'Delivery is not available for this PIN code.');
          if (result.city || result.state) {
            setForm((current) => ({ ...current, city: result.city ?? current.city, state: result.state ?? current.state }));
          }
        })
        .catch((error: unknown) => {
          setDeliveryInfo(null);
          setDeliveryError(error instanceof Error ? error.message : 'Could not verify delivery availability.');
        });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [form.pincode]);

  if (!checkoutOpen) return null;

  const shippingCharge = deliveryInfo?.shipping_charge ?? Number(settings.base_shipping_charge);
  const freeShippingThreshold = deliveryInfo?.free_shipping_threshold ?? Number(settings.free_shipping_threshold);
  const shipping = subtotal >= freeShippingThreshold ? 0 : shippingCharge;
  const total = Math.max(0, subtotal - couponDiscount) + shipping;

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
      const delivery = await api<DeliveryCheck>('delivery/check', { query: { pincode: form.pincode } });
      if (!delivery.available) throw new Error('Delivery is not available for this PIN code.');
      setDeliveryInfo(delivery);
      const { order_number: orderNum, total: orderTotal } = await api<{ order_number: string; total: number }>('orders', {
        method: 'POST',
        body: {
          customer_name: form.name.trim(),
          phone: form.phone.replace(/\s/g, ''),
          address_line: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
          coupon_code: couponCode.trim() || undefined,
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
      setDeliveryInfo(null);
      setDeliveryError(null);
      setCouponCode('');
      setCouponDiscount(0);
      setCouponError(null);
      setForm({ name: '', phone: '', address: '', city: '', state: '', pincode: '' });
    }, 300);
  };

  const applyCoupon = async () => {
    setCouponError(null);
    try {
      const result = await api<{ code: string; discount: number }>('coupons/validate', {
        method: 'POST',
        body: { code: couponCode.trim(), subtotal },
      });
      setCouponCode(result.code);
      setCouponDiscount(result.discount);
    } catch (error) {
      setCouponDiscount(0);
      setCouponError(error instanceof Error ? error.message : 'Could not validate this coupon.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-leaf-950/60 backdrop-blur-sm animate-fade-in" onClick={handleClose} />
      <div className="relative bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto scrollbar-hide animate-scale-in shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-5 border-b border-leaf-100 bg-white">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="font-display text-lg font-700 text-leaf-900">{t('checkout')}</h2>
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
                <Input label={t('contactName')} value={form.name} onChange={(v) => set('name', v)} placeholder="Rahul Kumar" />
                <Input label={t('mobile')} value={form.phone} onChange={(v) => set('phone', v)} placeholder="9876543210" type="tel" />
                <Input label={t('pincode')} value={form.pincode} onChange={(v) => set('pincode', v)} placeholder="700024" />
                <div className="sm:col-span-2">
                  <Input label={t('address')} value={form.address} onChange={(v) => set('address', v)} placeholder="House, road, locality" />
                </div>
                <Input label={t('city')} value={form.city} onChange={(v) => set('city', v)} placeholder="City" />
                <Input label={t('state')} value={form.state} onChange={(v) => set('state', v)} placeholder="State" />
              </div>
              {deliveryError && <p className="text-sm text-coral-600 mt-3">{deliveryError}</p>}
              {deliveryInfo?.available && <p className="text-sm text-leaf-600 mt-3">Delivery is available for this PIN code.</p>}

              <div className="flex gap-2 mt-4">
                <input
                  value={couponCode}
                  onChange={(event) => { setCouponCode(event.target.value); setCouponDiscount(0); }}
                  placeholder="Coupon code (optional)"
                  className="min-w-0 flex-1 px-3.5 py-2.5 border border-leaf-200 rounded-xl text-sm"
                  aria-label="Coupon code"
                />
                <button onClick={applyCoupon} type="button" className="px-4 py-2.5 border border-leaf-300 rounded-xl text-sm font-600 text-leaf-700">
                  <TicketPercent className="inline w-4 h-4 mr-1" /> Apply
                </button>
              </div>
              {couponDiscount > 0 && <p className="text-sm text-leaf-600 mt-2">Coupon applied: save {formatINR(couponDiscount)}.</p>}
              {couponError && <p className="text-sm text-coral-600 mt-2">{couponError}</p>}

              {/* Order summary */}
              <OrderSummary items={items} subtotal={subtotal} discount={couponDiscount} shipping={shipping} total={total} />

              <button
                onClick={handlePlaceOrder}
                disabled={submitting}
                className="w-full mt-5 py-3.5 bg-gradient-to-r from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 disabled:opacity-50 text-white font-600 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md active:scale-[0.98]"
              >
                {submitting ? 'Placing Order…' : (
                  <>
                    <Check className="w-5 h-5" />
                    {t('placeOrder')} — {formatINR(total)}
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

function OrderSummary({ items, subtotal, discount, shipping, total }: { items: { name: string; quantity: number; image_url: string | null }[]; subtotal: number; discount: number; shipping: number; total: number }) {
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
        {discount > 0 && <div className="flex justify-between text-sm"><span className="text-leaf-600">Discount</span><span className="font-600 text-leaf-900">−{formatINR(discount)}</span></div>}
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
