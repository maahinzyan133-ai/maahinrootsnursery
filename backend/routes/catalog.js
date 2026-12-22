import express from 'express';

export default function registerCatalogRoutes(app, dependencies) {
  const { pool, ApiError, asyncRoute, requireAdmin, positiveInteger, normalizeBoolean, productRow, validateProduct } = dependencies;
  const router = express.Router();

  router.get('/api/products', asyncRoute(async (req, res) => {
    const adminView = req.query.admin === '1';
    if (adminView && !req.session.admin) throw new ApiError(401, 'Please sign in as an administrator.');
    const where = [];
    if (!adminView) where.push('is_active = 1', 'stock > 0');
    if (!adminView && req.query.featured === '1') where.push('is_bestseller = 1');
    if (typeof req.query.category === 'string') {
      where.push('category = ?');
    }
    const params = typeof req.query.category === 'string' ? [req.query.category] : [];
    const [rows] = await pool.query(
      `SELECT * FROM products${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC`,
      params
    );
    res.json(rows.map(productRow));
  }));

  router.get('/api/categories', asyncRoute(async (req, res) => {
    if (req.query.admin === '1' && !req.session.admin) throw new ApiError(401, 'Please sign in as an administrator.');
    const [rows] = await pool.query(
      `SELECT id, name, parent_id, is_active FROM categories${req.query.admin === '1' ? '' : ' WHERE is_active = 1'} ORDER BY name`
    );
    res.json(rows.map((row) => ({ ...row, id: String(row.id), is_active: normalizeBoolean(row.is_active) })));
  }));

  router.post('/api/admin/categories', requireAdmin, asyncRoute(async (req, res) => {
    const name = requiredString(req.body?.name, 'category name', 100);
    const parentId = req.body?.parent_id ? positiveInteger(req.body.parent_id, 'parent category ID') : null;
    const [result] = await pool.execute(
      'INSERT INTO categories (name, parent_id) VALUES (?, ?)',
      [name, parentId]
    );
    res.status(201).json({ id: String(result.insertId), name, parent_id: parentId, is_active: true });
  }));

  router.patch('/api/admin/categories/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'category ID');
    const fields = [];
    const values = [];
    if (Object.hasOwn(req.body ?? {}, 'name')) {
      fields.push('name = ?');
      values.push(requiredString(req.body.name, 'category name', 100));
    }
    if (Object.hasOwn(req.body ?? {}, 'is_active')) {
      fields.push('is_active = ?');
      values.push(Number(normalizeBoolean(req.body.is_active)));
    }
    if (!fields.length) throw new ApiError(422, 'No category changes were provided.');
    const [result] = await pool.execute(`UPDATE categories SET ${fields.join(', ')} WHERE id = ?`, [...values, id]);
    if (!result.affectedRows) throw new ApiError(404, 'Category not found.');
    res.json({ updated: true });
  }));

  router.delete('/api/admin/categories/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'category ID');
    const [rows] = await pool.execute('SELECT name FROM categories WHERE id = ?', [id]);
    if (!rows.length) throw new ApiError(404, 'Category not found.');
    const [children] = await pool.execute('SELECT id FROM categories WHERE parent_id = ? LIMIT 1', [id]);
    if (children.length) throw new ApiError(409, 'Move or remove subcategories before deleting this category.');
    const [products] = await pool.execute(
      'SELECT id FROM products WHERE category = ? OR subcategory = ? LIMIT 1',
      [rows[0].name, rows[0].name]
    );
    if (products.length) throw new ApiError(409, 'Move or remove products in this category before deleting it.');
    await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
    res.json({ deleted: true });
  }));

  router.post('/api/products', requireAdmin, asyncRoute(async (req, res) => {
    const product = validateProduct(req.body ?? {});
    const id = req.body.id ? positiveInteger(req.body.id, 'product ID') : null;
    if (id) {
      const assignments = Object.keys(product).map((field) => `\`${field}\` = ?`).join(', ');
      const [result] = await pool.execute(
        `UPDATE products SET ${assignments} WHERE id = ?`,
        [...Object.values(product), id]
      );
      const [existing] = await pool.execute('SELECT id FROM products WHERE id = ?', [id]);
      if (!existing.length) throw new ApiError(404, 'Product not found.');
    } else {
      const columns = Object.keys(product);
      const [result] = await pool.execute(
        `INSERT INTO products (\`${columns.join('`, `')}\`) VALUES (${columns.map(() => '?').join(', ')})`,
        Object.values(product)
      );
      req.body.id = result.insertId;
    }
    const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [id ?? req.body.id]);
    res.json(productRow(rows[0]));
  }));

  router.delete('/api/products/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'product ID');
    const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);
    if (!result.affectedRows) throw new ApiError(404, 'Product not found.');
    res.json({ deleted: true });
  }));

  app.use(router);
}
