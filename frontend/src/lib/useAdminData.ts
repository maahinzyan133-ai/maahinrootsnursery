import { useEffect, useState, useCallback } from 'react';
import { api } from './api';
import type { Product, OrderRow } from './models';
import type { Order, Customer } from './types';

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

  const adjustStock = useCallback(async (id: string, quantityChange: number, reason: string): Promise<boolean> => {
    try {
      await api<{ updated: boolean }>(`admin/inventory/${encodeURIComponent(id)}/adjust`, {
        method: 'POST',
        body: { quantity_change: quantityChange, reason },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to adjust inventory.');
      return false;
    }
    await loadProducts();
    return true;
  }, [loadProducts]);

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

  return {
    products,
    loading,
    error,
    loadProducts,
    saveProduct,
    deleteProduct,
    adjustStock,
    updateOrderStatus,
    loadOrders,
    orders,
    customers,
  };
}
