/* ═══════════════════════════════════════════════════════════════
   ROUTES — top-level index (PUBLIC WEBSITE API)
   One router per feature. Every path here matches an endpoint the
   website calls in src/server/client.ts — change both together.

   The admin panel and every /api/admin/* endpoint moved to their own
   project: code/admin-backend (port 4100), used by
   code/admin-frontend (port 5174). This API serves the public site only.
   ═══════════════════════════════════════════════════════════════ */

import { Router } from 'express';
import { authRoutes } from './auth.routes';
import { activityCategoriesRoutes, activitiesRoutes } from './activities.routes';
import { applicationsRoutes } from './applications.routes';
import { jobsRoutes } from './jobs.routes';
import { messagesRoutes } from './messages.routes';
import { settingsRoutes } from './settings.routes';
import { subscribersRoutes } from './subscribers.routes';

export const apiRoutes = Router();

apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/jobs', jobsRoutes);
apiRoutes.use('/applications', applicationsRoutes);
apiRoutes.use('/messages', messagesRoutes);
apiRoutes.use('/activities', activitiesRoutes);
apiRoutes.use('/activity-categories', activityCategoriesRoutes);
apiRoutes.use('/settings', settingsRoutes);
apiRoutes.use('/subscribers', subscribersRoutes);
