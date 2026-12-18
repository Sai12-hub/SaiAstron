/* ═══════════════════════════════════════════════════════════════
   SETTINGS ROUTES
     GET /api/settings             public (counters, contact details, topics)
     PUT /api/admin/settings       admin
   ═══════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as controller from '../controllers/settings.controller';

export const settingsRoutes = Router().get('/', asyncHandler(controller.get));

export const adminSettingsRoutes = Router()
  .use(requireAdmin)
  .put('/', asyncHandler(controller.update));
