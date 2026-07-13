import { Router } from 'express';
import { adminLogin, cashierLogin, logout, me } from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { adminLoginSchema, cashierLoginSchema } from '../validators/schemas.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.post('/auth/admin', validate(adminLoginSchema), asyncRoute(adminLogin));
router.post('/auth/cashier', validate(cashierLoginSchema), asyncRoute(cashierLogin));
router.get('/auth/me', asyncRoute(me));
router.post('/auth/logout', asyncRoute(logout));

export default router;
