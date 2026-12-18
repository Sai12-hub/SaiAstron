/* ═══════════════════════════════════════════════════════════════
   APPLICATIONS ROUTES
     POST   /api/applications                        public
     GET    /api/applications/status/:reference      public (own record only)
     GET    /api/admin/applications                  admin
     GET    /api/admin/applications/:id              admin
     GET    /api/admin/applications/:id/history      admin
     PATCH  /api/admin/applications/:id/status       admin
     DELETE /api/admin/applications/:id              admin
   ═══════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as controller from '../controllers/applications.controller';

export const applicationsRoutes = Router()
  .post('/', asyncHandler(controller.create))
  .get('/status/:reference', asyncHandler(controller.statusByReference));

export const adminApplicationsRoutes = Router()
  .use(requireAdmin)
  .get('/', asyncHandler(controller.list))
  .get('/:id', asyncHandler(controller.get))
  .get('/:id/history', asyncHandler(controller.history))
  .patch('/:id/status', asyncHandler(controller.updateStatus))
  .delete('/:id', asyncHandler(controller.remove));
