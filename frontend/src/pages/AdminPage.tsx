import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/AdminLayout';
import { AdminAuth } from '@/components/AdminAuth';
import { OverviewSection } from '@/components/admin/OverviewSection';
import { ProductsSection } from '@/components/admin/ProductsSection';
import { CategoriesSection } from '@/components/admin/CategoriesSection';
import { InventorySection } from '@/components/admin/InventorySection';
import { OrdersSection } from '@/components/admin/OrdersSection';
import { CustomersSection } from '@/components/admin/CustomersSection';
import { CouponsSection } from '@/components/admin/CouponsSection';
import { AdminToolsSection } from '@/components/admin/AdminToolsSection';
import { useAdminData } from '@/lib/useAdminData';
import { api } from '@/lib/api';

type Props = {
  onExit: () => void;
};

export function AdminPage({ onExit }: Props) {
  const [active, setActive] = useState('Overview');
  const [sessionReady, setSessionReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const { products, loading, error, saveProduct, deleteProduct, adjustStock, updateOrderStatus, orders, customers } = useAdminData(isAdmin);

  useEffect(() => {
    api<{ authenticated: boolean }>('auth/session')
      .then(({ authenticated }) => setIsAdmin(authenticated))
      .catch(() => setIsAdmin(false))
      .finally(() => setSessionReady(true));
  }, []);

  const handleSignOut = async () => {
    await api<{ authenticated: boolean }>('auth/logout', { method: 'POST' });
    setIsAdmin(false);
    onExit();
  };

  if (!sessionReady) return <div className="min-h-screen bg-leaf-50/50 flex items-center justify-center text-leaf-600">Loading admin access…</div>;
  if (!isAdmin) return <AdminAuth onBack={onExit} onLogin={() => setIsAdmin(true)} />;

  return (
    <AdminLayout active={active} onSelect={setActive} onSignOut={handleSignOut}>
      {error && <div className="mb-5 p-4 bg-clay-50 border border-clay-200 rounded-xl text-sm text-clay-700">{error}</div>}
      {active === 'Overview' && (
        <OverviewSection
          products={products}
          orders={orders}
          customers={customers}
          loading={loading}
          onNavigate={setActive}
        />
      )}
      {active === 'Products' && <ProductsSection products={products} onSave={saveProduct} onDelete={deleteProduct} />}
      {active === 'Categories' && <CategoriesSection products={products} />}
      {active === 'Orders' && <OrdersSection orders={orders} onStatusChange={updateOrderStatus} />}
      {active === 'Inventory' && (loading ? <div className="text-center py-20 text-leaf-500">Loading inventory…</div> : <InventorySection products={products} onAdjust={adjustStock} />)}
      {active === 'Customers' && <CustomersSection customers={customers} />}
      {active === 'Coupons' && <CouponsSection />}
      {['Blog', 'Delivery', 'Reviews', 'Plant Care', 'Reports', 'Settings'].includes(active) && <AdminToolsSection name={active} products={products} />}
    </AdminLayout>
  );
}
