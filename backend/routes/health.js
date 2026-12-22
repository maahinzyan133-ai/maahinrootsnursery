import express from 'express';
import { createHealthController } from '../controllers/health.controller.js';

export default function createHealthRouter(getReady) {
  const router = express.Router();
  router.get('/health', createHealthController(getReady));
  return router;
}
