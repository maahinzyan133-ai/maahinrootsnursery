import express from 'express';

export default function registerReviewsRoutes(app, dependencies) {
  const { pool, ApiError, asyncRoute, requireAdmin, positiveInteger, requiredString, normalizeBoolean } = dependencies;
  const router = express.Router();

  router.get('/api/reviews', asyncRoute(async (req, res) => {
    if (req.query.featured === '1') {
      const [rows] = await pool.query(
        'SELECT r.*, p.name AS product_name FROM reviews r JOIN products p ON p.id = r.product_id WHERE r.is_approved = 1 ORDER BY r.created_at DESC LIMIT 6'
      );
      return res.json(rows);
    }
    const productId = positiveInteger(req.query.product_id, 'product ID');
    const [rows] = await pool.execute(
      'SELECT * FROM reviews WHERE product_id = ? AND is_approved = 1 ORDER BY created_at DESC',
      [productId]
    );
    res.json(rows);
  }));

  router.post('/api/reviews', asyncRoute(async (req, res) => {
    const productId = positiveInteger(req.body?.product_id, 'product ID');
    const authorName = requiredString(req.body?.author_name, 'name', 120);
    const comment = requiredString(req.body?.comment, 'review', 4000);
    const rating = positiveInteger(req.body?.rating, 'rating');
    if (rating > 5) throw new ApiError(422, 'Rating must be between 1 and 5.');
    const [productRows] = await pool.execute('SELECT id FROM products WHERE id = ? AND is_active = 1', [productId]);
    if (!productRows.length) throw new ApiError(404, 'Product not found.');
    const [result] = await pool.execute(
      'INSERT INTO reviews (product_id, author_name, rating, comment, is_approved) VALUES (?, ?, ?, ?, 0)',
      [productId, authorName, rating, comment]
    );
    const [rows] = await pool.execute('SELECT * FROM reviews WHERE id = ?', [result.insertId]);
    res.status(201).json({ ...rows[0], pending_approval: true });
  }));

  router.get('/api/admin/reviews', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query(
      'SELECT r.*, p.name AS product_name FROM reviews r JOIN products p ON p.id = r.product_id ORDER BY r.created_at DESC'
    );
    res.json(rows.map((row) => ({
      ...row,
      id: String(row.id),
      product_id: String(row.product_id),
      rating: Number(row.rating),
      is_approved: normalizeBoolean(row.is_approved),
    })));
  }));

  router.patch('/api/admin/reviews/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'review ID');
    const approved = normalizeBoolean(req.body?.is_approved);
    const [result] = await pool.execute('UPDATE reviews SET is_approved = ? WHERE id = ?', [Number(approved), id]);
    if (!result.affectedRows) throw new ApiError(404, 'Review not found.');
    res.json({ updated: true });
  }));

  router.delete('/api/admin/reviews/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'review ID');
    const [result] = await pool.execute('DELETE FROM reviews WHERE id = ?', [id]);
    if (!result.affectedRows) throw new ApiError(404, 'Review not found.');
    res.json({ deleted: true });
  }));

  app.use(router);
}
