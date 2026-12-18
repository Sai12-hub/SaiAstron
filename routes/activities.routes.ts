/* ═══════════════════════════════════════════════════════════════
   ACTIVITIES ROUTES
     GET    /api/activities                        public (no drafts)
     GET    /api/activities/:id                    public
     GET    /api/activity-categories               public
     POST   /api/admin/activities                  admin
     PUT    /api/admin/activities/:id              admin
     DELETE /api/admin/activities/:id              admin
     POST   /api/admin/activity-categories         admin
     PUT    /api/admin/activity-categories/:id     admin
     DELETE /api/admin/activity-categories/:id     admin
   ═══════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import { requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';
import * as controller from '../controllers/activities.controller';

export const activitiesRoutes = Router()
  .get('/', asyncHandler(controller.list))
  .get('/:id', asyncHandler(controller.get));

/* Public: the admin editor's category dropdown is sourced from here, so the
   list is no longer hardcoded in the frontend. */
export const activityCategoriesRoutes = Router().get(
  '/',
  asyncHandler(controller.listCategories),
);

export const adminActivitiesRoutes = Router()
  .use(requireAdmin)
  .post('/', asyncHandler(controller.create))
  .put('/:id', asyncHandler(controller.update))
  .delete('/:id', asyncHandler(controller.remove));

export const adminActivityCategoriesRoutes = Router()
  .use(requireAdmin)
  .post('/', asyncHandler(controller.createCategory))
  .put('/:id', asyncHandler(controller.updateCategory))
  .delete('/:id', asyncHandler(controller.removeCategory));
