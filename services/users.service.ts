/* ═══════════════════════════════════════════════════════════════
   USERS SERVICE — admin user management
   Backs /admin/users. Two invariants are enforced here rather than in the
   UI: the admin cannot delete their own account, and at least one active
   administrator must always remain.
   ═══════════════════════════════════════════════════════════════ */

import { tx } from '../database/pool';
import { recordAudit } from '../utils/audit';
import { badRequest, notFound } from '../utils/errors';
import { toUserAccount } from '../utils/mappers';
import { asEnum, clean } from '../utils/validation';
import type { UserAccount } from '../types';
import * as repo from '../repositories/users.repository';

const ROLES = ['user', 'admin'] as const;
const STATUSES = ['Active', 'Suspended'] as const;

type Actor = { actor: string; actorUserId: number | null };

export function asUserId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest('User identifier is invalid.');
  return id;
}

export async function list(): Promise<UserAccount[]> {
  const rows = await repo.listUsers();
  return rows.map(toUserAccount);
}

export async function update(
  actor: Actor,
  id: number,
  raw: Record<string, unknown>,
): Promise<UserAccount> {
  const username = clean(raw.username, 'Name', { min: 2, max: 80 });
  const role = asEnum(raw.role, 'Role', ROLES);
  const status = asEnum(raw.status, 'Status', STATUSES);

  const row = await tx(async (client) => {
    const existing = await repo.findUserById(id, client);
    if (!existing) throw notFound('User not found.');

    /* Do not let the last active administrator be demoted or suspended —
       that would lock everyone out of the admin panel. */
    const losingAdmin =
      existing.role === 'admin' && (role !== 'admin' || status !== 'Active');
    if (losingAdmin && (await repo.countAdmins({ activeOnly: true }, client)) <= 1) {
      throw badRequest('At least one active administrator must remain.');
    }

    const updated = await repo.updateUser(id, { username, role, status });
    if (!updated) throw notFound('User not found.');

    await recordAudit(
      {
        ...actor,
        action: `Updated user #${id} (${role}, ${status})`,
        entityType: 'user',
        entityId: id,
      },
      client,
    );
    return updated;
  });

  return toUserAccount(row);
}

export async function remove(actor: Actor, id: number): Promise<void> {
  await tx(async (client) => {
    const existing = await repo.findUserById(id, client);
    if (!existing) throw notFound('User not found.');

    if (actor.actorUserId === id) {
      throw badRequest('You cannot remove the account you are signed in with.');
    }

    if (existing.role === 'admin' && (await repo.countAdmins({}, client)) <= 1) {
      throw badRequest('At least one administrator must remain.');
    }

    /* Sessions are removed by the FK cascade; deleting explicitly here keeps
       the intent obvious. */
    await repo.deleteSessionsForUser(id);
    const deleted = await repo.deleteUser(id);
    if (!deleted) throw notFound('User not found.');

    await recordAudit(
      { ...actor, action: `Removed user #${id}`, entityType: 'user', entityId: id },
      client,
    );
  });
}
