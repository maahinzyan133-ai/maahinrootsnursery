import { useState } from 'react';
import { CartProvider } from '@/lib/cart';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { CheckoutModal } from '@/components/CheckoutModal';
import { HomePage } from '@/pages/HomePage';
import { ShopPage } from '@/pages/ShopPage';
import { AdminPage } from '@/pages/AdminPage';
import { OrderHistoryPage } from '@/pages/OrderHistoryPage';

type Page = 'home' | 'shop' | 'admin' | 'orders';

function App() {
  const [page, setPage] = useState<Page>(() => window.location.pathname === '/admin' ? 'admin' : 'home');

  const navigate = (p: Page) => {
    setPage(p);
    if (p === 'admin') window.history.pushState({}, '', '/admin');
    if (p !== 'admin' && window.location.pathname === '/admin') window.history.pushState({}, '', '/');
    window.scrollTo(0, 0);
  };

  if (page === 'orders') {
    return (
      <CartProvider>
        <OrderHistoryPage onBack={() => navigate('home')} />
        <CheckoutModal />
      </CartProvider>
    );
  }

  if (page === 'admin') {
    return (
      <CartProvider>
        <AdminPage onExit={() => navigate('home')} />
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
          onOrders={() => navigate('orders')}
        />
        <main className="flex-grow">
          {page === 'home' ? (
            <HomePage
              onShopNow={() => navigate('shop')}
              onViewAll={() => navigate('shop')}
              onOrderHistory={() => navigate('orders')}
            />
          ) : (
            <ShopPage />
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
