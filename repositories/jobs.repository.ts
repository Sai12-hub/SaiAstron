/* ═══════════════════════════════════════════════════════════════
   JOBS REPOSITORY
   ═══════════════════════════════════════════════════════════════ */

import type { PoolClient } from 'pg';
import { one, query } from '../database/pool';

type Executor = PoolClient | null;

const COLUMNS = `
  id, title, location, type, team, description, full_description, salary, experience,
  experience_level, work_mode, posted_at, image, why_matters, hiring_process, status,
  skills, qualifications, responsibilities, requirements, benefits
`;

export type JobRecord = Record<string, unknown>;

export async function listJobs(
  options: { publishedOnly?: boolean; search?: string } = {},
): Promise<JobRecord[]> {
  const where: string[] = [];
  const params: unknown[] = [];

  if (options.publishedOnly) where.push("status = 'Published'");

  if (options.search) {
    params.push(`%${options.search}%`);
    const i = params.length;
    where.push(`(title ILIKE $${i} OR team ILIKE $${i} OR location ILIKE $${i})`);
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  return query<JobRecord>(
    `SELECT ${COLUMNS} FROM jobs ${clause} ORDER BY created_at DESC, id DESC`,
    params,
  );
}

export async function findJobById(id: number, client: Executor = null): Promise<JobRecord | null> {
  const text = `SELECT ${COLUMNS} FROM jobs WHERE id = $1`;
  if (client) {
    const result = await client.query<JobRecord>(text, [id]);
    return result.rows[0] ?? null;
  }
  return one<JobRecord>(text, [id]);
}

export async function insertJob(input: Record<string, unknown>): Promise<JobRecord> {
  const row = await one<JobRecord>(
    `INSERT INTO jobs (
       title, location, type, team, description, full_description, salary, experience,
       experience_level, work_mode, posted_at, image, why_matters, hiring_process, status,
       skills, qualifications, responsibilities, requirements, benefits
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
     RETURNING ${COLUMNS}`,
    [
      input.title, input.location, input.type, input.team, input.description,
      input.fullDescription ?? null, input.salary ?? null, input.experience ?? null,
      input.experienceLevel ?? null, input.workMode ?? null, input.postedAt ?? null,
      input.image ?? null, input.whyMatters ?? null, input.hiringProcess ?? null,
      input.status ?? 'Draft',
      input.skills ?? [], input.qualifications ?? [], input.responsibilities ?? [],
      input.requirements ?? [], input.benefits ?? [],
    ],
  );
  if (!row) throw new Error('Failed to create the job.');
  return row;
}

export async function updateJob(id: number, input: Record<string, unknown>): Promise<JobRecord | null> {
  return one<JobRecord>(
    `UPDATE jobs SET
       title = $2, location = $3, type = $4, team = $5, description = $6,
       full_description = $7, salary = $8, experience = $9, experience_level = $10,
       work_mode = $11, posted_at = $12, image = $13, why_matters = $14,
       hiring_process = $15, status = $16, skills = $17, qualifications = $18,
       responsibilities = $19, requirements = $20, benefits = $21, updated_at = now()
     WHERE id = $1
     RETURNING ${COLUMNS}`,
    [
      id, input.title, input.location, input.type, input.team, input.description,
      input.fullDescription ?? null, input.salary ?? null, input.experience ?? null,
      input.experienceLevel ?? null, input.workMode ?? null, input.postedAt ?? null,
      input.image ?? null, input.whyMatters ?? null, input.hiringProcess ?? null,
      input.status ?? 'Draft',
      input.skills ?? [], input.qualifications ?? [], input.responsibilities ?? [],
      input.requirements ?? [], input.benefits ?? [],
    ],
  );
}

export async function deleteJob(id: number): Promise<boolean> {
  const rows = await query('DELETE FROM jobs WHERE id = $1 RETURNING id', [id]);
  return rows.length > 0;
}

export async function countApplicationsForJob(id: number): Promise<number> {
  const row = await one<{ total: number }>(
    'SELECT count(*)::int AS total FROM applications WHERE job_id = $1',
    [id],
  );
  return Number(row?.total ?? 0);
}
