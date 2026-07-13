import { Router } from 'express';
import { updateSettings } from '../controllers/settings.controller.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { settingsSchema } from '../validators/schemas.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.put('/settings', requireAuth, requireAdmin, validate(settingsSchema), asyncRoute(updateSettings));

export default router;
