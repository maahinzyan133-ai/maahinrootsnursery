import crypto from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import express from 'express';
import helmet from 'helmet';
import { config } from './config/env.js';
import ApiError from './errors/ApiError.js';
import asyncRoute from './middleware/async-route.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { createReadinessMiddleware } from './middleware/readiness.js';
import { authLimiter } from './middleware/security.js';
import { requireAdmin } from './middleware/auth.js';
import { normalizeBoolean, positiveInteger, requiredString, validateProduct } from './utils/validation.js';
import { orderRow, productRow } from './utils/row-mappers.js';
import registerAuthRoutes from './routes/auth.js';
import registerCatalogRoutes from './routes/catalog.js';
import registerReviewsRoutes from './routes/reviews.js';
import registerCouponsRoutes from './routes/coupons.js';
import registerDeliveryRoutes from './routes/delivery.js';
import registerContentRoutes from './routes/content.js';
import registerAdminRoutes from './routes/admin.js';
import registerOrdersRoutes from './routes/orders.js';
import createHealthRouter from './routes/health.js';
import { buildSitemapXml } from './utils/sitemap.js';

const frontendDist = fileURLToPath(new URL('../frontend/dist/', import.meta.url));
const blogVideoDirectory = fileURLToPath(new URL('./uploads/blog-videos/', import.meta.url));
const frontendRoutes = new Set([
  '/',
  '/about',
  '/admin',
  '/blog',
  '/contact',
  '/orders',
  '/plant-care',
  '/privacy',
  '/returns',
  '/shipping',
  '/shop',
  '/terms',
  '/wishlist',
]);

export function createApp({ pool, getReady, getSessionMiddleware }) {
  mkdirSync(blogVideoDirectory, { recursive: true });

  const app = express();
  if (config.nodeEnv === 'production') app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'img-src': ["'self'", 'data:', 'blob:', 'https://images.pexels.com', 'https://images.unsplash.com'],
      },
    },
  }));
  app.use(express.json({ limit: '32kb' }));
  app.use(createHealthRouter(getReady));
  app.get('/favicon.ico', (_req, res, next) => {
    res.sendFile(path.join(frontendDist, 'maahin-roots-nursery-badge.png'), (error) => {
      if (error) next(error);
    });
  });
  app.get('/sitemap.xml', asyncRoute(async (_req, res) => {
    if (!getReady()) {
      res.set('Retry-After', '1');
      return res.status(503).type('text/plain').send('The application is starting up.');
    }
    const [products] = await pool.query('SELECT id FROM products WHERE is_active = 1 AND stock > 0 ORDER BY id');
    res.type('application/xml').send(buildSitemapXml(products.map((product) => product.id)));
  }));
  app.use((req, res, next) => {
    if (req.path !== '/') return next();

    res.set('Link', '</llms.txt>; rel="alternate"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown"');
    const accept = req.get('accept') || '';
    if (accept.toLowerCase().includes('text/markdown') && req.accepts('text/markdown')) {
      res.type('text/markdown');
      return res.sendFile(path.join(frontendDist, 'index.md'), (error) => {
        if (error) next(error);
      });
    }
    next();
  });
  app.use('/media/blog-videos', express.static(blogVideoDirectory, {
    immutable: true,
    maxAge: '1y',
  }));
  app.use(express.static(frontendDist, {
    index: false,
    maxAge: config.nodeEnv === 'production' ? '1h' : 0,
  }));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/') || !['GET', 'HEAD'].includes(req.method)) return next();
    if (!frontendRoutes.has(req.path) && !/^\/blog\/[^/]+$/.test(req.path)) {
      return res.status(404).type('text/plain').send('Not found');
    }
    res.sendFile(path.join(frontendDist, 'index.html'), (error) => {
      if (error) next(error);
    });
  });

  app.use(createReadinessMiddleware(getReady));
  app.use((req, res, next) => {
    if (!req.path.startsWith('/api/')) return next();
    const middleware = getSessionMiddleware();
    if (!middleware) {
      return res.status(503).json({ error: 'The application is starting up.' });
    }
    middleware(req, res, next);
  });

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
    config,
  };
  registerAuthRoutes(app, routeDependencies);
  registerCatalogRoutes(app, routeDependencies);
  registerReviewsRoutes(app, routeDependencies);
  registerCouponsRoutes(app, routeDependencies);
  registerDeliveryRoutes(app, routeDependencies);
  registerContentRoutes(app, routeDependencies);
  registerAdminRoutes(app, routeDependencies);
  registerOrdersRoutes(app, routeDependencies);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
