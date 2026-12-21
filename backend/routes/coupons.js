import express from 'express';
import { createCouponsController } from '../controllers/coupons.controller.js';

export default function registerCouponsRoutes(app, dependencies) {
  const { pool, asyncRoute, requireAdmin } = dependencies;
  const controller = createCouponsController(pool);
  const router = express.Router();

  router.get('/api/admin/coupons', requireAdmin, asyncRoute(controller.listAdmin));
  router.post('/api/admin/coupons', requireAdmin, asyncRoute(controller.createAdmin));
  router.patch('/api/admin/coupons/:id', requireAdmin, asyncRoute(controller.updateAdmin));
  router.delete('/api/admin/coupons/:id', requireAdmin, asyncRoute(controller.deleteAdmin));
  router.post('/api/coupons/validate', asyncRoute(controller.validate));

  app.use(router);
}
