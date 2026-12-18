/* ═══════════════════════════════════════════════════════════════
   SETTINGS SERVICE
   Composes the five stored groups back into the exact SiteSettings shape
   the frontend already expects, so no page had to change.
   Backs: the homepage counters, contact page details, contact form topics
   and the availability badge, plus /admin/site-content.
   ═══════════════════════════════════════════════════════════════ */

import { tx } from '../database/pool';
import { recordAudit } from '../utils/audit';
import { badRequest } from '../utils/errors';
import { clean } from '../utils/validation';
import type { ContactDetail, Counter, SiteSettings } from '../types';
import * as repo from '../repositories/settings.repository';

type Actor = { actor: string; actorUserId: number | null };

const COUNTER_COUNT = 4;
const MAX_TOPICS = 12;

function asCounterList(value: unknown): Counter[] {
  if (!Array.isArray(value)) throw badRequest('Provide the homepage counters as a list.');
  if (value.length !== COUNTER_COUNT) {
    throw badRequest(`Provide exactly ${COUNTER_COUNT} counters.`);
  }
  return value.map((item, index) => {
    const entry = (item ?? {}) as Record<string, unknown>;
    return {
      label: clean(entry.label, `Counter ${index + 1} label`, { min: 2, max: 60 }),
      value: clean(entry.value, `Counter ${index + 1} value`, { min: 1, max: 12 }),
    };
  });
}

function asDetailList(value: unknown): ContactDetail[] {
  if (!Array.isArray(value)) throw badRequest('Provide the contact details as a list.');
  if (value.length === 0) throw badRequest('Keep at least one contact detail.');
  return value.map((item, index) => {
    const entry = (item ?? {}) as Record<string, unknown>;
    return {
      label: clean(entry.label, `Detail ${index + 1} label`, { min: 2, max: 60 }),
      value: clean(entry.value, `Detail ${index + 1} value`, { min: 2, max: 160 }),
    };
  });
}

function asTopicList(value: unknown): string[] {
  if (!Array.isArray(value)) throw badRequest('Provide the contact topics as a list.');
  const topics = value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
  if (topics.length === 0) throw badRequest('Keep at least one contact topic.');
  return topics.slice(0, MAX_TOPICS);
}

function asContactMeta(value: unknown): SiteSettings['contactMeta'] {
  const entry = (value ?? {}) as Record<string, unknown>;
  return {
    email: clean(entry.email, 'Contact email', { min: 3, max: 120 }),
    phone: clean(entry.phone, 'Contact phone', { min: 3, max: 40 }),
    hours: clean(entry.hours, 'Working hours', { min: 2, max: 80 }),
    address: clean(entry.address, 'Address', { min: 2, max: 160 }),
  };
}

/* ── Read ── */

export async function get(): Promise<SiteSettings> {
  const stored = await repo.readAll();

  return {
    counters: Array.isArray(stored.counters) ? (stored.counters as Counter[]) : [],
    contactDetails: Array.isArray(stored.contact_details)
      ? (stored.contact_details as ContactDetail[])
      : [],
    contactTopics: Array.isArray(stored.contact_topics) ? (stored.contact_topics as string[]) : [],
    contactMeta:
      stored.contact_meta && typeof stored.contact_meta === 'object'
        ? (stored.contact_meta as SiteSettings['contactMeta'])
        : { email: '', phone: '', hours: '', address: '' },
    availability: typeof stored.availability === 'string' ? stored.availability : '',
  };
}

/* ── Write ── */

export async function update(actor: Actor, raw: Record<string, unknown>): Promise<SiteSettings> {
  const updates: { key: string; value: unknown }[] = [];

  if (raw.counters !== undefined) updates.push({ key: 'counters', value: asCounterList(raw.counters) });
  if (raw.contactDetails !== undefined) {
    updates.push({ key: 'contact_details', value: asDetailList(raw.contactDetails) });
  }
  if (raw.contactTopics !== undefined) {
    updates.push({ key: 'contact_topics', value: asTopicList(raw.contactTopics) });
  }
  if (raw.contactMeta !== undefined) {
    updates.push({ key: 'contact_meta', value: asContactMeta(raw.contactMeta) });
  }
  if (raw.availability !== undefined) {
    updates.push({
      key: 'availability',
      value: clean(raw.availability, 'Availability', { min: 3, max: 80 }),
    });
  }

  if (updates.length === 0) throw badRequest('Nothing to update.');

  /* All groups commit together, so the public site can never render half of
     one edit and half of the previous state. */
  await tx(async (client) => {
    for (const update of updates) {
      await repo.upsert(update.key, update.value, actor.actorUserId, client);
    }
    await recordAudit(
      {
        ...actor,
        action: `Updated site settings (${updates.map((u) => u.key).join(', ')})`,
        entityType: 'site_settings',
      },
      client,
    );
  });

  return get();
}
