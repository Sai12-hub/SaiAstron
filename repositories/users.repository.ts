/* ═══════════════════════════════════════════════════════════════
   USERS REPOSITORY
   The SQL for users already lives in modules/auth/auth.repository.ts and is
   shared rather than duplicated — auth owns the table because it is the only
   module that needs the password hash. This module re-exports exactly the
   operations admin user management needs, so the dependency is explicit and
   there is still one place that knows the `users` columns.
   ═══════════════════════════════════════════════════════════════ */

export {
  countAdmins,
  deleteUser,
  deleteSessionsForUser,
  findUserById,
  listUsers,
  updateUser,
} from './auth.repository';

/** The row shape, re-exported from the shared mappers. */
export type { UserRow } from '../utils/mappers';
