import { Router } from 'express';
import { createOrUpdateCashier } from '../controllers/cashiers.controller.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { cashierSchema } from '../validators/schemas.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.post('/cashiers', requireAuth, requireAdmin, validate(cashierSchema), asyncRoute(createOrUpdateCashier));

export default router;
