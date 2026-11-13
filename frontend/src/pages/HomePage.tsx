import { useEffect, useState } from 'react';
import {
  Sprout, ArrowRight, Truck, ShieldCheck, Leaf, Sun, Droplets, Wind,
  Star, Heart, ShoppingBag, Quote, TreePine, Flower2, Apple, Pill,
  Building2, PackageCheck, MapPin, TrendingUp, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { Product } from '@/lib/models';
import { useCart } from '@/lib/cart';
import { formatINR } from '@/lib/constants';
import { ProductDetailModal } from '@/components/ProductDetailModal';
import { SEO } from '@/components/SEO';

type Props = {
  onShopNow: () => void;
  onViewAll: () => void;
  onOrderHistory: () => void;
};

const CATEGORIES = [
  { name: 'Indoor Plants', icon: Leaf, gradient: 'from-leaf-400 to-leaf-600', desc: 'Buy by the unit' },
  { name: 'Flowering Plants', icon: Flower2, gradient: 'from-coral-400 to-coral-600', desc: 'Blooms in bulk' },
  { name: 'Fruit Plants', icon: Apple, gradient: 'from-sun-400 to-sun-600', desc: 'Healthy saplings' },
  { name: 'Outdoor Plants', icon: TreePine, gradient: 'from-leaf-500 to-sky-500', desc: 'Landscape supply' },
  { name: 'Medicinal Plants', icon: Pill, gradient: 'from-sky-400 to-sky-600', desc: 'Wellness plants' },
];

const TESTIMONIALS = [
  { name: 'Sourav Dutta', city: 'Kolkata', text: 'We run a garden center in Salt Lake and PlantsHaven delivers healthy plants and helpful care guidance. Ordering by the unit is simple, and delivery is reliable across West Bengal.', rating: 5 },
  { name: 'Ritika Banerjee', city: 'Howrah', text: 'PlantsHaven helped us refresh our garden with lawn care and landscape guidance. The team is responsive, professional and easy to contact on WhatsApp.', rating: 5 },
  { name: 'Anirban Ghosh', city: 'Bengaluru', text: 'The fruit saplings arrived healthy and well-packed. PlantsHaven is a dependable local nursery for plants and garden maintenance in West Bengal.', rating: 5 },
];

export function HomePage({ onShopNow, onViewAll, onOrderHistory }: Props) {
  const { addToCart } = useCart();
  const [bestsellers, setBestsellers] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    api<Product[]>('products')
      .then((products) => setBestsellers(products.slice(0, 8)))
      .catch((error: unknown) => console.error('Could not load featured plants:', error));
  }, []);

  useEffect(() => {
    if (bestsellers.length < 2) return;
    const interval = window.setInterval(() => {
      setCarouselIndex((current) => (current + 1) % bestsellers.length);
    }, 3600);
    return () => window.clearInterval(interval);
  }, [bestsellers.length]);

  const carouselProducts = bestsellers.length > 0
    ? Array.from({ length: Math.min(4, bestsellers.length) }, (_, offset) => bestsellers[(carouselIndex + offset) % bestsellers.length])
    : [];

  return (
    <div className="min-h-screen">
      <SEO
        title="PlantsHaven India | Plants, Lawn Care & Landscape Services in Hudarait, West Bengal"
        description="PlantsHaven India sells indoor, flowering, fruit, outdoor and medicinal plants by the unit in Hudarait, West Bengal, and provides grass maintenance, lawn care and landscape services."
        keywords="plant nursery Hudarait, buy plants online West Bengal, grass maintenance Hudarait, lawn care West Bengal, landscape service Hudarait, garden maintenance West Bengal, PlantsHaven India"
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-bark-900 via-bark-800 to-sky-950 text-white">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-sun-400/15 rounded-full blur-3xl -translate-y-1/4 translate-x-1/4 animate-float" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-coral-400/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
        <div className="absolute top-1/3 left-1/2 w-72 h-72 bg-sky-300/10 rounded-full blur-3xl" />

        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 5C20 15 15 25 15 35c0 10 7 20 15 20s15-10 15-20c0-10-5-20-15-30z' fill='white'/%3E%3C/svg%3E")`,
        }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 backdrop-blur text-white rounded-full text-xs font-600 mb-6 border border-white/20">
                <MapPin className="w-4 h-4" />
                Plants, Lawn Care & Landscape Services — Hudarait, West Bengal
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-700 leading-[1.05] mb-5">
                Plants for Every Space
                <span className="block bg-gradient-to-r from-sun-300 to-sun-400 bg-clip-text text-transparent">
                  for Your Business
                </span>
              </h1>
              <p className="text-base lg:text-lg text-bark-50/90 leading-relaxed max-w-lg mx-auto lg:mx-0 mb-8">
                Shop healthy indoor, flowering, fruit, outdoor and medicinal plants by the unit. We also help homes and businesses with grass maintenance, lawn care and complete landscape services across West Bengal.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <button
                  onClick={onShopNow}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white text-leaf-700 font-600 rounded-xl hover:bg-leaf-50 transition-colors shadow-xl active:scale-[0.98]"
                >
                  Shop Plants
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  onClick={onOrderHistory}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white/10 backdrop-blur border border-white/20 text-white font-600 rounded-xl hover:bg-white/20 transition-colors"
                >
                  Track My Orders
                </button>
              </div>

              <div className="flex items-center gap-6 sm:gap-8 mt-10 justify-center lg:justify-start">
                <Stat value="24+" label="Plant Varieties" />
                <div className="w-px h-10 bg-white/20" />
                <Stat value="500+" label="Happy Customers" />
                <div className="w-px h-10 bg-white/20" />
                <Stat value="Pan-India" label="Delivery" />
              </div>
            </div>

            <div className="relative block w-full max-w-2xl mx-auto lg:max-w-none">
              <div className="relative">
                <img
                  src="https://images.pexels.com/photos/32557128/pexels-photo-32557128.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
                  alt="PlantsHaven India nursery greenhouse in Hudarait West Bengal"
                  className="rounded-3xl shadow-2xl shadow-black/25 object-cover w-full h-[250px] sm:h-[360px] lg:h-[480px]"
                />
                <div className="absolute -bottom-3 left-2 sm:-bottom-5 sm:-left-5 bg-white rounded-2xl shadow-xl p-3 sm:p-4 flex items-center gap-3 animate-float" style={{ animationDelay: '0.5s' }}>
                  <div className="w-11 h-11 rounded-xl bg-leaf-100 flex items-center justify-center flex-shrink-0">
                    <PackageCheck className="w-5 h-5 text-leaf-600" />
                  </div>
                  <div>
                    <p className="text-xs font-700 text-leaf-900">Plant Services</p>
                    <p className="text-[10px] text-leaf-500">Buy by the unit</p>
                  </div>
                </div>
                <div className="absolute -top-3 right-2 sm:-top-5 sm:-right-5 bg-white rounded-2xl shadow-xl p-3 sm:p-4 flex items-center gap-3 animate-float" style={{ animationDelay: '1s' }}>
                  <div className="w-11 h-11 rounded-xl bg-sun-100 flex items-center justify-center flex-shrink-0">
                    <Star className="w-5 h-5 text-sun-500 fill-sun-400" />
                  </div>
                  <div>
                    <p className="text-xs font-700 text-leaf-900">4.8/5 Rating</p>
                    <p className="text-[10px] text-leaf-500">From happy customers</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 1440 80" fill="none" preserveAspectRatio="none">
          <path d="M0 80L60 72C120 64 240 48 360 44C480 40 600 48 720 52C840 56 960 56 1080 54C1200 52 1320 48 1380 46L1440 44V80H0Z" fill="#f8faf5" />
        </svg>
      </section>

      {/* Trust badges bar */}
      <section className="bg-bark-50/70 border-b border-bark-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Truck, title: 'Pan-India Delivery', desc: 'Kolkata & all states' },
              { icon: ShieldCheck, title: 'Quality Guaranteed', desc: 'Healthy or replaced' },
              { icon: TrendingUp, title: 'Fair Unit Pricing', desc: 'Clear prices per unit' },
              { icon: Heart, title: 'Expert Support', desc: 'Plant care guidance' },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-700 text-leaf-900">{item.title}</p>
                  <p className="text-xs text-leaf-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="text-center mb-10">
          <span className="text-xs font-600 uppercase tracking-wider text-coral-500">Plant Categories</span>
          <h2 className="font-display text-3xl sm:text-4xl font-700 text-leaf-900 mt-2 mb-3">
            Find the Right Plant for Your Space
          </h2>
          <p className="text-sm text-leaf-600 max-w-lg mx-auto">
            Choose from indoor greens, flowering plants, fruit saplings, outdoor plants and medicinal varieties. Every product is clearly priced per unit for easy online ordering.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={onShopNow}
              className={`group rounded-2xl border border-white/80 bg-gradient-to-br ${cat.gradient} p-px text-center shadow-md shadow-leaf-900/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
            >
              <div className="h-full rounded-[15px] bg-white/95 p-3 sm:p-5">
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${cat.gradient} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform shadow-md`}>
                  <cat.icon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                </div>
                <h3 className="font-display text-xs sm:text-sm font-700 text-leaf-900 mb-1 leading-snug">{cat.name}</h3>
                <p className="text-[11px] sm:text-xs text-leaf-500">{cat.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Bestsellers Section */}
      <section className="bg-gradient-to-b from-sky-50/60 to-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-600 uppercase tracking-wider text-sun-500">Popular Plants</span>
              <h2 className="font-display text-3xl sm:text-4xl font-700 text-leaf-900 mt-2">
                Popular Plants to Order
              </h2>
            </div>
            <button
              onClick={onViewAll}
              className="flex items-center gap-1.5 text-sm font-600 text-leaf-600 hover:text-leaf-700 transition-colors flex-shrink-0"
            >
              View Full Catalog
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="relative">
            {carouselProducts.length > 0 ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 animate-fade-in" key={carouselIndex}>
                  {carouselProducts.map((product, index) => (
                    <BestsellerCard key={`${product.id}-${carouselIndex}`} product={product} onAddToCart={addToCart} onView={setSelectedProduct} index={index} />
                  ))}
                </div>
                <div className="flex items-center justify-center gap-3 mt-7">
                  <button aria-label="Previous plants" onClick={() => setCarouselIndex((current) => (current - 1 + bestsellers.length) % bestsellers.length)} className="w-10 h-10 rounded-full border border-bark-200 bg-white text-bark-700 hover:bg-bark-50 transition-colors shadow-sm"><ChevronLeft className="w-5 h-5 mx-auto" /></button>
                  <div className="flex gap-1.5" aria-label="Plant carousel position">
                    {bestsellers.slice(0, Math.min(bestsellers.length, 8)).map((product, index) => <span key={product.id} className={`w-2 h-2 rounded-full transition-colors ${index === carouselIndex % Math.min(bestsellers.length, 8) ? 'bg-coral-500' : 'bg-bark-200'}`} />)}
                  </div>
                  <button aria-label="Next plants" onClick={() => setCarouselIndex((current) => (current + 1) % bestsellers.length)} className="w-10 h-10 rounded-full border border-bark-200 bg-white text-bark-700 hover:bg-bark-50 transition-colors shadow-sm"><ChevronRight className="w-5 h-5 mx-auto" /></button>
                </div>
              </>
            ) : (
              <p className="py-12 text-center text-bark-500">Plants are being loaded…</p>
            )}
          </div>
        </div>
      </section>

      {/* Care Guide Highlight Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="relative order-2 lg:order-1">
            <img
              src="https://images.pexels.com/photos/7616951/pexels-photo-7616951.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
              alt="Plant care and landscape support in Hudarait West Bengal"
              className="rounded-3xl shadow-xl object-cover w-full h-[260px] sm:h-[360px] lg:h-[440px]"
            />
            <div className="absolute -bottom-4 -right-4 bg-gradient-to-br from-sky-600 to-sky-800 text-white rounded-2xl shadow-xl p-5 max-w-[200px]">
              <p className="font-display text-2xl font-700">Free</p>
              <p className="text-sm text-leaf-50/90">Care guide with every order</p>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <span className="text-xs font-600 uppercase tracking-wider text-sky-500">Plant Care Made Simple</span>
            <h2 className="font-display text-3xl sm:text-4xl font-700 text-leaf-900 mt-2 mb-4">
              Plant Care, Lawn and Landscape Support
            </h2>
            <p className="text-sm text-leaf-600 leading-relaxed mb-6">
              Every plant includes care guidance, and our team is available for grass maintenance, lawn care, garden maintenance and landscape work for homes and businesses.
            </p>

            <div className="space-y-4">
              {[
                { icon: Sun, title: 'Sunlight Requirements', desc: 'Know exactly how much light each plant needs — from low shade to full sun.', tint: 'bg-sun-100 text-sun-600' },
                { icon: Droplets, title: 'Watering Schedule', desc: 'Clear guidance on when and how much to water for every plant variety.', tint: 'bg-sky-100 text-sky-600' },
                { icon: Wind, title: 'Difficulty Level', desc: 'Easy, medium, or hard — help your customers pick the right plants.', tint: 'bg-leaf-100 text-leaf-600' },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${item.tint}`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-600 text-leaf-900 text-sm mb-0.5">{item.title}</h3>
                    <p className="text-xs text-leaf-500 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={onShopNow}
              className="mt-7 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-coral-500 to-coral-600 hover:from-coral-600 hover:to-coral-700 text-white font-600 rounded-xl transition-colors shadow-md"
            >
              Shop Plants
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Plant and Landscape Services Section */}
      <section className="bg-gradient-to-br from-bark-900 to-sky-950 text-white py-14 lg:py-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sun-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-coral-400/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-600 uppercase tracking-wider text-sun-300">Plants, Grass and Landscape Services</span>
            <h2 className="font-display text-3xl sm:text-4xl font-700 text-white mt-2 mb-3">
              A Local Team for Greener Spaces
            </h2>
            <p className="text-sm text-leaf-200/80 max-w-2xl mx-auto">
              From a single plant order to complete lawn and landscape maintenance, PlantsHaven India helps homes, offices, gardens and businesses across West Bengal.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
            {[
              { icon: Building2, title: 'Grass & Lawn Maintenance', desc: 'Keep lawns healthy and attractive with regular grass cutting, trimming, cleaning and maintenance support.', points: ['Residential and commercial lawns', 'Scheduled maintenance visits', 'Contact us for a service quote'] },
              { icon: TreePine, title: 'Landscape Design & Maintenance', desc: 'Plan, refresh and maintain gardens, borders and outdoor spaces with practical landscape support.', points: ['Garden planning support', 'Plant selection guidance', 'WhatsApp consultations'] },
              { icon: Sprout, title: 'Plants by the Unit', desc: 'Order indoor, flowering, fruit, outdoor and medicinal plants online in the quantity you need.', points: ['Clear per-unit pricing', 'Healthy plant selection', 'Local delivery options'] },
            ].map((item) => (
              <div key={item.title} className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-leaf-400 to-leaf-600 flex items-center justify-center mb-4 shadow-md">
                  <item.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-display text-lg font-700 text-white mb-2">{item.title}</h3>
                <p className="text-sm text-leaf-200/80 mb-4">{item.desc}</p>
                <ul className="space-y-2">
                  {item.points.map((point) => (
                    <li key={point} className="flex items-center gap-2 text-sm text-leaf-100/90">
                      <PackageCheck className="w-4 h-4 text-sun-300 flex-shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="text-center mb-10">
          <span className="text-xs font-600 uppercase tracking-wider text-coral-500">Customer Reviews</span>
          <h2 className="font-display text-3xl sm:text-4xl font-700 text-leaf-900 mt-2">
            What Our Customers Say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="bg-white border border-leaf-100 rounded-2xl p-6 hover:shadow-lg transition-shadow">
              <Quote className="w-8 h-8 text-leaf-200 mb-3" />
              <div className="flex items-center gap-0.5 mb-3">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-sun-400 text-sun-400" />
                ))}
              </div>
              <p className="text-sm text-leaf-700 leading-relaxed mb-5">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-leaf-400 to-leaf-600 flex items-center justify-center text-white text-sm font-700">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-600 text-leaf-900">{t.name}</p>
                  <p className="text-xs text-leaf-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {t.city}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="relative overflow-hidden bg-gradient-to-r from-coral-600 via-coral-500 to-bark-700 rounded-3xl p-8 lg:p-14 text-center text-white shadow-xl">
          <div className="absolute top-0 right-0 w-72 h-72 bg-sun-400/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-coral-400/15 rounded-full blur-3xl" />

          <div className="relative">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-700 mb-4">
              Make Your Space Greener Today
            </h2>
            <p className="text-leaf-50/90 text-base max-w-xl mx-auto mb-7">
              Order plants by the unit or contact PlantsHaven India for grass maintenance, lawn care and landscape services in Hudarait, West Bengal.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={onShopNow}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white text-leaf-700 font-600 rounded-xl hover:bg-leaf-50 transition-colors shadow-lg active:scale-[0.98]"
              >
                <ShoppingBag className="w-5 h-5" />
                Shop Plants
              </button>
              <button
                onClick={onOrderHistory}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white/10 backdrop-blur border border-white/20 text-white font-600 rounded-xl hover:bg-white/20 transition-colors"
              >
                View Order History
              </button>
            </div>
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
      />
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-2xl lg:text-3xl font-700 text-white">{value}</p>
      <p className="text-xs text-leaf-200/80 mt-0.5">{label}</p>
    </div>
  );
}

function BestsellerCard({ product, onAddToCart, onView, index }: {
  product: Product;
  onAddToCart: (p: Product) => void;
  onView: (p: Product) => void;
  index: number;
}) {
  const salePrice = product.sale_price ?? product.price;
  const hasDiscount = product.sale_price !== null && product.sale_price < product.price;
  const outOfStock = product.stock === 0;

  return (
    <div
      className="group bg-white rounded-2xl border border-leaf-100 overflow-hidden hover:shadow-xl hover:shadow-leaf-900/8 hover:border-leaf-300 hover:-translate-y-1 transition-all duration-300 animate-slide-up flex flex-col"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="relative aspect-square overflow-hidden bg-leaf-50 cursor-pointer" onClick={() => onView(product)}>
        <img
          src={product.image_url ?? ''}
          alt={`${product.name} from PlantsHaven India plant nursery West Bengal`}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
        />
        {product.is_bestseller && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-gradient-to-r from-sun-400 to-sun-500 text-leaf-950 text-[10px] font-700 rounded-full shadow-md flex items-center gap-1">
            <Star className="w-2.5 h-2.5 fill-leaf-950" /> TOP SELLER
          </span>
        )}
        {hasDiscount && (
          <span className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-gradient-to-r from-coral-500 to-coral-600 text-white text-[10px] font-700 rounded-full shadow-md">
            BULK OFF
          </span>
        )}
        {outOfStock && (
          <div className="absolute inset-0 bg-leaf-950/55 flex items-center justify-center">
            <span className="px-4 py-2 bg-white text-coral-600 text-sm font-700 rounded-xl">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="p-3.5 flex flex-col flex-grow">
        <h3 className="font-display text-sm font-600 text-leaf-900 leading-snug mb-1 line-clamp-1">{product.name}</h3>
        <p className="text-xs text-leaf-600 line-clamp-2 mb-2 flex-grow">{product.description}</p>
        <p className="text-[10px] font-600 text-leaf-500 mb-2">Sold by the unit · Delivery available</p>
        <div className="flex items-center justify-between gap-2 mt-auto">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-base font-700 text-leaf-900">{formatINR(salePrice)}</span>
            <span className="text-[10px] text-leaf-400">/unit</span>
          </div>
          <button
            onClick={() => onAddToCart(product)}
            disabled={outOfStock}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-leaf-500 to-leaf-600 hover:from-leaf-600 hover:to-leaf-700 disabled:from-leaf-200 disabled:to-leaf-200 disabled:cursor-not-allowed text-white flex items-center justify-center transition-all shadow-sm active:scale-90"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
