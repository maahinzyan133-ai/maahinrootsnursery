import crypto from 'node:crypto';
import dotenv from 'dotenv';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import session from 'express-session';
import MySQLSessionStoreFactory from 'express-mysql-session';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';

dotenv.config({ path: new URL('.env', import.meta.url) });

const requiredEnvironment = [
  'SESSION_SECRET',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD_HASH',
  'DB_HOST',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
];
const missingEnvironment = requiredEnvironment.filter((name) => {
  if (name === 'DB_PASSWORD' && process.env.NODE_ENV !== 'production') {
    return process.env.DB_PASSWORD === undefined;
  }
  return !process.env[name];
});
if (missingEnvironment.length) {
  throw new Error(`Missing required backend environment variables: ${missingEnvironment.join(', ')}`);
}
if (process.env.SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET must contain at least 32 characters.');
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
});
const MySQLSessionStore = MySQLSessionStoreFactory(session);
const frontendDist = fileURLToPath(new URL('../frontend/dist/', import.meta.url));
const sessionStore = new MySQLSessionStore({
  createDatabaseTable: true,
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
}, pool);

const app = express();
let sessionStoreReady = false;
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '32kb' }));
app.use((_req, res, next) => {
  if (!sessionStoreReady) {
    return res.status(503).json({ error: 'The application is starting up.' });
  }
  next();
});
app.use(session({
  store: sessionStore,
  name: 'maahinsgreenloft.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
  },
}));

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const asyncRoute = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

function requireAdmin(req, _res, next) {
  if (!req.session.admin) return next(new ApiError(401, 'Please sign in as an administrator.'));
  next();
}

function requiredString(value, field, maxLength) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maxLength) {
    throw new ApiError(422, `Invalid ${field}.`);
  }
  return value.trim();
}

function positiveInteger(value, field, { allowZero = false } = {}) {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < (allowZero ? 0 : 1)) {
    throw new ApiError(422, `Invalid ${field}.`);
  }
  return parsed;
}

function normalizeBoolean(value) {
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (['true', '1', 'yes', 'on'].includes(normalized)) return true;
    if (['false', '0', 'no', 'off', ''].includes(normalized)) return false;
  }
  return Boolean(value);
}

function productRow(row) {
  return {
    ...row,
    id: String(row.id),
    price: Number(row.price),
    sale_price: row.sale_price === null ? null : Number(row.sale_price),
    stock: Number(row.stock),
    is_bestseller: normalizeBoolean(row.is_bestseller),
    is_active: normalizeBoolean(row.is_active),
  };
}

function orderRow(row) {
  const items = typeof row.items === 'string' ? JSON.parse(row.items) : row.items;
  return {
    ...row,
    id: String(row.id),
    items,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount ?? 0),
    shipping: Number(row.shipping),
    total: Number(row.total),
    items_count: items.reduce((count, item) => count + Number(item.quantity), 0),
  };
}

function validateProduct(body) {
  const fields = [
    'name', 'sku', 'category', 'subcategory', 'description', 'price', 'sale_price', 'stock',
    'image_url', 'is_bestseller', 'is_active', 'light_needs', 'water_frequency',
    'care_tips', 'difficulty',
  ];
  const product = {};
  for (const field of fields) {
    if (!Object.hasOwn(body, field)) continue;
    if (['price', 'stock', 'sale_price'].includes(field)) {
      product[field] = field === 'sale_price' && body[field] === null
        ? null
        : positiveInteger(body[field], field, { allowZero: field !== 'price' });
    } else if (['is_bestseller', 'is_active'].includes(field)) {
      product[field] = Number(normalizeBoolean(body[field]));
    } else {      product[field] = body[field] === null ? null : String(body[field]).trim();
    }
  }
  for (const field of ['name', 'sku', 'category', 'price']) {
    if (!Object.hasOwn(product, field)) throw new ApiError(422, `Missing ${field}.`);
  }
  if (!product.name || !product.sku || !product.category) {
    throw new ApiError(422, 'Name, SKU, and category cannot be empty.');
  }
  return product;
}

app.get('/api/auth/session', (req, res) => {
  res.json({ authenticated: Boolean(req.session.admin) });
});

app.post('/api/auth/login', authLimiter, asyncRoute(async (req, res) => {
  const email = requiredString(req.body?.email, 'email', 255).toLowerCase();
  const password = req.body?.password;
  if (typeof password !== 'string' || password.length < 12 || password.length > 200) {
    throw new ApiError(422, 'Password must be between 12 and 200 characters.');
  }
  if (
    email !== process.env.ADMIN_EMAIL.toLowerCase() ||
    !await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH)
  ) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  await new Promise((resolve, reject) => {
    req.session.regenerate((error) => error ? reject(error) : resolve());
  });
  req.session.admin = email;
  res.json({ authenticated: true });
}));

app.post('/api/auth/logout', (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('maahinsgreenloft.sid', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
    res.json({ authenticated: false });
  });
});

app.get('/api/products', asyncRoute(async (req, res) => {
  const adminView = req.query.admin === '1';
  if (adminView && !req.session.admin) throw new ApiError(401, 'Please sign in as an administrator.');
  const where = [];
  if (!adminView) where.push('is_active = 1');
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

app.get('/api/categories', asyncRoute(async (req, res) => {
  if (req.query.admin === '1' && !req.session.admin) throw new ApiError(401, 'Please sign in as an administrator.');
  const [rows] = await pool.query(
    `SELECT id, name, parent_id, is_active FROM categories${req.query.admin === '1' ? '' : ' WHERE is_active = 1'} ORDER BY name`
  );
  res.json(rows.map((row) => ({ ...row, id: String(row.id), is_active: normalizeBoolean(row.is_active) })));
}));

app.post('/api/admin/categories', requireAdmin, asyncRoute(async (req, res) => {
  const name = requiredString(req.body?.name, 'category name', 100);
  const parentId = req.body?.parent_id ? positiveInteger(req.body.parent_id, 'parent category ID') : null;
  const [result] = await pool.execute(
    'INSERT INTO categories (name, parent_id) VALUES (?, ?)',
    [name, parentId]
  );
  res.status(201).json({ id: String(result.insertId), name, parent_id: parentId, is_active: true });
}));

app.patch('/api/admin/categories/:id', requireAdmin, asyncRoute(async (req, res) => {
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

app.delete('/api/admin/categories/:id', requireAdmin, asyncRoute(async (req, res) => {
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

app.post('/api/products', requireAdmin, asyncRoute(async (req, res) => {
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

app.delete('/api/products/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = positiveInteger(req.params.id, 'product ID');
  const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);
  if (!result.affectedRows) throw new ApiError(404, 'Product not found.');
  res.json({ deleted: true });
}));

app.get('/api/reviews', asyncRoute(async (req, res) => {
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

app.post('/api/reviews', asyncRoute(async (req, res) => {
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

app.get('/api/admin/reviews', requireAdmin, asyncRoute(async (_req, res) => {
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

app.patch('/api/admin/reviews/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = positiveInteger(req.params.id, 'review ID');
  const approved = normalizeBoolean(req.body?.is_approved);
  const [result] = await pool.execute('UPDATE reviews SET is_approved = ? WHERE id = ?', [Number(approved), id]);
  if (!result.affectedRows) throw new ApiError(404, 'Review not found.');
  res.json({ updated: true });
}));

app.delete('/api/admin/reviews/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = positiveInteger(req.params.id, 'review ID');
  const [result] = await pool.execute('DELETE FROM reviews WHERE id = ?', [id]);
  if (!result.affectedRows) throw new ApiError(404, 'Review not found.');
  res.json({ deleted: true });
}));

app.get('/api/admin/coupons', requireAdmin, asyncRoute(async (_req, res) => {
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

app.post('/api/admin/coupons', requireAdmin, asyncRoute(async (req, res) => {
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

app.patch('/api/admin/coupons/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = positiveInteger(req.params.id, 'coupon ID');
  const active = Number(normalizeBoolean(req.body?.active));
  const [result] = await pool.execute('UPDATE coupons SET active = ? WHERE id = ?', [active, id]);
  if (!result.affectedRows) throw new ApiError(404, 'Coupon not found.');
  res.json({ updated: true });
}));

app.delete('/api/admin/coupons/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = positiveInteger(req.params.id, 'coupon ID');
  const [result] = await pool.execute('DELETE FROM coupons WHERE id = ?', [id]);
  if (!result.affectedRows) throw new ApiError(404, 'Coupon not found.');
  res.json({ deleted: true });
}));

app.post('/api/coupons/validate', asyncRoute(async (req, res) => {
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

app.get('/api/delivery/check', asyncRoute(async (req, res) => {
  const pincode = String(req.query.pincode ?? '').trim();
  if (!/^\d{6}$/.test(pincode)) throw new ApiError(422, 'Enter a valid 6-digit PIN code.');
  const [[zoneRows], [settingRows]] = await Promise.all([
    pool.execute('SELECT city, state, shipping_charge, is_serviceable FROM delivery_zones WHERE pincode = ?', [pincode]),
    pool.query("SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('all_india_delivery', 'base_shipping_charge', 'free_shipping_threshold')"),
  ]);
  const settings = Object.fromEntries(settingRows.map((row) => [row.setting_key, row.setting_value]));
  const zone = zoneRows[0];
  const available = zone
    ? normalizeBoolean(zone.is_serviceable)
    : settings.all_india_delivery === '1';
  res.json({
    available,
    city: zone?.city ?? null,
    state: zone?.state ?? null,
    shipping_charge: Number(zone?.shipping_charge ?? settings.base_shipping_charge ?? 49),
    free_shipping_threshold: Number(settings.free_shipping_threshold ?? 499),
  });
}));

app.get('/api/admin/delivery-zones', requireAdmin, asyncRoute(async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM delivery_zones ORDER BY state, city, pincode');
  res.json(rows.map((row) => ({ ...row, shipping_charge: Number(row.shipping_charge), is_serviceable: normalizeBoolean(row.is_serviceable) })));
}));

app.put('/api/admin/delivery-zones/:pincode', requireAdmin, asyncRoute(async (req, res) => {
  const pincode = requiredString(req.params.pincode, 'PIN code', 6);
  const city = requiredString(req.body?.city, 'city', 150);
  const state = requiredString(req.body?.state, 'state', 150);
  const shipping = positiveInteger(req.body?.shipping_charge, 'shipping charge', { allowZero: true });
  const serviceable = Number(normalizeBoolean(req.body?.is_serviceable));
  if (!/^\d{6}$/.test(pincode)) throw new ApiError(422, 'PIN code must contain 6 digits.');
  await pool.execute(
    'INSERT INTO delivery_zones (pincode, city, state, shipping_charge, is_serviceable) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE city = VALUES(city), state = VALUES(state), shipping_charge = VALUES(shipping_charge), is_serviceable = VALUES(is_serviceable)',
    [pincode, city, state, shipping, serviceable]
  );
  res.json({ updated: true });
}));

app.delete('/api/admin/delivery-zones/:pincode', requireAdmin, asyncRoute(async (req, res) => {
  const pincode = requiredString(req.params.pincode, 'PIN code', 6);
  const [result] = await pool.execute('DELETE FROM delivery_zones WHERE pincode = ?', [pincode]);
  if (!result.affectedRows) throw new ApiError(404, 'Delivery PIN code not found.');
  res.json({ deleted: true });
}));

app.get('/api/blogs', asyncRoute(async (_req, res) => {
  const [rows] = await pool.query('SELECT id, title, slug, excerpt, content, image_url, language, created_at FROM blogs WHERE is_published = 1 ORDER BY created_at DESC');
  res.json(rows.map((row) => ({ ...row, id: String(row.id) })));
}));

app.get('/api/admin/blogs', requireAdmin, asyncRoute(async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM blogs ORDER BY created_at DESC');
  res.json(rows.map((row) => ({ ...row, id: String(row.id), is_published: normalizeBoolean(row.is_published) })));
}));

app.post('/api/admin/blogs', requireAdmin, asyncRoute(async (req, res) => {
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

app.patch('/api/admin/blogs/:id', requireAdmin, asyncRoute(async (req, res) => {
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

app.delete('/api/admin/blogs/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = positiveInteger(req.params.id, 'blog ID');
  const [result] = await pool.execute('DELETE FROM blogs WHERE id = ?', [id]);
  if (!result.affectedRows) throw new ApiError(404, 'Blog post not found.');
  res.json({ deleted: true });
}));

app.post('/api/newsletter', asyncRoute(async (req, res) => {
  const email = requiredString(req.body?.email, 'email', 255).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(422, 'Enter a valid email address.');
  await pool.execute('INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)', [email]);
  res.status(201).json({ subscribed: true });
}));

app.get('/api/admin/newsletter', requireAdmin, asyncRoute(async (_req, res) => {
  const [rows] = await pool.query('SELECT id, email, subscribed_at FROM newsletter_subscribers ORDER BY subscribed_at DESC');
  res.json(rows.map((row) => ({ ...row, id: String(row.id) })));
}));

app.delete('/api/admin/newsletter/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = positiveInteger(req.params.id, 'subscriber ID');
  const [result] = await pool.execute('DELETE FROM newsletter_subscribers WHERE id = ?', [id]);
  if (!result.affectedRows) throw new ApiError(404, 'Newsletter subscriber not found.');
  res.json({ deleted: true });
}));

app.get('/api/admin/settings', requireAdmin, asyncRoute(async (_req, res) => {
  const [rows] = await pool.query('SELECT setting_key, setting_value FROM site_settings ORDER BY setting_key');
  res.json(Object.fromEntries(rows.map((row) => [row.setting_key, row.setting_value])));
}));

app.get('/api/site-settings', asyncRoute(async (_req, res) => {
  const [rows] = await pool.query(
    "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('whatsapp_number', 'tagline', 'base_shipping_charge', 'free_shipping_threshold')"
  );
  res.json(Object.fromEntries(rows.map((row) => [row.setting_key, row.setting_value])));
}));

app.patch('/api/admin/settings', requireAdmin, asyncRoute(async (req, res) => {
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

app.get('/api/admin/reports', requireAdmin, asyncRoute(async (_req, res) => {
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

app.post('/api/admin/inventory/:id/adjust', requireAdmin, asyncRoute(async (req, res) => {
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

app.get('/api/admin/inventory/movements', requireAdmin, asyncRoute(async (_req, res) => {
  const [rows] = await pool.query(
    'SELECT m.id, m.product_id, p.name AS product_name, m.quantity_change, m.reason, m.created_at FROM inventory_movements m JOIN products p ON p.id = m.product_id ORDER BY m.created_at DESC LIMIT 100'
  );
  res.json(rows.map((row) => ({ ...row, id: String(row.id), product_id: String(row.product_id), quantity_change: Number(row.quantity_change) })));
}));

app.post('/api/orders', asyncRoute(async (req, res) => {
  const name = requiredString(req.body?.customer_name, 'customer name', 255);
  const phone = requiredString(req.body?.phone, 'phone', 30).replace(/\s/g, '');
  const address = requiredString(req.body?.address_line, 'address', 2000);
  const city = requiredString(req.body?.city, 'city', 150);
  const state = requiredString(req.body?.state, 'state', 150);
  const pincode = requiredString(req.body?.pincode, 'pincode', 6);
  if (!/^\d{6}$/.test(pincode)) {
    throw new ApiError(422, 'Enter a valid 6-digit pincode.');
  }
  if (!/^\d{10}$/.test(phone)) throw new ApiError(422, 'Phone number must contain 10 digits.');
  const items = req.body.items;
  if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
    throw new ApiError(422, 'Your cart is empty or contains too many products.');
  }
  const quantities = new Map();
  const submittedPrices = new Map();
  for (const item of items) {
    const id = positiveInteger(item?.product_id, 'product ID');
    const quantity = positiveInteger(item?.quantity, 'quantity');
    const unitPrice = positiveInteger(item?.unit_price, 'unit price', { allowZero: true });
    if (quantity > 99) throw new ApiError(422, 'Invalid product quantity.');
    if (submittedPrices.has(id) && submittedPrices.get(id) !== unitPrice) {
      throw new ApiError(422, 'A product has conflicting prices in your cart.');
    }
    quantities.set(id, (quantities.get(id) ?? 0) + quantity);
    submittedPrices.set(id, unitPrice);
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [zoneRows] = await connection.execute(
      'SELECT city, state, shipping_charge, is_serviceable FROM delivery_zones WHERE pincode = ? FOR UPDATE',
      [pincode]
    );
    const [settingRows] = await connection.query(
      "SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('all_india_delivery', 'base_shipping_charge', 'free_shipping_threshold')"
    );
    const settings = Object.fromEntries(settingRows.map((row) => [row.setting_key, row.setting_value]));
    const zone = zoneRows[0];
    if (zone ? !normalizeBoolean(zone.is_serviceable) : settings.all_india_delivery !== '1') {
      throw new ApiError(422, 'Delivery is not available for this PIN code.');
    }
    const ids = [...quantities.keys()];
    const [products] = await connection.query(
      'SELECT id, name, price, sale_price, stock, is_active FROM products WHERE id IN (?) FOR UPDATE',
      [ids]
    );
    const productsById = new Map(products.map((product) => [Number(product.id), product]));
    const orderItems = [];
    let subtotal = 0;
    for (const [id, quantity] of quantities) {
      const product = productsById.get(id);
      if (!product || !product.is_active) throw new ApiError(422, 'A product in your cart is no longer available.');
      if (Number(product.stock) < quantity) throw new ApiError(422, `Not enough stock for ${product.name}.`);
      const price = product.sale_price === null ? Number(product.price) : Number(product.sale_price);
      if (submittedPrices.get(id) !== price) {
        throw new ApiError(409, 'A product price changed. Please review your cart and try again.');
      }
      subtotal += price * quantity;
      orderItems.push({ product_id: id, name: product.name, quantity, price });
    }
    const threshold = Number(settings.free_shipping_threshold ?? 499);
    const shippingRate = Number(zone?.shipping_charge ?? settings.base_shipping_charge ?? 49);
    const shipping = subtotal >= threshold ? 0 : shippingRate;
    const couponCode = typeof req.body.coupon_code === 'string' ? req.body.coupon_code.trim().toUpperCase() : '';
    let discount = 0;
    if (couponCode) {
      const [couponRows] = await connection.execute(
        'SELECT discount_percent FROM coupons WHERE code = ? AND active = 1 AND (expires_at IS NULL OR expires_at >= CURDATE()) AND (max_uses = 0 OR used < max_uses) FOR UPDATE',
        [couponCode]
      );
      if (!couponRows.length) throw new ApiError(422, 'This coupon is invalid, expired, or fully redeemed.');
      discount = Math.floor(subtotal * Number(couponRows[0].discount_percent) / 100);
      await connection.execute('UPDATE coupons SET used = used + 1 WHERE code = ?', [couponCode]);
    }
    const orderNumber = `MG-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
    await connection.execute(
      'INSERT INTO orders (order_number, customer_name, phone, address_line, city, state, pincode, items, subtotal, discount, coupon_code, shipping, total, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        orderNumber, name, phone, address, city, state, pincode,
        JSON.stringify(orderItems), subtotal, discount, couponCode || null, shipping,
        Math.max(0, subtotal - discount) + shipping, 'Processing',
      ]
    );
    for (const [id, quantity] of quantities) {
      const [result] = await connection.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
        [quantity, id, quantity]
      );
      if (!result.affectedRows) throw new ApiError(409, 'Product stock changed. Please review your cart and try again.');
      await connection.execute(
        'INSERT INTO inventory_movements (product_id, quantity_change, reason) VALUES (?, ?, ?)',
        [id, -quantity, `Order ${orderNumber}`]
      );
    }
    await connection.commit();
    res.status(201).json({ order_number: orderNumber, total: Math.max(0, subtotal - discount) + shipping });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

app.get('/api/orders', asyncRoute(async (req, res) => {
  const phone = String(req.query.phone ?? '').replace(/\s/g, '');
  const orderNumber = String(req.query.order_number ?? '').trim().toUpperCase();
  if (!/^\d{10}$/.test(phone) || !/^MG-[A-F0-9]{8,12}$/.test(orderNumber)) {
    throw new ApiError(422, 'Enter a valid mobile number and order number from your confirmation.');
  }
  const [rows] = await pool.execute(
    "SELECT * FROM orders WHERE REPLACE(REPLACE(REPLACE(phone, ' ', ''), '-', ''), '+91', '') = ? AND order_number = ? ORDER BY created_at DESC",
    [phone, orderNumber]
  );
  res.json(rows.map(orderRow));
}));

app.get('/api/admin/orders', requireAdmin, asyncRoute(async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
  res.json(rows.map(orderRow));
}));

app.patch('/api/admin/orders/:id', requireAdmin, asyncRoute(async (req, res) => {
  const id = positiveInteger(req.params.id, 'order ID');
  const { status } = req.body ?? {};
  if (!['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) {
    throw new ApiError(422, 'Invalid order status.');
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute('SELECT status, items, order_number FROM orders WHERE id = ? FOR UPDATE', [id]);
    if (!rows.length) throw new ApiError(404, 'Order not found.');
    const current = rows[0];
    if (current.status === 'Cancelled' && status !== 'Cancelled') {
      throw new ApiError(409, 'Cancelled orders cannot be re-opened. Create a new order instead.');
    }
    if (status === 'Cancelled' && current.status !== 'Cancelled') {
      const items = typeof current.items === 'string' ? JSON.parse(current.items) : current.items;
      for (const item of items) {
        await connection.execute('UPDATE products SET stock = stock + ? WHERE id = ?', [Number(item.quantity), Number(item.product_id)]);
        await connection.execute(
          'INSERT INTO inventory_movements (product_id, quantity_change, reason) VALUES (?, ?, ?)',
          [Number(item.product_id), Number(item.quantity), `Cancelled order ${current.order_number}`]
        );
      }
    }
    await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  res.json({ updated: true });
}));

app.get('/api/admin/customers', requireAdmin, asyncRoute(async (_req, res) => {
  const [rows] = await pool.query(
    "SELECT MIN(id) AS id, MAX(customer_name) AS name, phone, COUNT(*) AS orders, SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END) AS total_order_value, MIN(created_at) AS joined_at FROM orders GROUP BY phone ORDER BY joined_at DESC"
  );
  res.json(rows.map((customer) => ({
    ...customer,
    id: String(customer.id),
    orders: Number(customer.orders),
    total_order_value: Number(customer.total_order_value),
  })));
}));

app.use(express.static(frontendDist, { index: false, maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || !['GET', 'HEAD'].includes(req.method)) {
    return next(new ApiError(404, 'API endpoint not found.'));
  }
  res.sendFile(path.join(frontendDist, 'index.html'), (error) => {
    if (error) next(error);
  });
});
app.use((error, _req, res, _next) => {
  if (error instanceof ApiError) return res.status(error.status).json({ error: error.message });
  if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'A product with this SKU already exists.' });
  if (error instanceof SyntaxError && 'body' in error) return res.status(400).json({ error: 'A valid JSON request body is required.' });
  console.error(error);
  res.status(500).json({ error: 'The server could not complete the request.' });
});

const port = Number(process.env.PORT || 3001);
const server = app.listen(port, () => console.log(`Maahin Roots Nursery app listening on port ${port}`));
try {
  await sessionStore.onReady();
  sessionStoreReady = true;
} catch (error) {
  console.error('Could not connect to MySQL or initialize the session table:', error);
  server.close();
  await pool.end();
  process.exitCode = 1;
}
