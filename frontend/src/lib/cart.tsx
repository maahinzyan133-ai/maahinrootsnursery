import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { CartItem } from './types';
import type { Product } from './models';

type CartContextValue = {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  checkoutOpen: boolean;
  openCheckout: () => void;
  closeCheckout: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readSavedCart(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem('maahin-cart') ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((item): item is CartItem =>
      typeof item === 'object'
      && item !== null
      && 'product_id' in item && typeof item.product_id === 'string'
      && 'name' in item && typeof item.name === 'string'
      && 'price' in item && typeof item.price === 'number'
      && 'quantity' in item && typeof item.quantity === 'number'
      && 'stock' in item && typeof item.stock === 'number'
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readSavedCart);
  const [isOpen, setIsOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  useEffect(() => {
    window.localStorage.setItem('maahin-cart', JSON.stringify(items));
  }, [items]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const openCheckout = useCallback(() => { setIsOpen(false); setCheckoutOpen(true); }, []);
  const closeCheckout = useCallback(() => setCheckoutOpen(false), []);

  const addToCart = useCallback((product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((i) =>
          i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          product_id: product.id,
          name: product.name,
          price: product.price,
          sale_price: product.sale_price,
          image_url: product.image_url,
          quantity: 1,
          stock: product.stock,
        },
      ];
    });
    setIsOpen(true);
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product_id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.product_id !== productId) return i;
          const next = i.quantity + delta;
          if (next < 1) return { ...i, quantity: 0 };
          if (next > i.stock) return i;
          return { ...i, quantity: next };
        })
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce(
    (sum, i) => sum + (i.sale_price ?? i.price) * i.quantity,
    0
  );

  const value: CartContextValue = {
    items,
    isOpen,
    openCart,
    closeCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    subtotal,
    checkoutOpen,
    openCheckout,
    closeCheckout,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
