/* ═══════════════════════════════════════════════════════════════
   DEVELOPMENT SEED  —  npm run db:seed

   ⚠ DEVELOPMENT / TEST DATA ONLY.
   Everything inserted here is demo content for local work: a dev
   administrator login, the curated sample jobs/activities/messages the
   team used before the database existed, and the homepage settings.
   None of it is production data, and re-running the script never
   overwrites rows you created yourself — every insert is keyed on a
   natural identifier and skips when it already exists.

   Production data comes from real users through the API, never here.

   The content itself lives in dev-content.json next to this file so it
   can be reviewed (and replaced) independently of the insert logic.
   ═══════════════════════════════════════════════════════════════ */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { closePool, one, query, tx } from '../pool';

const here = dirname(fileURLToPath(import.meta.url));

const DEV_ADMIN = {
  firstName: 'Dev',
  lastName: 'Administrator',
  username: 'Administrator',
  email: 'admin@gmail.com',
  /* Printed by the script on purpose: this is a disposable local account. */
  password: 'Admin@123',
};

type SeedContent = {
  jobs: Record<string, unknown>[];
  applications: Record<string, unknown>[];
  messages: Record<string, unknown>[];
  activities: Record<string, unknown>[];
  settings: {
    counters: { value: string; label: string }[];
    contactDetails: { label: string; value: string }[];
    contactTopics: string[];
    contactMeta: { email: string; phone: string; hours: string; address: string };
    availability: string;
  };
};

const content = JSON.parse(
  readFileSync(join(here, 'dev-content.json'), 'utf8'),
) as SeedContent;

let created = 0;
let skipped = 0;

const asArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.map((item) => String(item)) : [];

async function seedJobs(): Promise<Map<number, number>> {
  const idByTitle = new Map<number, number>();
  for (const job of content.jobs) {
    const title = String(job.title);
    const existing = await one<{ id: number }>('SELECT id FROM jobs WHERE title = $1', [title]);
    if (existing) {
      idByTitle.set(Number(job.id), Number(existing.id));
      skipped += 1;
      continue;
    }
    const row = await one<{ id: number }>(
      `INSERT INTO jobs (
         title, location, type, team, description, full_description, salary,
         experience, experience_level, work_mode, posted_at, image, why_matters,
         hiring_process, status, skills, qualifications, responsibilities,
         requirements, benefits
       ) VALUES (
         $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,
         $16, $17, $18, $19, $20
       )
       RETURNING id`,
      [
        title,
        job.location ?? '',
        job.type ?? 'Full-time',
        job.team ?? 'General',
        job.description ?? '',
        job.fullDescription ?? null,
        job.salary ?? null,
        job.experience ?? null,
        job.experienceLevel ?? null,
        job.workMode ?? null,
        job.postedAt ?? null,
        job.image ?? null,
        job.whyMatters ?? null,
        job.hiringProcess ?? null,
        job.status === 'Draft' ? 'Draft' : 'Published',
        asArray(job.skills),
        asArray(job.qualifications),
        asArray(job.responsibilities),
        asArray(job.requirements),
        asArray(job.benefits),
      ],
    );
    if (row) idByTitle.set(Number(job.id), Number(row.id));
    created += 1;
  }
  return idByTitle;
}

async function seedActivities(): Promise<void> {
  for (const activity of content.activities) {
    const title = String(activity.title);
    const existing = await one<{ id: number }>('SELECT id FROM activities WHERE title = $1', [title]);
    if (existing) {
      skipped += 1;
      continue;
    }
    const category = await one<{ id: number }>(
      'SELECT id FROM activity_categories WHERE lower(name) = lower($1)',
      [String(activity.category ?? 'Events')],
    );
    if (!category) {
      console.warn(`   ! category "${String(activity.category)}" not found — run db:migrate first.`);
      continue;
    }
    await query(
      `INSERT INTO activities (title, description, activity_date, location, image_name, status, category_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        title,
        String(activity.description ?? ''),
        String(activity.date),
        String(activity.location ?? ''),
        String(activity.imageName ?? 'activity-image.jpg'),
        ['Upcoming', 'Draft', 'Completed'].includes(String(activity.status))
          ? activity.status
          : 'Draft',
        category.id,
      ],
    );
    created += 1;
  }
}

async function seedMessages(): Promise<void> {
  for (const message of content.messages) {
    const existing = await one<{ id: number }>(
      'SELECT id FROM contact_messages WHERE email = $1 AND subject = $2',
      [String(message.email), String(message.subject)],
    );
    if (existing) {
      skipped += 1;
      continue;
    }
    await query(
      `INSERT INTO contact_messages (name, email, phone, subject, message, source, status, received_on)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        String(message.name),
        String(message.email),
        String(message.phone ?? ''),
        String(message.subject),
        String(message.message),
        message.source === 'inquiry' ? 'inquiry' : 'contact',
        message.status === 'Read' ? 'Read' : 'Unread',
        String(message.receivedOn),
      ],
    );
    created += 1;
  }
}

async function seedApplications(jobIds: Map<number, number>): Promise<void> {
  for (const application of content.applications) {
    const reference = String(application.reference ?? '');
    if (!reference) continue;
    const existing = await one<{ id: number }>(
      'SELECT id FROM applications WHERE reference = $1',
      [reference],
    );
    if (existing) {
      skipped += 1;
      continue;
    }
    const jobId =
      application.jobId === null || application.jobId === undefined
        ? null
        : jobIds.get(Number(application.jobId)) ?? null;
    const links = (application.links ?? {}) as Record<string, unknown>;
    await query(
      `INSERT INTO applications (
         reference, job_id, candidate_name, email, phone, city, country,
         education, education_sub, work_style, interest, why_fit, note,
         resume_file, github_url, linkedin_url, portfolio_url,
         ats_score, ats_verdict, certifications, referral_code,
         status, applied_on
       ) VALUES (
         $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,
         $20, $21, $22, $23
       )`,
      [
        reference,
        jobId,
        String(application.candidateName),
        String(application.email),
        String(application.phone ?? ''),
        (application.city as string) ?? null,
        (application.country as string) ?? null,
        (application.education as string) ?? null,
        (application.educationSub as string) ?? null,
        (application.workStyle as string) ?? null,
        (application.interest as string) ?? null,
        (application.whyFit as string) ?? null,
        String(application.note ?? ''),
        String(application.resumeFile ?? ''),
        (links.github as string) ?? null,
        (links.linkedin as string) ?? null,
        (links.portfolio as string) ?? null,
        typeof application.atsScore === 'number' ? Math.round(application.atsScore) : null,
        (application.atsVerdict as string) ?? null,
        asArray(application.certifications),
        (application.referralCode as string) ?? null,
        ['New', 'Review', 'Shortlisted', 'Rejected'].includes(String(application.status))
          ? application.status
          : 'New',
        String(application.appliedOn),
      ],
    );
    created += 1;
  }
}

async function main(): Promise<void> {
  console.log('Seeding development data (test content — not production) …');

  /* Admin + settings go in one transaction so a fresh database never ends up
     with a settings table but no administrator (or vice versa). */
  await tx(async (client) => {
    const adminHash = await bcrypt.hash(DEV_ADMIN.password, 10);
    const admin = await client.query<{ id: number }>(
      `INSERT INTO users (first_name, last_name, username, email, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, 'admin', 'Active')
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      [DEV_ADMIN.firstName, DEV_ADMIN.lastName, DEV_ADMIN.username, DEV_ADMIN.email, adminHash],
    );
    if (admin.rows[0]) created += 1;
    else skipped += 1;

    const s = content.settings;
    const groups: [string, unknown][] = [
      ['counters', s.counters],
      ['contact_details', s.contactDetails],
      ['contact_topics', s.contactTopics],
      ['contact_meta', s.contactMeta],
      ['availability', s.availability],
    ];
    for (const [key, value] of groups) {
      const result = await client.query(
        'INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING',
        [key, JSON.stringify(value)],
      );
      if (result.rowCount) created += 1;
      else skipped += 1;
    }
  });

  const jobIds = await seedJobs();
  await seedActivities();
  await seedMessages();
  await seedApplications(jobIds);

  console.log(`Done. ${created} row(s) created, ${skipped} already present.`);
  console.log(`Admin sign-in → email: ${DEV_ADMIN.email}  password: ${DEV_ADMIN.password}`);
}

try {
  await main();
} catch (error) {
  console.error('Seed failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await closePool();
}

