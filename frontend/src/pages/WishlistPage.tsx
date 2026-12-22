import { useEffect, useState } from 'react';
import { ArrowLeft, Heart } from 'lucide-react';
import { api } from '@/lib/api';
import { getWishlistIds, wishlistChangeEvent } from '@/lib/wishlist';
import type { Product } from '@/lib/models';
import { useCart } from '@/lib/cart-context';
import { ProductCard } from '@/components/ProductCard';
import { ProductDetailModal } from '@/components/ProductDetailModal';

type Props = { onBack: () => void };

export function WishlistPage({ onBack }: Props) {
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>(getWishlistIds);
  const [selected, setSelected] = useState<Product | null>(null);

  useEffect(() => {
    api<Product[]>('products')
      .then(setProducts)
      .catch((error: unknown) => console.error('Could not load wishlist products:', error));
    const update = () => setWishlistIds(getWishlistIds());
    window.addEventListener(wishlistChangeEvent(), update);
    return () => window.removeEventListener(wishlistChangeEvent(), update);
  }, []);

  const savedProducts = products.filter((product) => wishlistIds.includes(product.id));

  return (
    <main className="min-h-screen bg-leaf-50/30">
      <section className="bg-gradient-to-r from-leaf-700 to-leaf-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <button onClick={onBack} className="inline-flex items-center gap-2 text-sm mb-5 text-leaf-100 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Back to shop
          </button>
          <h1 className="font-display text-3xl sm:text-4xl font-700">Your Wishlist</h1>
          <p className="mt-2 text-leaf-100">Saved on this device. No account needed.</p>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-10">
        {savedProducts.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {savedProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} onAddToCart={addToCart} onViewDetails={setSelected} index={index} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <Heart className="w-10 h-10 mx-auto text-leaf-300 mb-3" />
            <p className="font-display text-xl text-leaf-900">No saved plants yet</p>
            <p className="text-sm text-leaf-500 mt-1">Tap the heart on a plant to save it here.</p>
          </div>
        )}
      </section>
      <ProductDetailModal product={selected} onClose={() => setSelected(null)} onAddToCart={addToCart} />
    </main>
  );
}
