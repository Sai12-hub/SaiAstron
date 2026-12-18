/* ═══════════════════════════════════════════════════════════════
   MESSAGES ROUTES
     POST   /api/messages                     public
     GET    /api/admin/messages               admin
     GET    /api/admin/messages/:id           admin
     PATCH  /api/admin/messages/:id/read      admin
     POST   /api/admin/messages/:id/reply     admin
     DELETE /api/admin/messages/:id           admin
   ═══════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as controller from '../controllers/messages.controller';

export const messagesRoutes = Router().post('/', asyncHandler(controller.create));

export const adminMessagesRoutes = Router()
  .use(requireAdmin)
  .get('/', asyncHandler(controller.list))
  .get('/:id', asyncHandler(controller.get))
  .patch('/:id/read', asyncHandler(controller.markRead))
  .post('/:id/reply', asyncHandler(controller.reply))
  .delete('/:id', asyncHandler(controller.remove));
