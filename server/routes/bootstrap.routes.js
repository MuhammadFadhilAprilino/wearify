import { Router } from 'express';
import { bootstrap, health } from '../controllers/bootstrap.controller.js';
import { asyncRoute } from './asyncRoute.js';

const router = Router();

router.get('/health', asyncRoute(health));
router.get('/bootstrap', asyncRoute(bootstrap));

export default router;
