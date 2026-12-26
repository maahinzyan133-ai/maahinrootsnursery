import { useEffect, useMemo, useState } from 'react';
import { X, ShoppingBag, Star, Truck, Sun, Droplets, ShieldCheck, Sun as SunIcon, Wind, Sprout, MessageSquare, Send, MessageCircle } from 'lucide-react';
import { api } from '@/lib/api';
import type { Product, Review } from '@/lib/models';
import { formatINR, discountPercent } from '@/lib/constants';
import { SEO } from '@/components/SEO';
import { useStoreSettings, whatsappHref } from '@/lib/useStoreSettings';
import { ProductImage } from '@/components/ProductImage';

type Props = {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (p: Product) => void;
};

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: 'bg-leaf-100 text-leaf-700',
  Medium: 'bg-sun-100 text-sun-700',
  Hard: 'bg-coral-100 text-coral-700',
};

export function ProductDetailModal({ product, onClose, onAddToCart }: Props) {
  const settings = useStoreSettings();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitNotice, setSubmitNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    setLoadingReviews(true);
    setShowReviewForm(false);
    setSubmitError(null);
    setSubmitNotice(null);
    api<Review[]>('reviews', { query: { product_id: product.id } })
      .then(setReviews)
      .catch((error: unknown) => setSubmitError(error instanceof Error ? error.message : 'Could not load reviews.'))
      .finally(() => setLoadingReviews(false));
  }, [product]);

  const salePrice = product?.sale_price ?? product?.price ?? 0;
  const hasDiscount = Boolean(product && product.sale_price !== null && product.sale_price < product.price);
  const outOfStock = product?.stock === 0;
  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const productUrl = product
    ? new URL(`/shop?product=${encodeURIComponent(product.id)}`, window.location.origin).toString()
    : undefined;
  const productDescription = product?.description ?? (product ? `Shop ${product.name} at Maahin Roots Nursery.` : undefined);
  const productKeywords = product
    ? [
        product.name,
        product.sku,
        product.category,
        product.subcategory,
        product.description,
        product.light_needs,
        product.water_frequency,
        product.care_tips,
      ].filter(Boolean).join(', ')
    : undefined;
  const productSchema = useMemo(() => product ? ({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description ?? `${product.name} from Maahin Roots Nursery`,
      image: product.image_url ? [product.image_url] : undefined,
      sku: product.sku,
      category: product.category,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: salePrice,
        availability: outOfStock ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
        url: productUrl,
      },
      aggregateRating: reviews.length ? { '@type': 'AggregateRating', ratingValue: avgRating, reviewCount: reviews.length } : undefined,
    }) : undefined, [product, productUrl, salePrice, outOfStock, reviews.length, avgRating]);

  if (!product) return null;

  const submitReview = async () => {
    if (!product) return;
    if (!reviewName.trim() || !reviewComment.trim()) {
      setSubmitError('Please fill in your name and review.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    setSubmitNotice(null);
    try {
      await api<Review>('reviews', {
        method: 'POST',
        body: {
        product_id: product.id,
        author_name: reviewName.trim(),
        rating: reviewRating,
        comment: reviewComment.trim(),
        },
      });
      setReviewName('');
      setReviewComment('');
      setReviewRating(5);
      setShowReviewForm(false);
      setSubmitNotice('Thank you. Your review will appear after admin approval.');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Could not submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <SEO
        title={`${product.name} | Maahin Roots Nursery`}
        description={productDescription}
        keywords={productKeywords}
        canonicalUrl={productUrl}
        image={product.image_url ?? new URL('/maahin-roots-nursery-badge.png', window.location.origin).toString()}
        type="product"
        structuredData={productSchema}
      />
      <div className="absolute inset-0 bg-leaf-950/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative bg-white rounded-t-3xl sm:rounded-3xl max-w-4xl w-full max-h-[92vh] sm:max-h-[88vh] overflow-y-auto scrollbar-hide animate-scale-in shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-leaf-700 hover:bg-leaf-50 shadow-md transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2">
          {/* Image */}
          <div className="relative aspect-square sm:aspect-auto bg-leaf-50 overflow-hidden">
            <ProductImage
              imageUrl={product.image_url}
              name={product.name}
              sku={product.sku}
              category={product.category}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {hasDiscount && (
                <span className="px-3 py-1.5 bg-gradient-to-r from-coral-500 to-coral-600 text-white text-xs font-700 rounded-full shadow-md">
                  {discountPercent(product.price, product.sale_price!)}% OFF
                </span>
              )}
              {product.is_bestseller && (
                <span className="px-3 py-1.5 bg-gradient-to-r from-sun-400 to-sun-500 text-leaf-950 text-xs font-700 rounded-full shadow-md flex items-center gap-1.5">
                  <Star className="w-3 h-3 fill-leaf-950" /> BESTSELLER
                </span>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="p-5 sm:p-8 flex flex-col">
            <p className="text-xs uppercase tracking-wider text-coral-500 font-600 mb-2">{product.category}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-700 text-leaf-900 leading-tight mb-3">{product.name}</h2>

            {/* Rating summary */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i <= Math.round(avgRating) ? 'fill-sun-400 text-sun-400' : 'text-leaf-200'}`}
                  />
                ))}
              </div>
              <span className="text-xs text-leaf-500">
                {reviews.length > 0 ? `${avgRating.toFixed(1)} (${reviews.length} review${reviews.length !== 1 ? 's' : ''})` : 'No reviews yet'}
              </span>
            </div>

            <p className="text-sm text-leaf-700 leading-relaxed mb-5">{product.description}</p>

            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-display text-3xl font-700 text-leaf-900">{formatINR(salePrice)}</span>
              {hasDiscount && <span className="text-base text-leaf-400 line-through">{formatINR(product.price)}</span>}
            </div>
            <p className="text-xs text-leaf-500 mb-4">Inclusive of all taxes</p>

            <div className="flex items-center gap-2 mb-5 text-sm">
              {outOfStock ? (
                <span className="text-coral-600 font-600">Currently out of stock</span>
              ) : product.stock <= 10 ? (
                <span className="text-sun-600 font-600">Only {product.stock} left in stock</span>
              ) : (
                <span className="text-leaf-600 font-600">In stock — ready to ship</span>
              )}
            </div>

            {/* Care guide */}
            <div className="rounded-2xl bg-gradient-to-br from-leaf-50 to-sky-50 p-4 mb-5 border border-leaf-100">
              <h3 className="flex items-center gap-2 text-sm font-700 text-leaf-800 mb-3">
                <Sprout className="w-4 h-4 text-leaf-600" />
                Plant Care Guide
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                <CareItem icon={SunIcon} label="Sunlight" value={product.light_needs ?? 'Not specified'} tint="text-sun-600 bg-sun-50" />
                <CareItem icon={Droplets} label="Watering" value={product.water_frequency ?? 'Not specified'} tint="text-sky-600 bg-sky-50" />
                <CareItem icon={Wind} label="Difficulty" value={product.difficulty ?? 'Easy'} tint={`${DIFFICULTY_COLORS[product.difficulty ?? 'Easy'] ?? 'bg-leaf-100 text-leaf-700'}`} />
              </div>
              {product.care_tips && (
                <p className="text-xs text-leaf-600 leading-relaxed bg-white/60 rounded-lg p-3">
                  <span className="font-600">Care tip: </span>{product.care_tips}
                </p>
              )}
            </div>

            <button
              onClick={() => { onAddToCart(product); onClose(); }}
              disabled={outOfStock}
              className="w-full py-3.5 bg-gradient-to-r from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 disabled:from-leaf-200 disabled:to-leaf-200 disabled:cursor-not-allowed text-white font-600 rounded-xl transition-colors flex items-center justify-center gap-2 active:scale-[0.98] shadow-md"
            >
              <ShoppingBag className="w-5 h-5" />
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <a
              href={whatsappHref(settings.whatsapp_number, `Hello Maahin Roots Nursery, I would like to order ${product.name}.`)}
              target="_blank"
              rel="noreferrer"
              className="mt-2 w-full py-3 rounded-xl border border-leaf-200 text-leaf-700 font-600 flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> Order on WhatsApp
            </a>

            <div className="flex items-center justify-center gap-4 mt-3 text-xs text-leaf-500">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-leaf-600" /> 7-day guarantee
              </span>
              <span className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-leaf-600" /> Free shipping ₹499+
              </span>
            </div>
          </div>
        </div>

        {/* Reviews section */}
        <div className="border-t border-leaf-100 p-5 sm:p-8">
          <div className="flex items-center justify-between mb-5">
            <h3 className="flex items-center gap-2 font-display text-xl font-700 text-leaf-900">
              <MessageSquare className="w-5 h-5 text-leaf-600" />
              Customer Reviews
              {reviews.length > 0 && <span className="text-sm text-leaf-500 font-400">({reviews.length})</span>}
            </h3>
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="px-4 py-2 text-sm font-600 text-white bg-gradient-to-r from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 rounded-xl transition-colors shadow-sm"
            >
              {showReviewForm ? 'Cancel' : 'Write a Review'}
            </button>
          </div>

          {/* Review form */}
          {showReviewForm && (
            <div className="mb-6 p-5 bg-leaf-50/70 rounded-2xl border border-leaf-100 animate-slide-up">
              {submitError && (
                <p className="text-sm text-coral-600 bg-coral-50 rounded-lg p-3 mb-3">{submitError}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-600 text-leaf-700 mb-1.5">Your Name</label>
                  <input
                    type="text"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    placeholder="e.g. Rahul K."
                    className="w-full px-3.5 py-2.5 bg-white border border-leaf-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-600 text-leaf-700 mb-1.5">Rating</label>
                  <div className="flex items-center gap-1 h-[46px]">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button
                        key={i}
                        onClick={() => setReviewRating(i)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-leaf-100 transition-colors"
                      >
                        <Star className={`w-6 h-6 transition-colors ${i <= reviewRating ? 'fill-sun-400 text-sun-400' : 'text-leaf-200'}`} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-xs font-600 text-leaf-700 mb-1.5">Your Review</label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience with this plant..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 bg-white border border-leaf-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400 resize-none"
                />
              </div>
              <button
                onClick={submitReview}
                disabled={submitting}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 disabled:opacity-50 text-white text-sm font-600 rounded-xl transition-colors shadow-sm"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting…' : 'Submit Review'}
              </button>
            </div>
          )}
          {submitNotice && <p className="mb-5 rounded-xl bg-leaf-50 p-3 text-sm text-leaf-700">{submitNotice}</p>}

          {/* Reviews list */}
          {loadingReviews ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="p-4 bg-leaf-50/50 rounded-xl animate-pulse">
                  <div className="h-4 w-1/4 bg-leaf-100 rounded mb-2" />
                  <div className="h-3 w-full bg-leaf-100 rounded" />
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-full bg-leaf-50 flex items-center justify-center mx-auto mb-3">
                <MessageSquare className="w-6 h-6 text-leaf-300" />
              </div>
              <p className="text-sm text-leaf-500 mb-1">No reviews yet</p>
              <p className="text-xs text-leaf-400">Be the first to share your experience!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => (
                <div key={review.id} className="p-4 bg-leaf-50/60 rounded-xl border border-leaf-100 animate-fade-in">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-leaf-400 to-leaf-600 flex items-center justify-center text-white text-xs font-700">
                        {review.author_name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-600 text-leaf-900">{review.author_name}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i <= review.rating ? 'fill-sun-400 text-sun-400' : 'text-leaf-200'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-leaf-700 leading-relaxed">{review.comment}</p>
                  <p className="text-xs text-leaf-400 mt-2">
                    {new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CareItem({ icon: Icon, label, value, tint }: { icon: typeof Sun; label: string; value: string; tint: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${tint}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wide text-leaf-500 font-600">{label}</p>
        <p className="text-xs font-600 text-leaf-800 leading-snug">{value}</p>
      </div>
    </div>
  );
}
