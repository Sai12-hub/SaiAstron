/* ═══════════════════════════════════════════════════════════════
   MESSAGES SERVICE
   Contact-form intake plus the admin inbox (read / reply / delete).
   ═══════════════════════════════════════════════════════════════ */

import { tx } from '../database/pool';
import { recordAudit } from '../utils/audit';
import { badRequest, notFound } from '../utils/errors';
import { toContactMessage } from '../utils/mappers';
import { asEmail, asEnum, clean, optional } from '../utils/validation';
import type { ContactMessage } from '../types';
import * as repo from '../repositories/messages.repository';

const SOURCES = ['contact', 'inquiry'] as const;

type Actor = { actor: string; actorUserId: number | null };

export function asMessageId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest('Message identifier is invalid.');
  return id;
}

/* ── Public intake ── */

export async function create(raw: Record<string, unknown>): Promise<ContactMessage | null> {
  /* Honeypot: a hidden field only a bot would fill. Return a normal-looking
     success without storing anything, so the bot learns nothing. */
  if (optional(raw.website, 200)) return null;

  const name = clean(raw.name, 'Full name', { min: 2, max: 120 });
  const email = asEmail(raw.email, 'Work email');
  const subject = clean(raw.subject ?? raw.topic ?? 'General enquiry', 'Subject', {
    min: 3,
    max: 200,
  });
  const message = clean(raw.message, 'Message', { min: 15, max: 4000 });
  const source = asEnum(raw.source ?? 'contact', 'Source', SOURCES);

  const row = await tx(async (client) => {
    const created = await repo.insertMessage({
      name, email, subject, message, source,
      phone: optional(raw.phone, 40) ?? '',
      company: optional(raw.company, 120),
      topic: optional(raw.topic, 120),
    });
    await recordAudit(
      {
        actor: email,
        actorUserId: null,
        action: `Sent a contact message (${String(created.id)})`,
        entityType: 'message',
        entityId: created.id as number,
      },
      client,
    );
    return created;
  });

  return toContactMessage(row);
}

/* ── Admin inbox ── */

export async function list(): Promise<ContactMessage[]> {
  const rows = await repo.listMessages();
  return rows.map(toContactMessage);
}

export async function get(id: number): Promise<ContactMessage> {
  const row = await repo.findMessageById(id);
  if (!row) throw notFound('Message not found.');
  return toContactMessage(row);
}

export async function markRead(actor: Actor, id: number): Promise<ContactMessage> {
  const row = await repo.markRead(id);
  if (!row) throw notFound('Message not found.');
  await recordAudit(
    { ...actor, action: `Marked message #${id} as read`, entityType: 'message', entityId: id },
  );
  return toContactMessage(row);
}

export async function reply(
  actor: Actor,
  id: number,
  rawReply: unknown,
): Promise<ContactMessage> {
  const replyText = clean(rawReply, 'Reply', { min: 2, max: 4000 });

  const row = await tx(async (client) => {
    const existing = await repo.findMessageById(id, client);
    if (!existing) throw notFound('Message not found.');
    const updated = await repo.saveReply(id, replyText);
    if (!updated) throw notFound('Message not found.');
    await recordAudit(
      { ...actor, action: `Replied to message #${id}`, entityType: 'message', entityId: id },
      client,
    );
    return updated;
  });

  return toContactMessage(row);
}

export async function remove(actor: Actor, id: number): Promise<void> {
  await tx(async (client) => {
    const existing = await repo.findMessageById(id, client);
    if (!existing) throw notFound('Message not found.');
    await client.query('DELETE FROM contact_messages WHERE id = $1', [id]);
    await recordAudit(
      { ...actor, action: `Deleted message #${id}`, entityType: 'message', entityId: id },
      client,
    );
  });
}

export async function unreadCount(): Promise<number> {
  return repo.countUnread();
}
