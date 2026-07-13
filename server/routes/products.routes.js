import { Router } from 'express';
import { createOrUpdateProduct, toggleProductStatus } from '../controllers/products.controller.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { productSchema } from '../validators/schemas.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.post('/products', requireAuth, requireAdmin, validate(productSchema), asyncRoute(createOrUpdateProduct));
router.patch('/products/:id/toggle', requireAuth, requireAdmin, asyncRoute(toggleProductStatus));

export default router;
