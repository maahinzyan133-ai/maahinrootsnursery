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
    shipping: Number(row.shipping),
    total: Number(row.total),
    items_count: items.reduce((count, item) => count + Number(item.quantity), 0),
  };
}

function validateProduct(body) {
  const fields = [
    'name', 'sku', 'category', 'description', 'price', 'sale_price', 'stock',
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
  const [rows] = await pool.query(
    `SELECT * FROM products${adminView ? '' : ' WHERE is_active = 1'} ORDER BY created_at DESC`
  );
  res.json(rows.map(productRow));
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
  const productId = positiveInteger(req.query.product_id, 'product ID');
  const [rows] = await pool.execute(
    'SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC',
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
    'INSERT INTO reviews (product_id, author_name, rating, comment) VALUES (?, ?, ?, ?)',
    [productId, authorName, rating, comment]
  );
  const [rows] = await pool.execute('SELECT * FROM reviews WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
}));

app.post('/api/orders', asyncRoute(async (req, res) => {
  const name = requiredString(req.body?.customer_name, 'customer name', 255);
  const email = requiredString(req.body?.email, 'email', 255).toLowerCase();
  const phone = requiredString(req.body?.phone, 'phone', 30);
  const address = requiredString(req.body?.address_line, 'address', 2000);
  const city = requiredString(req.body?.city, 'city', 150);
  const state = requiredString(req.body?.state, 'state', 150);
  const pincode = requiredString(req.body?.pincode, 'pincode', 6);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(pincode)) {
    throw new ApiError(422, 'Enter a valid email address and 6-digit pincode.');
  }
  if (!/^\d{10}$/.test(phone.replace(/\s/g, ''))) throw new ApiError(422, 'Phone number must contain 10 digits.');
  const payment = req.body.payment_method;
  if (!['COD', 'UPI', 'Card'].includes(payment)) throw new ApiError(422, 'Invalid payment method.');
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
    const shipping = subtotal >= 499 ? 0 : 49;
    const orderNumber = `MG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    await connection.execute(
      'INSERT INTO orders (order_number, customer_name, email, phone, business_name, address_line, city, state, pincode, items, subtotal, shipping, total, payment_method, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        orderNumber, name, email, phone,
        typeof req.body.business_name === 'string' ? req.body.business_name.trim() || null : null,
        address, city, state, pincode, JSON.stringify(orderItems), subtotal,
        shipping, subtotal + shipping, payment, 'Processing',
      ]
    );
    for (const [id, quantity] of quantities) {
      const [result] = await connection.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
        [quantity, id, quantity]
      );
      if (!result.affectedRows) throw new ApiError(409, 'Product stock changed. Please review your cart and try again.');
    }
    await connection.commit();
    res.status(201).json({ order_number: orderNumber, total: subtotal + shipping });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

app.get('/api/orders', asyncRoute(async (req, res) => {
  const email = String(req.query.email ?? '').trim().toLowerCase();
  const orderNumber = String(req.query.order_number ?? '').trim().toUpperCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^MG-[A-F0-9]{8}$/.test(orderNumber)) {
    throw new ApiError(422, 'Enter the email address and order number from your confirmation.');
  }
  const [rows] = await pool.execute(
    'SELECT * FROM orders WHERE email = ? AND order_number = ? ORDER BY created_at DESC',
    [email, orderNumber]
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
  await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  const [rows] = await pool.execute('SELECT id FROM orders WHERE id = ?', [id]);
  if (!rows.length) throw new ApiError(404, 'Order not found.');
  res.json({ updated: true });
}));

app.get('/api/admin/customers', requireAdmin, asyncRoute(async (_req, res) => {
  const [rows] = await pool.query(
    "SELECT MIN(id) AS id, MAX(customer_name) AS name, email, COUNT(*) AS orders, SUM(CASE WHEN status != 'Cancelled' THEN total ELSE 0 END) AS total_spent, MIN(created_at) AS joined_at FROM orders GROUP BY email ORDER BY joined_at DESC"
  );
  res.json(rows.map((customer) => ({
    ...customer,
    id: String(customer.id),
    orders: Number(customer.orders),
    total_spent: Number(customer.total_spent),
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
const server = app.listen(port, () => console.log(`Maahin's Greenloft app listening on port ${port}`));
try {
  await sessionStore.onReady();
  sessionStoreReady = true;
} catch (error) {
  console.error('Could not connect to MySQL or initialize the session table:', error);
  server.close();
  await pool.end();
  process.exitCode = 1;
}
