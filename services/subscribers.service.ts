/* ═══════════════════════════════════════════════════════════════
   SUBSCRIBERS SERVICE
   Backs the footer newsletter form and /admin/subscribers.
   ═══════════════════════════════════════════════════════════════ */

import { recordAudit } from '../utils/audit';
import { badRequest, notFound } from '../utils/errors';
import { toSubscriber } from '../utils/mappers';
import { asEmail } from '../utils/validation';
import type { Subscriber } from '../types';
import * as repo from '../repositories/subscribers.repository';

type Actor = { actor: string; actorUserId: number | null };

export function asSubscriberId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest('Subscriber identifier is invalid.');
  return id;
}

/** Idempotent by design: subscribing twice is not an error, it just reports it. */
export async function subscribe(rawEmail: unknown): Promise<{ already: boolean }> {
  const email = asEmail(rawEmail, 'Email');

  const existing = await repo.findByEmail(email);
  if (existing) return { already: true };

  await repo.insertSubscriber(email);
  await recordAudit({
    actor: email,
    actorUserId: null,
    action: 'Added a newsletter subscriber',
    entityType: 'subscriber',
  });

  return { already: false };
}

export async function list(): Promise<Subscriber[]> {
  const rows = await repo.listSubscribers();
  return rows.map(toSubscriber);
}

export async function remove(actor: Actor, id: number): Promise<void> {
  const deleted = await repo.deleteSubscriber(id);
  if (!deleted) throw notFound('Subscriber not found.');
  await recordAudit({
    ...actor,
    action: `Removed subscriber #${id}`,
    entityType: 'subscriber',
    entityId: id,
  });
}
