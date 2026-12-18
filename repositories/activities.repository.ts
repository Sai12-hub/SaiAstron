/* ═══════════════════════════════════════════════════════════════
   ACTIVITIES REPOSITORY
   ═══════════════════════════════════════════════════════════════ */

import type { PoolClient } from 'pg';
import { one, query } from '../database/pool';

type Executor = PoolClient | null;

const COLUMNS = `
  a.id, a.title, a.description, a.activity_date, a.location, a.image_name,
  a.status, a.category_id, c.name AS category_name, c.slug AS category_slug
`;

export type ActivityRecord = Record<string, unknown>;

export async function listActivities(
  options: { publishedOnly?: boolean; search?: string } = {},
): Promise<ActivityRecord[]> {
  const where: string[] = [];
  const params: unknown[] = [];

  /* Draft activities are not for public eyes. */
  if (options.publishedOnly) where.push("a.status <> 'Draft'");

  if (options.search) {
    params.push(`%${options.search}%`);
    const i = params.length;
    where.push(`(a.title ILIKE $${i} OR a.location ILIKE $${i})`);
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  return query<ActivityRecord>(
    `SELECT ${COLUMNS}
       FROM activities a
       JOIN activity_categories c ON c.id = a.category_id
       ${clause}
      ORDER BY a.activity_date DESC, a.id DESC`,
    params,
  );
}

export async function findActivityById(
  id: number,
  client: Executor = null,
): Promise<ActivityRecord | null> {
  const text = `SELECT ${COLUMNS}
                  FROM activities a
                  JOIN activity_categories c ON c.id = a.category_id
                 WHERE a.id = $1`;
  if (client) {
    const result = await client.query<ActivityRecord>(text, [id]);
    return result.rows[0] ?? null;
  }
  return one<ActivityRecord>(text, [id]);
}

export async function insertActivity(input: Record<string, unknown>): Promise<ActivityRecord> {
  const row = await one<{ id: number }>(
    `INSERT INTO activities (title, description, activity_date, location, image_name, status, category_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id`,
    [
      input.title, input.description, input.date, input.location,
      input.imageName ?? 'activity-image.jpg', input.status, input.categoryId,
    ],
  );
  if (!row) throw new Error('Failed to create the activity.');
  const created = await findActivityById(row.id);
  if (!created) throw new Error('Failed to read back the new activity.');
  return created;
}

export async function updateActivity(
  id: number,
  input: Record<string, unknown>,
): Promise<ActivityRecord | null> {
  const rows = await query<{ id: number }>(
    `UPDATE activities SET
       title = $2, description = $3, activity_date = $4, location = $5,
       image_name = $6, status = $7, category_id = $8, updated_at = now()
     WHERE id = $1
     RETURNING id`,
    [
      id, input.title, input.description, input.date, input.location,
      input.imageName ?? 'activity-image.jpg', input.status, input.categoryId,
    ],
  );
  if (rows.length === 0) return null;
  return findActivityById(id);
}

export async function deleteActivity(id: number): Promise<boolean> {
  const rows = await query('DELETE FROM activities WHERE id = $1 RETURNING id', [id]);
  return rows.length > 0;
}

/* ── Categories ── */

export async function listCategories(): Promise<Record<string, unknown>[]> {
  return query('SELECT id, name, slug, sort_order FROM activity_categories ORDER BY sort_order, name');
}

export async function findCategoryById(id: number): Promise<Record<string, unknown> | null> {
  return one('SELECT id, name, slug, sort_order FROM activity_categories WHERE id = $1', [id]);
}

export async function findCategoryByName(name: string): Promise<Record<string, unknown> | null> {
  return one('SELECT id, name, slug, sort_order FROM activity_categories WHERE lower(name) = lower($1)', [
    name,
  ]);
}

export async function insertCategory(input: {
  name: string;
  slug: string;
  sortOrder: number;
}): Promise<Record<string, unknown>> {
  const row = await one<Record<string, unknown>>(
    `INSERT INTO activity_categories (name, slug, sort_order)
     VALUES ($1, $2, $3)
     RETURNING id, name, slug, sort_order`,
    [input.name, input.slug, input.sortOrder],
  );
  if (!row) throw new Error('Failed to create the category.');
  return row;
}

export async function updateCategory(
  id: number,
  input: { name: string; slug: string; sortOrder: number },
): Promise<Record<string, unknown> | null> {
  return one(
    `UPDATE activity_categories SET name = $2, slug = $3, sort_order = $4
      WHERE id = $1
      RETURNING id, name, slug, sort_order`,
    [id, input.name, input.slug, input.sortOrder],
  );
}

export async function deleteCategory(id: number): Promise<boolean> {
  const rows = await query('DELETE FROM activity_categories WHERE id = $1 RETURNING id', [id]);
  return rows.length > 0;
}

export async function countActivitiesForCategory(id: number): Promise<number> {
  const row = await one<{ total: number }>(
    'SELECT count(*)::int AS total FROM activities WHERE category_id = $1',
    [id],
  );
  return Number(row?.total ?? 0);
}
