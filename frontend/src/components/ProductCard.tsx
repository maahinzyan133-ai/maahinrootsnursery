import { ShoppingBag, Star, Eye, Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product } from '@/lib/models';
import { formatINR, discountPercent } from '@/lib/constants';
import { getWishlistIds, toggleWishlist, wishlistChangeEvent } from '@/lib/wishlist';
import { ProductImage } from '@/components/ProductImage';

type Props = {
  product: Product;
  onAddToCart: (p: Product) => void;
  onViewDetails: (p: Product) => void;
  index?: number;
};

const CATEGORY_GRADIENTS: Record<string, string> = {
  'Indoor Plants': 'from-leaf-400 to-leaf-600',
  'Flowering Plants': 'from-coral-400 to-coral-600',
  'Fruit Plants': 'from-sun-400 to-sun-600',
  'Outdoor Plants': 'from-leaf-500 to-sky-500',
  'Medicinal Plants': 'from-sky-400 to-sky-600',
  'Air Purifying Plants': 'from-leaf-300 to-sky-400',
  'Succulents & Cactus': 'from-sun-300 to-coral-400',
  'Hanging Plants': 'from-leaf-400 to-leaf-500',
  'Vegetable Plants': 'from-leaf-400 to-sun-400',
  'Gardening Accessories': 'from-bark-400 to-bark-600',
  'Soil, Fertilizer & Pots': 'from-bark-400 to-bark-600',
};

export function ProductCard({ product, onAddToCart, onViewDetails, index = 0 }: Props) {
  const [isSaved, setIsSaved] = useState(() => getWishlistIds().includes(product.id));
  useEffect(() => {
    const update = () => setIsSaved(getWishlistIds().includes(product.id));
    window.addEventListener(wishlistChangeEvent(), update);
    return () => window.removeEventListener(wishlistChangeEvent(), update);
  }, [product.id]);
  const salePrice = product.sale_price ?? product.price;
  const hasDiscount = product.sale_price !== null && product.sale_price < product.price;
  const outOfStock = product.stock === 0;
  const gradient = CATEGORY_GRADIENTS[product.category] ?? 'from-leaf-500 to-leaf-600';

  return (
    <div
      className="group bg-white rounded-[1.35rem] border border-leaf-100/90 overflow-hidden hover:shadow-xl hover:shadow-leaf-900/10 hover:border-leaf-300 hover:-translate-y-1 transition-all duration-300 animate-slide-up flex flex-col"
      style={{ animationDelay: `${(index % 10) * 40}ms` }}
    >
      <div
        className="relative aspect-[4/4.5] overflow-hidden bg-gradient-to-br from-leaf-100 via-sun-50 to-coral-50 cursor-pointer"
        onClick={() => onViewDetails(product)}
      >
        <ProductImage
          imageUrl={product.image_url}
          name={product.name}
          sku={product.sku}
          category={product.category}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-leaf-950/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Left badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="px-2.5 py-1 bg-gradient-to-r from-coral-500 to-coral-600 text-white text-[10px] font-700 rounded-full shadow-md">
              {discountPercent(product.price, product.sale_price!)}% OFF
            </span>
          )}
          {product.is_bestseller && (
            <span className="px-2.5 py-1 bg-gradient-to-r from-sun-400 to-sun-500 text-leaf-950 text-[10px] font-700 rounded-full shadow-md flex items-center gap-1">
              <Star className="w-2.5 h-2.5 fill-leaf-950" />
              BESTSELLER
            </span>
          )}
        </div>

        {/* Category chip */}
        <div className="absolute top-2.5 right-2.5">
          <span className={`px-2.5 py-1 bg-gradient-to-r ${gradient} text-white text-[9px] font-600 rounded-full shadow-md`}>
            {product.category.replace(' Plants', '')}
          </span>
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            toggleWishlist(product.id);
            setIsSaved((saved) => !saved);
          }}
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute bottom-2.5 left-2.5 w-10 h-10 rounded-full bg-white/95 text-leaf-700 flex items-center justify-center shadow-md"
        >
          <Heart className={`w-5 h-5 ${isSaved ? 'fill-coral-500 text-coral-500' : ''}`} />
        </button>

        {/* View details button */}
        <button
          onClick={(e) => { e.stopPropagation(); onViewDetails(product); }}
          className="absolute bottom-2.5 right-2.5 w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-leaf-700 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 shadow-lg hover:bg-white"
          aria-label="View details"
        >
          <Eye className="w-4 h-4" />
        </button>

        {outOfStock && (
          <div className="absolute inset-0 bg-leaf-950/55 flex items-center justify-center">
            <span className="px-4 py-2 bg-white text-coral-600 text-sm font-700 rounded-xl shadow-lg">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-3.5 flex flex-col flex-grow">
        <h3 className="font-display text-sm sm:text-base font-600 text-leaf-900 leading-snug mb-1 line-clamp-2 min-h-10">
          {product.name}
        </h3>
        <p className="text-xs text-leaf-600 leading-relaxed line-clamp-2 mb-3 flex-grow">
          {product.description}
        </p>

        <div className="flex items-end justify-between gap-1.5 mt-auto">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
            <span className="font-display text-base sm:text-lg font-700 text-leaf-900">
              {formatINR(salePrice)}
            </span>
            <span className="text-[10px] text-leaf-400">/unit</span>
            {hasDiscount && (
              <span className="text-xs text-leaf-400 line-through">
                {formatINR(product.price)}
              </span>
            )}
          </div>
          <button
            onClick={() => onAddToCart(product)}
            disabled={outOfStock}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 disabled:from-leaf-200 disabled:to-leaf-200 disabled:cursor-not-allowed text-white flex items-center justify-center transition-all shadow-sm hover:shadow-md active:scale-90"
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
