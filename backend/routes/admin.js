import express from 'express';

export default function registerAdminRoutes(app, dependencies) {
  const { pool, ApiError, asyncRoute, requireAdmin, positiveInteger, requiredString, normalizeBoolean } = dependencies;
  const router = express.Router();

  router.get('/api/admin/settings', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT setting_key, setting_value FROM site_settings ORDER BY setting_key');
    res.json(Object.fromEntries(rows.map((row) => [row.setting_key, row.setting_value])));
  }));

  router.get('/api/site-settings', asyncRoute(async (_req, res) => {
    const [rows] = await pool.query(
      "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('whatsapp_number', 'tagline', 'base_shipping_charge', 'free_shipping_threshold')"
    );
    res.json(Object.fromEntries(rows.map((row) => [row.setting_key, row.setting_value])));
  }));

  router.patch('/api/admin/settings', requireAdmin, asyncRoute(async (req, res) => {
    const allowed = ['base_shipping_charge', 'free_shipping_threshold', 'all_india_delivery', 'whatsapp_number', 'tagline'];
    const entries = Object.entries(req.body ?? {}).filter(([key, value]) => allowed.includes(key) && ['string', 'number', 'boolean'].includes(typeof value));
    for (const [key, value] of entries) {
      await pool.execute(
        'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
        [key, String(value)]
      );
    }
    res.json({ updated: true });
  }));

  router.get('/api/admin/reports', requireAdmin, asyncRoute(async (_req, res) => {
    const [[summaryRows], [statusRows], [orderRows]] = await Promise.all([
      pool.query("SELECT COUNT(*) AS order_count, COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END), 0) AS order_value FROM orders"),
      pool.query('SELECT status, COUNT(*) AS count FROM orders GROUP BY status'),
      pool.query("SELECT items FROM orders WHERE status != 'Cancelled'"),
    ]);
    const products = new Map();
    for (const row of orderRows) {
      const items = typeof row.items === 'string' ? JSON.parse(row.items) : row.items;
      for (const item of items) products.set(item.name, (products.get(item.name) ?? 0) + Number(item.quantity));
    }
    const topProducts = [...products].map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);
    res.json({ summary: summaryRows[0], statuses: statusRows, top_products: topProducts });
  }));

  router.post('/api/admin/inventory/:id/adjust', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'product ID');
    const change = Number(req.body?.quantity_change);
    const reason = requiredString(req.body?.reason, 'stock adjustment reason', 255);
    if (!Number.isSafeInteger(change) || change === 0 || Math.abs(change) > 100000) throw new ApiError(422, 'Enter a non-zero valid stock adjustment.');
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.execute('SELECT stock FROM products WHERE id = ? FOR UPDATE', [id]);
      if (!rows.length) throw new ApiError(404, 'Product not found.');
      const nextStock = Number(rows[0].stock) + change;
      if (nextStock < 0) throw new ApiError(409, 'Stock cannot be adjusted below zero.');
      await connection.execute('UPDATE products SET stock = ? WHERE id = ?', [nextStock, id]);
      await connection.execute(
        'INSERT INTO inventory_movements (product_id, quantity_change, reason) VALUES (?, ?, ?)',
        [id, change, reason]
      );
      await connection.commit();
      res.json({ updated: true, stock: nextStock });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }));

  router.get('/api/admin/inventory/movements', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query(
      'SELECT m.id, m.product_id, p.name AS product_name, m.quantity_change, m.reason, m.created_at FROM inventory_movements m JOIN products p ON p.id = m.product_id ORDER BY m.created_at DESC LIMIT 100'
    );
    res.json(rows.map((row) => ({ ...row, id: String(row.id), product_id: String(row.product_id), quantity_change: Number(row.quantity_change) })));
  }));

  app.use(router);
}
