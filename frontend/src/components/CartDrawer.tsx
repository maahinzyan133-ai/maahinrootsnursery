import { X, ShoppingBag, Minus, Plus, Trash2, ArrowRight, Truck, MessageCircle } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { formatINR } from '@/lib/constants';
import { useStoreSettings, whatsappHref } from '@/lib/useStoreSettings';

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeFromCart, subtotal, totalItems, openCheckout } = useCart();
  const settings = useStoreSettings();

  if (!isOpen) return null;

  const threshold = Number(settings.free_shipping_threshold);
  const shipping = subtotal > 0 ? (subtotal >= threshold ? 0 : Number(settings.base_shipping_charge)) : 0;
  const total = subtotal + shipping;
  const freeShipProgress = threshold > 0 ? Math.min(100, (subtotal / threshold) * 100) : 100;
  const orderMessage = items.map((item) => `${item.name} x ${item.quantity}`).join('\n');

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-leaf-950/50 backdrop-blur-sm animate-fade-in" onClick={closeCart} />
      <div className="absolute right-0 top-0 bottom-0 w-full sm:max-w-md bg-white shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 bg-gradient-to-r from-leaf-500 to-leaf-600 text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            <h2 className="font-display text-lg font-700">Your Cart</h2>
            {totalItems > 0 && (
              <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs font-600">{totalItems} units</span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/15 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-leaf-50 flex items-center justify-center mb-4">
              <ShoppingBag className="w-9 h-9 text-leaf-300" />
            </div>
            <h3 className="font-display text-lg font-600 text-leaf-900 mb-1">Your cart is empty</h3>
            <p className="text-sm text-leaf-500 mb-5">Choose plants by the unit and order exactly what you need for your home or garden.</p>
            <button
              onClick={closeCart}
              className="px-5 py-2.5 bg-gradient-to-r from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 text-white text-sm font-600 rounded-xl transition-colors shadow-md"
            >
              Browse Catalog
            </button>
          </div>
        ) : (
          <>
            {/* Free shipping progress */}
            <div className="px-4 sm:px-5 py-3 bg-sun-50 border-b border-sun-100">
              {shipping === 0 ? (
                <p className="flex items-center gap-2 text-sm font-600 text-leaf-700">
                  <Truck className="w-4 h-4 text-leaf-600" /> Free delivery unlocked!
                </p>
              ) : (
                <p className="text-sm font-600 text-sun-700 mb-2">
                  Add {formatINR(threshold - subtotal)} more for free delivery!
                </p>
              )}
              <div className="h-2 bg-sun-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sun-400 to-sun-500 rounded-full transition-all duration-500"
                  style={{ width: `${freeShipProgress}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
              {items.map((item) => {
                const price = item.sale_price ?? item.price;
                return (
                  <div
                    key={item.product_id}
                    className="flex gap-3 p-3 bg-leaf-50/70 rounded-xl animate-fade-in border border-leaf-100"
                  >
                    <img
                      src={item.image_url ?? ''}
                      alt={item.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-grow min-w-0">
                      <h4 className="font-600 text-sm text-leaf-900 line-clamp-1">{item.name}</h4>
                      <p className="text-xs text-leaf-500 mb-2">{formatINR(price)}/unit</p>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5 bg-white rounded-lg border border-leaf-200 shadow-sm">
                          <button
                            onClick={() => updateQuantity(item.product_id, -1)}
                            className="w-7 h-7 flex items-center justify-center text-leaf-600 hover:bg-leaf-50 rounded-l-lg transition-colors active:scale-90"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-700 text-leaf-900">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product_id, 1)}
                            disabled={item.quantity >= item.stock}
                            className="w-7 h-7 flex items-center justify-center text-leaf-600 hover:bg-leaf-50 disabled:text-leaf-300 rounded-r-lg transition-colors active:scale-90"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-display font-700 text-sm text-leaf-900">
                          {formatINR(price * item.quantity)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      className="self-start w-7 h-7 flex items-center justify-center text-leaf-400 hover:text-coral-600 hover:bg-coral-50 rounded-lg transition-colors flex-shrink-0"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="border-t border-leaf-100 p-4 sm:p-5 space-y-3 bg-white">
              <div className="flex items-center justify-between text-sm text-leaf-600">
                <span>Subtotal ({totalItems} units)</span>
                <span className="font-600 text-leaf-900">{formatINR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-leaf-600">
                <span>Delivery</span>
                <span className="font-600 text-leaf-900">{shipping === 0 ? 'Free' : formatINR(shipping)}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-leaf-100">
                <span className="font-600 text-leaf-900">Total</span>
                <span className="font-display text-xl font-700 text-leaf-900">{formatINR(total)}</span>
              </div>
              <button
                onClick={openCheckout}
                className="w-full py-3.5 bg-gradient-to-r from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 text-white font-600 rounded-xl transition-colors flex items-center justify-center gap-2 active:scale-[0.98] shadow-md"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
              <a href={whatsappHref(settings.whatsapp_number, `Hello Maahin Roots Nursery, I would like to order:\n${orderMessage}`)} target="_blank" rel="noreferrer" className="w-full py-3 rounded-xl border border-leaf-200 text-leaf-700 text-sm font-600 flex items-center justify-center gap-2">
                <MessageCircle className="w-4 h-4" /> Order on WhatsApp
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
