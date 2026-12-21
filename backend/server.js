import crypto from 'node:crypto';
import { mkdirSync } from 'node:fs';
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
import registerAuthRoutes from './routes/auth.js';
import registerCatalogRoutes from './routes/catalog.js';
import registerReviewsRoutes from './routes/reviews.js';
import registerCouponsRoutes from './routes/coupons.js';
import registerDeliveryRoutes from './routes/delivery.js';
import registerContentRoutes from './routes/content.js';
import registerAdminRoutes from './routes/admin.js';
import registerOrdersRoutes from './routes/orders.js';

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
const blogVideoDirectory = fileURLToPath(new URL('./uploads/blog-videos/', import.meta.url));
mkdirSync(blogVideoDirectory, { recursive: true });
const sessionStore = new MySQLSessionStore({
  createDatabaseTable: true,
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
}, pool);

const app = express();
let sessionStoreReady = false;
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'img-src': ["'self'", 'data:', 'blob:', 'https://images.pexels.com'],
      },
    },
  }),
);
app.use(express.json({ limit: '32kb' }));
app.get('/favicon.ico', (_req, res, next) => {
  res.sendFile(path.join(frontendDist, 'maahins-greenloft-logo.svg'), (error) => {
    if (error) next(error);
  });
});
app.use('/media/blog-videos', express.static(blogVideoDirectory, {
  immutable: true,
  maxAge: '1y',
}));
app.use(express.static(frontendDist, { index: false, maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || !['GET', 'HEAD'].includes(req.method)) {
    return next();
  }
  res.sendFile(path.join(frontendDist, 'index.html'), (error) => {
    if (error) next(error);
  });
});
app.use((_req, res, next) => {
  if (!sessionStoreReady) {
    res.set('X-Application-Status', 'starting');
    res.set('Retry-After', '1');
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
    } else {
      product[field] = body[field] === null ? null : String(body[field]).trim();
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


const routeDependencies = {
  pool,
  crypto,
  ApiError,
  asyncRoute,
  authLimiter,
  requireAdmin,
  requiredString,
  positiveInteger,
  normalizeBoolean,
  productRow,
  orderRow,
  validateProduct,
  bcrypt,
};
registerAuthRoutes(app, routeDependencies);
registerCatalogRoutes(app, routeDependencies);
registerReviewsRoutes(app, routeDependencies);
registerCouponsRoutes(app, routeDependencies);
registerDeliveryRoutes(app, routeDependencies);
registerContentRoutes(app, routeDependencies);
registerAdminRoutes(app, routeDependencies);
registerOrdersRoutes(app, routeDependencies);

app.use((req, _res, next) => {
  if (req.path.startsWith('/api/') || !['GET', 'HEAD'].includes(req.method)) {
    return next(new ApiError(404, 'API endpoint not found.'));
  }
  next();
});
app.use((error, _req, res, _next) => {
  if (error instanceof ApiError) return res.status(error.status).json({ error: error.message });
  if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Blog videos must be 50 MB or smaller.' });
  if (typeof error.code === 'string' && error.code.startsWith('LIMIT_')) {
    return res.status(422).json({ error: 'The blog video upload is invalid or contains too many fields.' });
  }
  if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'A product with this SKU already exists.' });
  if (error instanceof SyntaxError && 'body' in error) return res.status(400).json({ error: 'A valid JSON request body is required.' });
  console.error(error);
  res.status(500).json({ error: 'The server could not complete the request.' });
});

const port = Number(process.env.PORT || 3001);
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Maahin Roots Nursery app listening on port ${port}`);
});
async function initializeSessionStore() {
  try {
    await sessionStore.onReady();
    const [columns] = await pool.query("SHOW COLUMNS FROM blogs LIKE 'video_url'");
    if (!columns.length) {
      try {
        await pool.query('ALTER TABLE blogs ADD COLUMN video_url TEXT NULL AFTER image_url');
      } catch (error) {
        if (error.code !== 'ER_DUP_FIELDNAME') throw error;
      }
    }
    sessionStoreReady = true;
  } catch (error) {
    console.error('Could not connect to MySQL or initialize the session table:', error);
    server.close();
    await pool.end();
    process.exitCode = 1;
  }
}
initializeSessionStore();
