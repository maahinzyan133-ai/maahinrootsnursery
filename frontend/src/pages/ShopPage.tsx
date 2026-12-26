import { useEffect, useMemo, useState } from 'react';
import { Search, ChevronLeft, ChevronRight, Sprout, Truck, ShieldCheck, Leaf, SlidersHorizontal } from 'lucide-react';
import { api } from '@/lib/api';
import type { Product } from '@/lib/models';
import { CATEGORIES } from '@/lib/constants';
import { useCart } from '@/lib/cart-context';
import { ProductCard } from '@/components/ProductCard';
import { ProductDetailModal } from '@/components/ProductDetailModal';
import { getUniquePlantImages } from '@/lib/plant-photos';
import { matchesProductSearch } from '@/lib/product-search';
import { SEO } from '@/components/SEO';
import { useStoreSettings } from '@/lib/useStoreSettings';

const PER_PAGE = 12;
const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest First' },
  { id: 'price-low', label: 'Price: Low to High' },
  { id: 'price-high', label: 'Price: High to Low' },
  { id: 'discount', label: 'Biggest Discount' },
] as const;

type SortId = (typeof SORT_OPTIONS)[number]['id'];

const FILTER_COLORS: Record<string, string> = {
  'All Plants': 'from-leaf-500 to-leaf-600',
  'Indoor Plants': 'from-leaf-400 to-leaf-600',
  'Flowering Plants': 'from-coral-400 to-coral-600',
  'Fruit Plants': 'from-sun-400 to-sun-600',
  'Outdoor Plants': 'from-leaf-500 to-sky-500',
  'Medicinal Plants': 'from-sky-400 to-sky-600',
  'Air-Purifying Plants': 'from-leaf-300 to-sky-400',
  'Succulents & Cactus': 'from-sun-300 to-coral-400',
  'Vegetable Plants': 'from-leaf-400 to-sun-400',
  'Herb Plants': 'from-leaf-400 to-leaf-500',
  'Ornamental Plants': 'from-coral-300 to-coral-500',
  'Climbing Plants': 'from-leaf-400 to-leaf-600',
  'Bonsai Plants': 'from-bark-400 to-bark-600',
  'Seeds & Bulbs': 'from-sun-400 to-sun-500',
  'Plant Pots & Planters': 'from-bark-400 to-bark-500',
  'Gardening Tools': 'from-bark-400 to-leaf-500',
  'Soil & Fertilizers': 'from-bark-400 to-bark-600',
  'Plant Care Accessories': 'from-sky-400 to-leaf-400',
};

export function ShopPage() {
  const { addToCart } = useCart();
  const settings = useStoreSettings();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(['All Plants', ...CATEGORIES]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>(() => {
    const requested = new URLSearchParams(window.location.search).get('category');
    return requested || 'All Plants';
  });
  const [sort, setSort] = useState<SortId>('newest');
  const [page, setPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showAllFilters, setShowAllFilters] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    const syncCategoryFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setActiveFilter(params.get('category') || 'All Plants');
      const requestedProduct = params.get('product');
      setSelectedProduct(products.find((product) => product.id === requestedProduct) ?? null);
      setPage(1);
    };

    window.addEventListener('popstate', syncCategoryFromUrl);
    window.addEventListener('shop-category-change', syncCategoryFromUrl);
    return () => {
      window.removeEventListener('popstate', syncCategoryFromUrl);
      window.removeEventListener('shop-category-change', syncCategoryFromUrl);
    };
  }, [products]);

  useEffect(() => {
    const requestedProduct = new URLSearchParams(window.location.search).get('product');
    if (requestedProduct) {
      setSelectedProduct(products.find((product) => product.id === requestedProduct) ?? null);
    }
  }, [products]);

  useEffect(() => {
    api<{ name: string; parent_id: number | null }[]>('categories')
      .then((rows) => setCategories((current) => [
        'All Plants',
        ...new Set([...CATEGORIES, ...rows.map((row) => row.name), ...current.slice(1)]),
      ]))
      .catch((loadError: unknown) => console.error('Could not load plant categories:', loadError));
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      let data: Product[];
      try {
        data = await api<Product[]>('products');
      } catch {
        data = [];
        if (!cancelled) setError('Could not load plants. Please try again.');
      }
      if (cancelled) return;
      setProducts(getUniquePlantImages(data));
      setCategories((current) => [
        ...new Set(['All Plants', ...current.slice(1), ...data.map((product) => product.subcategory).filter((value): value is string => Boolean(value))]),
      ]);
      setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];
    if (activeFilter !== 'All Plants') {
      list = list.filter((product) => product.category === activeFilter || product.subcategory === activeFilter);
    }
    if (minPrice) list = list.filter((p) => (p.sale_price ?? p.price) >= Number(minPrice));
    if (maxPrice) list = list.filter((p) => (p.sale_price ?? p.price) <= Number(maxPrice));
    if (search.trim()) {
      list = list.filter((product) => matchesProductSearch(product, search));
    }
    const eff = (p: Product) => p.sale_price ?? p.price;
    switch (sort) {
      case 'price-low': list.sort((a, b) => eff(a) - eff(b)); break;
      case 'price-high': list.sort((a, b) => eff(b) - eff(a)); break;
      case 'discount':
        list.sort((a, b) => {
          const da = a.sale_price ? (a.price - a.sale_price) / a.price : 0;
          const db = b.sale_price ? (b.price - b.sale_price) / b.price : 0;
          return db - da;
        });
        break;
      default:
        list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return list;
  }, [products, activeFilter, search, sort, minPrice, maxPrice]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const filterCounts = useMemo(() => Object.fromEntries(
    categories.map((category) => [
      category,
      category === 'All Plants'
        ? products.length
        : products.filter((product) => product.category === category || product.subcategory === category).length,
    ]),
  ), [categories, products]);

  const handleFilterChange = (f: string) => { setActiveFilter(f); setPage(1); };
  const openProduct = (product: Product) => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('product') !== product.id) {
      url.pathname = '/shop';
      url.searchParams.set('product', product.id);
      window.history.pushState({}, '', url);
    }
    setSelectedProduct(product);
  };
  const closeProduct = () => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('product')) {
      url.searchParams.delete('product');
      window.history.replaceState({}, '', url);
    }
    setSelectedProduct(null);
  };
  const visibleFilters = showAllFilters ? categories : categories.slice(0, 8);

  return (
    <div className="min-h-screen">
      <SEO
        title="Shop Plants | Maahin Roots Nursery"
        description="Shop indoor, flowering, fruit, outdoor and medicinal plants from Maahin Roots Nursery."
        keywords="buy plants online, plant nursery, indoor plants, flowering plants, fruit plants, Maahin Roots Nursery"
      />
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-leaf-500 via-leaf-600 to-leaf-700 text-white">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-sun-400/20 rounded-full blur-3xl -translate-y-1/3 translate-x-1/4 animate-float" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-coral-400/15 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-sky-300/15 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-24">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 backdrop-blur text-white rounded-full text-xs font-600 mb-5 border border-white/20">
              <Leaf className="w-4 h-4" />
              Plants for Homes, Gardens & Businesses
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl font-700 text-white leading-[1.05] mb-4 drop-shadow-sm">
              All Plants
            </h1>
            <p className="text-base lg:text-lg text-leaf-50/90 leading-relaxed max-w-xl mx-auto">
              Choose healthy plants and gardening essentials from Maahin Roots Nursery.
            </p>
          </div>

          {/* Search bar */}
          <div className="max-w-xl mx-auto mt-8 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-leaf-600" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search plants by name, category, care, or SKU..."
              className="w-full pl-12 pr-4 py-3.5 bg-white rounded-2xl text-sm text-leaf-900 placeholder:text-leaf-400 shadow-lg focus:outline-none focus:ring-4 focus:ring-sun-400/50 transition-all"
            />
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-6 text-sm text-leaf-50/90">
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4" /> Free delivery over ₹{settings.free_shipping_threshold}
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> 7-day plant guarantee
            </span>
            <span className="flex items-center gap-1.5">
              <Sprout className="w-4 h-4" /> Care guidance included
            </span>
          </div>
        </div>

        {/* Wave divider */}
        <svg className="absolute bottom-0 left-0 w-full" viewBox="0 0 1440 60" fill="none" preserveAspectRatio="none">
          <path d="M0 60L60 55C120 50 240 40 360 35C480 30 600 30 720 33C840 36 960 42 1080 44C1200 46 1320 44 1380 43L1440 42V60H0Z" fill="#f8faf5" />
        </svg>
      </section>

      {/* Filter chips — horizontal at top */}
      <div className="sticky top-16 lg:top-[4.5rem] z-30 bg-white/95 backdrop-blur-xl border-b border-leaf-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-1.5 text-sm font-600 text-leaf-700 flex-shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </span>
            <div className="flex-1 flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
              {visibleFilters.map((f) => {
                const isActive = activeFilter === f;
                const gradient = FILTER_COLORS[f] ?? 'from-leaf-500 to-leaf-600';
                return (
                  <button
                    key={f}
                    onClick={() => handleFilterChange(f)}
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-600 transition-all whitespace-nowrap ${
                      isActive
                        ? `bg-gradient-to-r ${gradient} text-white shadow-md scale-105`
                        : 'bg-leaf-50 text-leaf-700 hover:bg-leaf-100'
                    }`}
                  >
                    {f}
                    <span className={`ml-1.5 text-xs ${isActive ? 'text-white/70' : 'text-leaf-400'}`}>
                      {filterCounts[f] ?? 0}
                    </span>
                  </button>
                );
              })}
              <button
                onClick={() => setShowAllFilters(!showAllFilters)}
                className="flex-shrink-0 px-3 py-2 text-sm font-600 text-sky-600 hover:bg-sky-50 rounded-full whitespace-nowrap"
              >
                {showAllFilters ? 'Less' : `+${Math.max(0, categories.length - 8)} more`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Body — full width, no sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-3 mb-6">
          <p className="text-sm text-leaf-600">
            {loading ? 'Loading…' : (
              <span><span className="font-700 text-leaf-900">{filtered.length}</span> plant{filtered.length !== 1 ? 's' : ''} found</span>
            )}
          </p>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-sm text-leaf-500">Sort by</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortId)}
              className="max-w-[13rem] px-3 py-2.5 bg-white border border-leaf-200 rounded-xl text-xs sm:text-sm font-500 text-leaf-800 focus:outline-none focus:ring-2 focus:ring-leaf-400 shadow-sm"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 mb-6 rounded-xl border border-leaf-100 bg-white p-3">
          <label className="flex items-center gap-2 text-sm text-leaf-700">
            Min ₹ <input type="number" min={0} value={minPrice} onChange={(event) => { setMinPrice(event.target.value); setPage(1); }} className="w-24 rounded-lg border border-leaf-200 px-2 py-1.5" />
          </label>
          <label className="flex items-center gap-2 text-sm text-leaf-700">
            Max ₹ <input type="number" min={0} value={maxPrice} onChange={(event) => { setMaxPrice(event.target.value); setPage(1); }} className="w-24 rounded-lg border border-leaf-200 px-2 py-1.5" />
          </label>
        </div>

        {/* Grid — full width */}
        {error ? (
          <div className="text-center py-20">
            <p className="text-coral-600 font-600 mb-2">{error}</p>
            <button onClick={() => window.location.reload()} className="text-sm text-leaf-600 underline">
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-leaf-100 overflow-hidden animate-pulse">
                <div className="aspect-[4/5] bg-leaf-100" />
                <div className="p-4 space-y-2">
                  <div className="h-3 w-1/3 bg-leaf-100 rounded" />
                  <div className="h-4 w-2/3 bg-leaf-100 rounded" />
                  <div className="h-3 w-full bg-leaf-100 rounded" />
                  <div className="h-6 w-1/2 bg-leaf-100 rounded mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : pageItems.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-leaf-50 flex items-center justify-center mx-auto mb-4">
              <Search className="w-7 h-7 text-leaf-300" />
            </div>
            <h3 className="font-display text-lg font-600 text-leaf-900 mb-1">No plants found</h3>
            <p className="text-sm text-leaf-500">Try a different search or filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {pageItems.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                onAddToCart={addToCart}
                onViewDetails={openProduct}
                index={i}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && !loading && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 px-4 py-2.5 bg-white border border-leaf-200 rounded-xl text-sm font-500 text-leaf-700 hover:bg-leaf-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Previous</span>
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-10 h-10 rounded-xl text-sm font-600 transition-all ${
                  currentPage === i + 1
                    ? 'bg-gradient-to-br from-leaf-500 to-leaf-600 text-white shadow-md scale-110'
                    : 'bg-white border border-leaf-200 text-leaf-700 hover:bg-leaf-50 shadow-sm'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 px-4 py-2.5 bg-white border border-leaf-200 rounded-xl text-sm font-500 text-leaf-700 hover:bg-leaf-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <ProductDetailModal
        product={selectedProduct}
        onClose={closeProduct}
        onAddToCart={addToCart}
      />
    </div>
  );
}
