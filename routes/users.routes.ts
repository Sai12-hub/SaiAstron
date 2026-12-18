/* ═══════════════════════════════════════════════════════════════
   USERS ROUTES (admin only)
     GET    /api/admin/users
     PATCH  /api/admin/users/:id
     DELETE /api/admin/users/:id
   ═══════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as controller from '../controllers/users.controller';

export const adminUsersRoutes = Router()
  .use(requireAdmin)
  .get('/', asyncHandler(controller.list))
  .patch('/:id', asyncHandler(controller.update))
  .delete('/:id', asyncHandler(controller.remove));
