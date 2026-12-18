/* ═══════════════════════════════════════════════════════════════
   JOBS ROUTES
     GET    /api/jobs            public   (Published only)
     GET    /api/jobs/:id        public   (Published only)
     POST   /api/admin/jobs      admin
     PUT    /api/admin/jobs/:id  admin
     DELETE /api/admin/jobs/:id  admin
   ═══════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as controller from '../controllers/jobs.controller';

export const jobsRoutes = Router()
  .get('/', asyncHandler(controller.list))
  .get('/:id', asyncHandler(controller.get));

export const adminJobsRoutes = Router()
  .post('/', requireAdmin, asyncHandler(controller.create))
  .put('/:id', requireAdmin, asyncHandler(controller.update))
  .delete('/:id', requireAdmin, asyncHandler(controller.remove));

