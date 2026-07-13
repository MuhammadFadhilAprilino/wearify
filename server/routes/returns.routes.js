import { Router } from 'express';
import { createReturn } from '../controllers/returns.controller.js';
import { requireActiveCashier } from '../middleware/requireActiveCashier.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { returnSchema } from '../validators/schemas.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.post('/returns', requireAuth, requireActiveCashier, validate(returnSchema), asyncRoute(createReturn));

export default router;
