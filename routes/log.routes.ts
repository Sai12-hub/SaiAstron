/* ═══════════════════════════════════════════════════════════════
   LOG ROUTES
     GET /api/admin/log?limit=8     admin
   ═══════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as controller from '../controllers/log.controller';

export const adminLogRoutes = Router()
  .use(requireAdmin)
  .get('/', asyncHandler(controller.list));
