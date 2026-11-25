import express from 'express';

export default function registerCouponsRoutes(app, dependencies) {
  const { pool, ApiError, asyncRoute, requireAdmin, positiveInteger, requiredString, normalizeBoolean } = dependencies;
  const router = express.Router();

  router.get('/api/admin/coupons', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT * FROM coupons ORDER BY created_at DESC');
    res.json(rows.map((row) => ({
      ...row,
      id: String(row.id),
      discount_percent: Number(row.discount_percent),
      max_uses: Number(row.max_uses),
      used: Number(row.used),
      active: normalizeBoolean(row.active),
    })));
  }));

  router.post('/api/admin/coupons', requireAdmin, asyncRoute(async (req, res) => {
    const code = requiredString(req.body?.code, 'coupon code', 40).toUpperCase();
    const discount = positiveInteger(req.body?.discount_percent, 'discount');
    const maxUses = positiveInteger(req.body?.max_uses ?? 0, 'maximum uses', { allowZero: true });
    if (discount > 100) throw new ApiError(422, 'Discount must be between 1 and 100 percent.');
    const expiresAt = req.body?.expires_at ? requiredString(req.body.expires_at, 'expiry date', 10) : null;
    const [result] = await pool.execute(
      'INSERT INTO coupons (code, discount_percent, max_uses, expires_at) VALUES (?, ?, ?, ?)',
      [code, discount, maxUses, expiresAt]
    );
    res.status(201).json({ id: String(result.insertId), code, discount_percent: discount, max_uses: maxUses, used: 0, expires_at: expiresAt, active: true });
  }));

  router.patch('/api/admin/coupons/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'coupon ID');
    const active = Number(normalizeBoolean(req.body?.active));
    const [result] = await pool.execute('UPDATE coupons SET active = ? WHERE id = ?', [active, id]);
    if (!result.affectedRows) throw new ApiError(404, 'Coupon not found.');
    res.json({ updated: true });
  }));

  router.delete('/api/admin/coupons/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'coupon ID');
    const [result] = await pool.execute('DELETE FROM coupons WHERE id = ?', [id]);
    if (!result.affectedRows) throw new ApiError(404, 'Coupon not found.');
    res.json({ deleted: true });
  }));

  router.post('/api/coupons/validate', asyncRoute(async (req, res) => {
    const code = requiredString(req.body?.code, 'coupon code', 40).toUpperCase();
    const subtotal = positiveInteger(req.body?.subtotal, 'subtotal', { allowZero: true });
    const [rows] = await pool.execute(
      'SELECT discount_percent FROM coupons WHERE code = ? AND active = 1 AND (expires_at IS NULL OR expires_at >= CURDATE()) AND (max_uses = 0 OR used < max_uses)',
      [code]
    );
    if (!rows.length) throw new ApiError(422, 'This coupon is invalid, expired, or fully redeemed.');
    const discount = Math.floor(subtotal * Number(rows[0].discount_percent) / 100);
    res.json({ code, discount_percent: Number(rows[0].discount_percent), discount });
  }));

  app.use(router);
}
