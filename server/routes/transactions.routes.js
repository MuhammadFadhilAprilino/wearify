import { Router } from 'express';
import { createTransaction, voidTransactionById } from '../controllers/transactions.controller.js';
import { requireActiveCashier } from '../middleware/requireActiveCashier.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { transactionSchema, voidTransactionSchema } from '../validators/schemas.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.post('/transactions', requireAuth, requireActiveCashier, validate(transactionSchema), asyncRoute(createTransaction));
router.patch('/transactions/:id/void', requireAuth, requireActiveCashier, validate(voidTransactionSchema), asyncRoute(voidTransactionById));

export default router;
