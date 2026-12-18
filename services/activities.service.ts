/* ═══════════════════════════════════════════════════════════════
   ACTIVITIES SERVICE
   Activities plus the admin-managed category list that used to be a
   hardcoded TypeScript union.
   ═══════════════════════════════════════════════════════════════ */

import { tx } from '../database/pool';
import { recordAudit } from '../utils/audit';
import { badRequest, conflict, notFound } from '../utils/errors';
import { toActivity, toActivityCategory } from '../utils/mappers';
import { asDate, asEnum, clean, optional } from '../utils/validation';
import type { Activity, ActivityCategoryRecord } from '../types';
import * as repo from '../repositories/activities.repository';

const STATUSES = ['Upcoming', 'Draft', 'Completed'] as const;

type Actor = { actor: string; actorUserId: number | null };

export function asActivityId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest('Activity identifier is invalid.');
  return id;
}

export function asCategoryId(value: unknown): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw badRequest('Category identifier is invalid.');
  return id;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/* The admin editor used to send a category NAME from a hardcoded list. Accept
   either an explicit categoryId (preferred, and what the updated editor sends)
   or a name that must already exist. */
async function resolveCategoryId(raw: Record<string, unknown>): Promise<number> {
  if (raw.categoryId !== undefined && raw.categoryId !== null && raw.categoryId !== '') {
    const id = Number(raw.categoryId);
    if (!Number.isInteger(id) || id < 1) throw badRequest('Choose a valid category.');
    const found = await repo.findCategoryById(id);
    if (!found) throw badRequest('That category no longer exists.');
    return id;
  }

  const name = clean(raw.category, 'Category', { min: 2, max: 60 });
  const found = await repo.findCategoryByName(name);
  if (!found) {
    const allowed = (await repo.listCategories()).map((row) => String(row.name));
    throw badRequest(`"${name}" is not a category. Choose one of: ${allowed.join(', ')}.`);
  }
  return Number(found.id);
}

/* ── Activities ── */

export async function list(options: { publishedOnly: boolean; search?: string }): Promise<Activity[]> {
  const rows = await repo.listActivities(options);
  return rows.map(toActivity);
}

export async function get(id: number): Promise<Activity> {
  const row = await repo.findActivityById(id);
  if (!row) throw notFound('Activity not found.');
  return toActivity(row);
}

export async function save(
  actor: Actor,
  raw: Record<string, unknown>,
  id?: number,
): Promise<Activity> {
  const title = clean(raw.title, 'Title', { min: 3, max: 120 });
  const description = clean(raw.description, 'Description', { min: 10, max: 2000 });
  const date = asDate(raw.date, 'Date');
  const location = clean(raw.location, 'Location', { min: 2, max: 120 });
  const status = asEnum(raw.status, 'Status', STATUSES);
  const categoryId = await resolveCategoryId(raw);
  const imageName = optional(raw.imageName, 900000) ?? 'activity-image.jpg';

  const input = { title, description, date, location, status, categoryId, imageName };

  const row = await tx(async (client) => {
    if (id) {
      const existing = await repo.findActivityById(id, client);
      if (!existing) throw notFound('Activity not found.');
      const updated = await repo.updateActivity(id, input);
      if (!updated) throw notFound('Activity not found.');
      await recordAudit(
        { ...actor, action: `Updated activity "${title}"`, entityType: 'activity', entityId: id },
        client,
      );
      return updated;
    }
    const created = await repo.insertActivity(input);
    await recordAudit(
      {
        ...actor, action: `Created activity "${title}"`,
        entityType: 'activity', entityId: created.id as number,
      },
      client,
    );
    return created;
  });

  return toActivity(row);
}

export async function remove(actor: Actor, id: number): Promise<void> {
  await tx(async (client) => {
    const existing = await repo.findActivityById(id, client);
    if (!existing) throw notFound('Activity not found.');
    await client.query('DELETE FROM activities WHERE id = $1', [id]);
    await recordAudit(
      {
        ...actor,
        action: `Deleted activity "${String(existing.title)}"`,
        entityType: 'activity',
        entityId: id,
      },
      client,
    );
  });
}

/* ── Categories ── */

export async function listCategories(): Promise<ActivityCategoryRecord[]> {
  const rows = await repo.listCategories();
  return rows.map(toActivityCategory);
}

export async function createCategory(
  actor: Actor,
  raw: Record<string, unknown>,
): Promise<ActivityCategoryRecord> {
  const name = clean(raw.name, 'Category name', { min: 2, max: 60 });
  const slug = optional(raw.slug, 60) ?? slugify(name);
  const sortOrder = Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : 0;

  if (await repo.findCategoryByName(name)) throw conflict(`"${name}" already exists.`);

  const row = await tx(async (client) => {
    const created = await repo.insertCategory({ name, slug: slug || slugify(name), sortOrder });
    await recordAudit(
      {
        ...actor, action: `Created activity category "${name}"`,
        entityType: 'activity_category', entityId: created.id as number,
      },
      client,
    );
    return created;
  });

  return toActivityCategory(row);
}

export async function updateCategory(
  actor: Actor,
  id: number,
  raw: Record<string, unknown>,
): Promise<ActivityCategoryRecord> {
  const name = clean(raw.name, 'Category name', { min: 2, max: 60 });
  const slug = optional(raw.slug, 60) ?? slugify(name);
  const sortOrder = Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : 0;

  const row = await tx(async (client) => {
    const existing = await repo.findCategoryById(id);
    if (!existing) throw notFound('Category not found.');
    const updated = await repo.updateCategory(id, { name, slug: slug || slugify(name), sortOrder });
    if (!updated) throw notFound('Category not found.');
    await recordAudit(
      {
        ...actor, action: `Updated activity category "${name}"`,
        entityType: 'activity_category', entityId: id,
      },
      client,
    );
    return updated;
  });

  return toActivityCategory(row);
}

export async function removeCategory(actor: Actor, id: number): Promise<void> {
  const existing = await repo.findCategoryById(id);
  if (!existing) throw notFound('Category not found.');

  /* The foreign key is ON DELETE RESTRICT, so give the admin an actionable
     message instead of a raw constraint error. */
  const inUse = await repo.countActivitiesForCategory(id);
  if (inUse > 0) {
    throw conflict(
      `"${String(existing.name)}" is used by ${inUse} ${inUse === 1 ? 'activity' : 'activities'}. ` +
        'Reassign or delete those first.',
    );
  }

  await tx(async (client) => {
    await client.query('DELETE FROM activity_categories WHERE id = $1', [id]);
    await recordAudit(
      {
        ...actor, action: `Deleted activity category "${String(existing.name)}"`,
        entityType: 'activity_category', entityId: id,
      },
      client,
    );
  });
}
