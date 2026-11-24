import { useEffect, useState, useCallback } from 'react';
import { api } from './api';
import type { Product, OrderRow } from './models';
import type { Order, Customer, Coupon } from './types';

export function useAdminData(enabled: boolean) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await api<Product[]>('products', { query: { admin: '1' } }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) loadProducts();
  }, [enabled, loadProducts]);

  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const saveProduct = useCallback(
    async (p: Partial<Product> & { sku: string; name: string; category: string; price: number }): Promise<boolean> => {
      try {
        await api<Product>('products', {
          method: 'POST',
          body: { ...p, is_active: p.is_active ?? true, is_bestseller: p.is_bestseller ?? false },
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save product.');
        return false;
      }
      await loadProducts();
      return true;
    },
    [loadProducts]
  );

  const deleteProduct = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        await api<{ deleted: boolean }>(`products/${encodeURIComponent(id)}`, { method: 'DELETE' });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete product.');
        return false;
      }
      await loadProducts();
      return true;
    },
    [loadProducts]
  );

  const loadOrders = useCallback(async () => {
    try {
      const [rows, customerRows] = await Promise.all([
        api<OrderRow[]>('admin/orders'),
        api<Customer[]>('admin/customers'),
      ]);
      setOrders(rows.map((row) => ({
        id: row.id,
        order_number: row.order_number,
        customer_name: row.customer_name,
        phone: row.phone,
        address_line: row.address_line,
        city: row.city,
        state: row.state,
        pincode: row.pincode,
        total: row.total,
        status: row.status as Order['status'],
        items_count: row.items.reduce((sum, item) => sum + item.quantity, 0),
        created_at: row.created_at,
      })));
      setCustomers(customerRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders.');
    }
  }, []);

  useEffect(() => {
    if (enabled) loadOrders();
  }, [enabled, loadOrders]);

  const updateOrderStatus = useCallback(async (id: string, status: Order['status']) => {
    try {
      await api<{ updated: boolean }>(`admin/orders/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { status },
      });
      await loadOrders();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order.');
      return false;
    }
  }, [loadOrders]);

  const coupons: Coupon[] = useMemo_coupons();

  return {
    products,
    loading,
    error,
    loadProducts,
    saveProduct,
    deleteProduct,
    updateOrderStatus,
    loadOrders,
    orders,
    customers,
    coupons,
  };
}

function useMemo_coupons(): Coupon[] {
  return [
    { id: 'c1', code: 'GREEN10', discount_percent: 10, max_uses: 100, used: 34, expires_at: '2026-12-31', active: true },
    { id: 'c2', code: 'WELCOME15', discount_percent: 15, max_uses: 50, used: 12, expires_at: '2026-11-30', active: true },
    { id: 'c3', code: 'MONSOON20', discount_percent: 20, max_uses: 200, used: 156, expires_at: '2026-10-31', active: false },
  ];
}
