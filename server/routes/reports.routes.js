import { Router } from 'express';
import { exportReportData } from '../controllers/reports.controller.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.get('/reports/export-data', requireAuth, requireAdmin, asyncRoute(exportReportData));

export default router;
