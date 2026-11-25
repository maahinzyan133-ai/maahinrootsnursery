import express from 'express';

export default function registerContentRoutes(app, dependencies) {
  const { pool, ApiError, asyncRoute, requireAdmin, requiredString, positiveInteger, normalizeBoolean } = dependencies;
  const router = express.Router();

  router.get('/api/blogs', asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT id, title, slug, excerpt, content, image_url, language, created_at FROM blogs WHERE is_published = 1 ORDER BY created_at DESC');
    res.json(rows.map((row) => ({ ...row, id: String(row.id) })));
  }));

  router.get('/api/admin/blogs', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT * FROM blogs ORDER BY created_at DESC');
    res.json(rows.map((row) => ({ ...row, id: String(row.id), is_published: normalizeBoolean(row.is_published) })));
  }));

  router.post('/api/admin/blogs', requireAdmin, asyncRoute(async (req, res) => {
    const title = requiredString(req.body?.title, 'blog title', 255);
    const slug = requiredString(req.body?.slug, 'blog URL slug', 255).toLowerCase();
    const content = requiredString(req.body?.content, 'blog content', 50000);
    const excerpt = typeof req.body?.excerpt === 'string' ? req.body.excerpt.trim() : null;
    const imageUrl = typeof req.body?.image_url === 'string' ? req.body.image_url.trim() || null : null;
    const language = ['en', 'hi', 'bn'].includes(req.body?.language) ? req.body.language : 'en';
    const published = Number(normalizeBoolean(req.body?.is_published));
    const [result] = await pool.execute(
      'INSERT INTO blogs (title, slug, excerpt, content, image_url, language, is_published) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, slug, excerpt, content, imageUrl, language, published]
    );
    res.status(201).json({ id: String(result.insertId), title, slug, excerpt, content, image_url: imageUrl, language, is_published: Boolean(published) });
  }));

  router.patch('/api/admin/blogs/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'blog ID');
    const title = requiredString(req.body?.title, 'blog title', 255);
    const slug = requiredString(req.body?.slug, 'blog URL slug', 255).toLowerCase();
    const content = requiredString(req.body?.content, 'blog content', 50000);
    const excerpt = typeof req.body?.excerpt === 'string' ? req.body.excerpt.trim() : null;
    const imageUrl = typeof req.body?.image_url === 'string' ? req.body.image_url.trim() || null : null;
    const language = ['en', 'hi', 'bn'].includes(req.body?.language) ? req.body.language : 'en';
    const published = Number(normalizeBoolean(req.body?.is_published));
    const [result] = await pool.execute(
      'UPDATE blogs SET title = ?, slug = ?, excerpt = ?, content = ?, image_url = ?, language = ?, is_published = ? WHERE id = ?',
      [title, slug, excerpt, content, imageUrl, language, published, id]
    );
    if (!result.affectedRows) throw new ApiError(404, 'Blog post not found.');
    res.json({ updated: true });
  }));

  router.delete('/api/admin/blogs/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'blog ID');
    const [result] = await pool.execute('DELETE FROM blogs WHERE id = ?', [id]);
    if (!result.affectedRows) throw new ApiError(404, 'Blog post not found.');
    res.json({ deleted: true });
  }));

  router.post('/api/newsletter', asyncRoute(async (req, res) => {
    const email = requiredString(req.body?.email, 'email', 255).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(422, 'Enter a valid email address.');
    await pool.execute('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [email]);
    res.status(201).json({ subscribed: true });
  }));

  router.get('/api/admin/newsletter', requireAdmin, asyncRoute(async (_req, res) => {
    const [rows] = await pool.query('SELECT id, email, subscribed_at FROM newsletter_subscribers ORDER BY subscribed_at DESC');
    res.json(rows.map((row) => ({ ...row, id: String(row.id) })));
  }));

  router.delete('/api/admin/newsletter/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = positiveInteger(req.params.id, 'subscriber ID');
    const [result] = await pool.execute('DELETE FROM newsletter_subscribers WHERE id = ?', [id]);
    if (!result.affectedRows) throw new ApiError(404, 'Newsletter subscriber not found.');
    res.json({ deleted: true });
  }));

  app.use(router);
}
