import { Router } from 'express';
import authRoutes from './auth.routes.js';
import backupRoutes from './backup.routes.js';
import bootstrapRoutes from './bootstrap.routes.js';
import cashiersRoutes from './cashiers.routes.js';
import categoriesRoutes from './categories.routes.js';
import opnameRoutes from './opname.routes.js';
import productsRoutes from './products.routes.js';
import reportsRoutes from './reports.routes.js';
import returnsRoutes from './returns.routes.js';
import settingsRoutes from './settings.routes.js';
import stockInRoutes from './stockIn.routes.js';
import transactionsRoutes from './transactions.routes.js';

const router = Router();

router.use(bootstrapRoutes);
router.use(authRoutes);
router.use(backupRoutes);
router.use(productsRoutes);
router.use(categoriesRoutes);
router.use(stockInRoutes);
router.use(opnameRoutes);
router.use(transactionsRoutes);
router.use(returnsRoutes);
router.use(reportsRoutes);
router.use(settingsRoutes);
router.use(cashiersRoutes);

export default router;
