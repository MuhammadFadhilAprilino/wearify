import { Router } from 'express';
import { downloadDatabaseBackup } from '../controllers/backup.controller.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.get('/backup/database', requireAuth, requireAdmin, asyncRoute(downloadDatabaseBackup));

export default router;
