import { Router } from 'express';
import { createStockIn } from '../controllers/stockIn.controller.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { stockInSchema } from '../validators/schemas.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.post('/stock-in', requireAuth, requireAdmin, validate(stockInSchema), asyncRoute(createStockIn));

export default router;
