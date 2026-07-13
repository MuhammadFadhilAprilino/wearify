import { Router } from 'express';
import { completeOpname } from '../controllers/opname.controller.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { opnameSchema } from '../validators/schemas.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.post('/stock-opnames', requireAuth, requireAdmin, validate(opnameSchema), asyncRoute(completeOpname));

export default router;
