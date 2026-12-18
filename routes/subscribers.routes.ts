/* ═══════════════════════════════════════════════════════════════
   SUBSCRIBERS ROUTES
     POST   /api/subscribers            public
     GET    /api/admin/subscribers      admin
     DELETE /api/admin/subscribers/:id  admin
   ═══════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as controller from '../controllers/subscribers.controller';

export const subscribersRoutes = Router().post('/', asyncHandler(controller.subscribe));

export const adminSubscribersRoutes = Router()
  .use(requireAdmin)
  .get('/', asyncHandler(controller.list))
  .delete('/:id', asyncHandler(controller.remove));
