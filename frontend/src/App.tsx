import { lazy, Suspense, useEffect, useState } from 'react';
import { CartProvider } from '@/lib/cart';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { CheckoutModal } from '@/components/CheckoutModal';
import { HomePage } from '@/pages/HomePage';

const ShopPage = lazy(() => import('@/pages/ShopPage').then(({ ShopPage: Component }) => ({ default: Component })));
const AdminPage = lazy(() => import('@/pages/AdminPage').then(({ AdminPage: Component }) => ({ default: Component })));
const OrderHistoryPage = lazy(() => import('@/pages/OrderHistoryPage').then(({ OrderHistoryPage: Component }) => ({ default: Component })));
const WishlistPage = lazy(() => import('@/pages/WishlistPage').then(({ WishlistPage: Component }) => ({ default: Component })));
const ContentPage = lazy(() => import('@/pages/ContentPage').then(({ ContentPage: Component }) => ({ default: Component })));

type Page = 'home' | 'shop' | 'admin' | 'orders' | 'wishlist' | 'content';

function App() {
  const getPage = (): Page => {
    if (window.location.pathname === '/admin') return 'admin';
    if (window.location.pathname === '/orders') return 'orders';
    if (window.location.pathname === '/wishlist') return 'wishlist';
    if (window.location.pathname === '/shop') return 'shop';
    if (['/about', '/contact', '/blog', '/plant-care', '/privacy', '/terms', '/shipping', '/returns'].includes(window.location.pathname)
      || window.location.pathname.startsWith('/blog/')) return 'content';
    return 'home';
  };
  const [page, setPage] = useState<Page>(getPage);

  useEffect(() => {
    const handlePopState = () => setPage(getPage());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (p: Page) => {
    setPage(p);
    const path = p === 'home' ? '/' : `/${p}`;
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    window.scrollTo(0, 0);
  };

  const navigateToShop = (category?: string) => {
    setPage('shop');
    const path = category ? `/shop?category=${encodeURIComponent(category)}` : '/shop';
    if (window.location.pathname + window.location.search !== path) window.history.pushState({}, '', path);
    window.dispatchEvent(new Event('shop-category-change'));
    window.scrollTo(0, 0);
  };

  if (page === 'orders') {
    return (
      <CartProvider>
        <Suspense fallback={<div className="min-h-screen" />}>
          <OrderHistoryPage onBack={() => navigate('home')} />
        </Suspense>
        <CheckoutModal />
      </CartProvider>
    );
  }

  if (page === 'wishlist') {
    return (
      <CartProvider>
        <div className="min-h-screen flex flex-col">
          <Header onNavigate={() => navigate('shop')} onHome={() => navigate('home')} onWishlist={() => navigate('wishlist')} />
          <Suspense fallback={<main className="min-h-screen" />}>
            <WishlistPage onBack={() => navigate('shop')} />
          </Suspense>
          <Footer />
        </div>
        <CartDrawer />
        <CheckoutModal />
      </CartProvider>
    );
  }

  if (page === 'content') {
    return (
      <CartProvider>
        <div className="min-h-screen flex flex-col">
          <Header onNavigate={() => navigate('shop')} onHome={() => navigate('home')} onWishlist={() => navigate('wishlist')} />
          <Suspense fallback={<main className="min-h-screen" />}>
            <ContentPage path={window.location.pathname} onBack={() => navigate('home')} />
          </Suspense>
          <Footer />
        </div>
        <CartDrawer />
        <CheckoutModal />
      </CartProvider>
    );
  }

  if (page === 'admin') {
    return (
      <CartProvider>
        <Suspense fallback={<div className="min-h-screen" />}>
          <AdminPage onExit={() => navigate('home')} />
        </Suspense>
        <CheckoutModal />
      </CartProvider>
    );
  }

  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col">
        <Header
          onNavigate={() => navigate('shop')}
          onHome={() => navigate('home')}
          onWishlist={() => navigate('wishlist')}
        />
        <main className="flex-grow">
          {page === 'home' ? (
            <HomePage
              onShopNow={navigateToShop}
              onViewAll={() => navigateToShop()}
            />
          ) : (
            <Suspense fallback={<div className="min-h-screen" />}>
              <ShopPage />
            </Suspense>
          )}
        </main>
        <Footer />
      </div>
      <CartDrawer />
      <CheckoutModal />
    </CartProvider>
  );
}

export default App;
