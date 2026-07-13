import { Router } from 'express';
import { createOrUpdateCategory, toggleCategoryStatus } from '../controllers/categories.controller.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { categorySchema } from '../validators/schemas.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.post('/categories', requireAuth, requireAdmin, validate(categorySchema), asyncRoute(createOrUpdateCategory));
router.patch('/categories/:id/toggle', requireAuth, requireAdmin, asyncRoute(toggleCategoryStatus));

export default router;
