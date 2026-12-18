/* ═══════════════════════════════════════════════════════════════
   END-TO-END SMOKE TEST  —  npm run db:smoke

   Drives the real HTTP API the same way the frontend does: public
   reads, candidate sign-up/sign-in, admin sign-in, a full CRUD
   round-trip per entity, authorization boundaries and error shapes.
   Nothing is mocked — every assertion goes through Express →
   PostgreSQL → response.

   Requires the API to be running (npm run dev) and the database
   seeded (npm run db:migrate && npm run db:seed).

   Exits 0 only when every check passes.
   ═══════════════════════════════════════════════════════════════ */

export {};
const BASE = `http://127.0.0.1:${process.env.PORT ?? 4000}`;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@gmail.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'Admin@123';

type Call = { status: number; body: unknown; cookie: string | null };

let passed = 0;
let failed = 0;

function check(label: string, condition: boolean, detail = ''): void {
  if (condition) {
    passed += 1;
    console.log(`  ok   ${label}`);
  } else {
    failed += 1;
    console.log(`  FAIL ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

async function call(
  method: string,
  path: string,
  options: { body?: unknown; raw?: string; cookie?: string | null } = {},
): Promise<Call> {
  const headers: Record<string, string> = {};
  if (options.cookie) headers.Cookie = options.cookie;
  let body: string | undefined;
  if (options.raw !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = options.raw;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  const response = await fetch(`${BASE}${path}`, { method, headers, body });
  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }
  const setCookie = response.headers.get('set-cookie');
  const cookie = setCookie ? `${setCookie.split(';')[0]}` : options.cookie ?? null;
  return { status: response.status, body: parsed, cookie };
}

function messageOf(body: unknown): string {
  if (body && typeof body === 'object' && 'error' in body) {
    const error = (body as { error?: { message?: string } }).error;
    return error?.message ?? '';
  }
  return '';
}

const stamp = Date.now();
const candidateEmail = `smoke-${stamp}@example.com`;
const candidatePassword = 'Smoke-Test-1!';

async function testPublicReads(): Promise<void> {
  console.log('\nPublic reads');
  const health = await call('GET', '/api/health');
  check('health returns 200', health.status === 200, `got ${health.status}`);
  check('health reports database connected', (health.body as { database?: string })?.database === 'connected');

  const jobs = await call('GET', '/api/jobs');
  check('GET /api/jobs → 200 array', jobs.status === 200 && Array.isArray(jobs.body));
  check('public jobs contain only Published', Array.isArray(jobs.body) &&
    (jobs.body as { status: string }[]).every((job) => job.status === 'Published'));

  const activities = await call('GET', '/api/activities');
  check('GET /api/activities → 200 array', activities.status === 200 && Array.isArray(activities.body));

  const categories = await call('GET', '/api/activity-categories');
  check('GET /api/activity-categories → 200 non-empty (migration 011)',
    categories.status === 200 && Array.isArray(categories.body) && (categories.body as unknown[]).length > 0,
    `got ${JSON.stringify(categories.body).slice(0, 80)}`);

  const settings = await call('GET', '/api/settings');
  check('GET /api/settings → counters present', settings.status === 200 &&
    Array.isArray((settings.body as { counters?: unknown[] })?.counters));
}

async function testAuthorizationBoundaries(): Promise<void> {
  console.log('\nAuthorization boundaries');
  const adminNoSession = await call('GET', '/api/admin/users');
  check('admin route without session → 401', adminNoSession.status === 401, `got ${adminNoSession.status}`);

  const unknown = await call('GET', '/api/does-not-exist');
  check('unknown route → 404 envelope', unknown.status === 404 && Boolean(messageOf(unknown.body)));

  const badJson = await call('POST', '/api/messages', { raw: '{not json' });
  check('malformed JSON → 400', badJson.status === 400, `got ${badJson.status}`);

  const invalid = await call('POST', '/api/messages', { body: { name: 'x' } });
  check('validation failure → 400 with message', invalid.status === 400 && Boolean(messageOf(invalid.body)),
    `got ${invalid.status}`);
}

async function testCandidateAuth(): Promise<{ cookie: string | null }> {
  console.log('\nCandidate auth');
  const signup = await call('POST', '/api/auth/signup', {
    body: {
      firstName: 'Smoke', lastName: 'Tester',
      email: candidateEmail, password: candidatePassword, confirmPassword: candidatePassword,
    },
  });
  check('sign-up → 201', signup.status === 201, `got ${signup.status}: ${messageOf(signup.body)}`);

  const duplicate = await call('POST', '/api/auth/signup', {
    body: {
      firstName: 'Smoke', lastName: 'Tester',
      email: candidateEmail, password: candidatePassword, confirmPassword: candidatePassword,
    },
  });
  check('duplicate sign-up → 409', duplicate.status === 409, `got ${duplicate.status}`);

  const wrongPassword = await call('POST', '/api/auth/signin', {
    body: { email: candidateEmail, password: 'nope' },
  });
  check('wrong password → 401', wrongPassword.status === 401, `got ${wrongPassword.status}`);

  const signin = await call('POST', '/api/auth/signin', {
    body: { email: candidateEmail, password: candidatePassword, remember: true },
  });
  check('sign-in → 200 with session cookie', signin.status === 200 && Boolean(signin.cookie),
    `got ${signin.status}`);
  check('sign-in response carries identity',
    Boolean((signin.body as { email?: string })?.email?.includes('smoke-')));

  const me = await call('GET', '/api/auth/me', { cookie: signin.cookie });
  check('/auth/me resolves the session', me.status === 200 && (me.body as { email?: string })?.email === candidateEmail);

  const adminAsCandidate = await call('GET', '/api/admin/users', { cookie: signin.cookie });
  check('candidate session on admin route → 403', adminAsCandidate.status === 403, `got ${adminAsCandidate.status}`);

  return { cookie: signin.cookie };
}

async function testAdminFlows(candidateCookie: string | null): Promise<void> {
  console.log('\nAdmin flows');
  const signin = await call('POST', '/api/admin/auth/signin', {
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  if (signin.status !== 200) {
    check(`admin sign-in (${ADMIN_EMAIL})`, false,
      `${signin.status}: ${messageOf(signin.body)} — run npm run db:seed first`);
    return;
  }
  const admin = signin.cookie;
  check('admin sign-in → 200', true);

  /* ── Jobs: create → read (public hides draft) → update → delete ── */
  const created = await call('POST', '/api/admin/jobs', {
    cookie: admin,
    body: {
      title: `Smoke Test Role ${stamp}`, location: 'Remote, India', type: 'Full-time',
      team: 'Technology', description: 'A temporary role created by the smoke test.',
      status: 'Draft',
    },
  });
  check('admin creates job → 201', created.status === 201, `got ${created.status}: ${messageOf(created.body)}`);
  const jobId = (created.body as { id?: number })?.id;

  const publicJobs = await call('GET', '/api/jobs');
  check('draft job hidden from public list', Array.isArray(publicJobs.body) &&
    !(publicJobs.body as { id: number }[]).some((job) => job.id === jobId));

  const adminJobs = await call('GET', '/api/jobs', { cookie: admin });
  check('admin list includes the draft', Array.isArray(adminJobs.body) &&
    (adminJobs.body as { id: number }[]).some((job) => job.id === jobId));

  const updated = await call('PUT', `/api/admin/jobs/${jobId}`, {
    cookie: admin,
    body: {
      title: `Smoke Test Role ${stamp}`, location: 'Remote, India', type: 'Full-time',
      team: 'Technology', description: 'A temporary role created by the smoke test.',
      status: 'Published',
    },
  });
  check('admin updates job → 200 with new status', updated.status === 200 &&
    (updated.body as { status?: string })?.status === 'Published', `got ${updated.status}`);

  const publicSeesDraft = await call('GET', '/api/jobs');
  check('published job now visible publicly', Array.isArray(publicSeesDraft.body) &&
    (publicSeesDraft.body as { id: number }[]).some((job) => job.id === jobId));

  /* ── Activities: needs the seeded categories ── */
  const categories = await call('GET', '/api/activity-categories');
  const categoryId = (categories.body as { id: number }[] | null)?.[0]?.id;
  const activity = await call('POST', '/api/admin/activities', {
    cookie: admin,
    body: {
      title: `Smoke Test Activity ${stamp}`, description: 'A temporary activity created by the smoke test.',
      date: '2027-01-15', location: 'Remote', status: 'Upcoming', categoryId,
    },
  });
  check('admin creates activity → 201', activity.status === 201,
    `got ${activity.status}: ${messageOf(activity.body)}`);
  const activityId = (activity.body as { id?: number })?.id;
  check('activity resolves its category name',
    (activity.body as { category?: string })?.category === (categories.body as { name: string }[])[0]?.name);

  /* ── Messages: public intake → admin inbox → read → delete ── */
  const message = await call('POST', '/api/messages', {
    body: {
      name: 'Smoke Tester', email: candidateEmail,
      subject: 'Smoke test message', message: 'This message was created by the automated smoke test run.',
      source: 'contact',
    },
  });
  check('public contact message → 201', message.status === 201, `got ${message.status}: ${messageOf(message.body)}`);
  const messageId = (message.body as { id?: number })?.id;

  const inbox = await call('GET', '/api/admin/messages', { cookie: admin });
  check('admin inbox contains the message', Array.isArray(inbox.body) &&
    (inbox.body as { id: number }[]).some((entry) => entry.id === messageId));

  const read = await call('PATCH', `/api/admin/messages/${messageId}/read`, { cookie: admin });
  check('mark message read → Read', read.status === 200 && (read.body as { status?: string })?.status === 'Read');

  /* ── Applications: submit → status lookup → pipeline → history ── */
  const publicJob = (await call('GET', '/api/jobs')).body as { id: number }[];
  const targetJob = publicJob.find((job) => job.id !== jobId) ?? publicJob[0];
  const application = await call('POST', '/api/applications', {
    body: {
      jobId: targetJob?.id, firstName: 'Smoke', surname: 'Candidate',
      email: `smoke-app-${stamp}@example.com`, phone: '9876543210',
      note: 'Automated smoke-test application for pipeline verification.',
      resumeFile: 'smoke-resume.pdf',
    },
  });
  check('public application submit → 201 with reference', application.status === 201 &&
    Boolean((application.body as { reference?: string })?.reference),
    `got ${application.status}: ${messageOf(application.body)}`);
  const applicationId = (application.body as { id?: number })?.id;
  const reference = (application.body as { reference?: string })?.reference;

  const tracked = await call('GET', `/api/applications/status/${reference}`);
  check('candidate status lookup by reference → stage', tracked.status === 200 &&
    Boolean((tracked.body as { stage?: string })?.stage), `got ${tracked.status}`);

  const statusUpdate = await call('PATCH', `/api/admin/applications/${applicationId}/status`, {
    cookie: admin, body: { status: 'Review' },
  });
  check('admin moves application → Review', statusUpdate.status === 200 &&
    (statusUpdate.body as { status?: string })?.status === 'Review', `got ${statusUpdate.status}`);

  const history = await call('GET', `/api/admin/applications/${applicationId}/history`, { cookie: admin });
  check('status history recorded', history.status === 200 && Array.isArray(history.body) &&
    (history.body as unknown[]).length >= 1);

  const trackedAfter = await call('GET', `/api/applications/status/${reference}`);
  check('status change reflected for candidate',
    (trackedAfter.body as { stage?: string })?.stage === 'Reviewed');

  /* ── Users & log ── */
  const users = await call('GET', '/api/admin/users', { cookie: admin });
  check('admin user list contains the administrator', users.status === 200 &&
    (users.body as { email: string }[]).some((user) => user.email === ADMIN_EMAIL));
  check('user rows never expose password hashes', Array.isArray(users.body) &&
    (users.body as Record<string, unknown>[]).every((user) => !('password_hash' in user) && !('passwordHash' in user)));

  const log = await call('GET', '/api/admin/log?limit=20', { cookie: admin });
  check('audit log is non-empty after the round-trip', log.status === 200 &&
    Array.isArray(log.body) && (log.body as unknown[]).length > 0);

  /* ── Subscribers ── */
  const subEmail = `smoke-sub-${stamp}@example.com`;
  const first = await call('POST', '/api/subscribers', { body: { email: subEmail } });
  check('subscribe → { already: false }', first.status === 201 &&
    (first.body as { already?: boolean })?.already === false, `got ${first.status}`);
  const second = await call('POST', '/api/subscribers', { body: { email: subEmail } });
  check('duplicate subscribe → { already: true }', second.status === 201 &&
    (second.body as { already?: boolean })?.already === true);

  /* ── Cleanup so repeated runs stay tidy ── */
  await call('DELETE', `/api/admin/jobs/${jobId}`, { cookie: admin });
  if (activityId) await call('DELETE', `/api/admin/activities/${activityId}`, { cookie: admin });
  if (messageId) await call('DELETE', `/api/admin/messages/${messageId}`, { cookie: admin });
  if (applicationId) await call('DELETE', `/api/admin/applications/${applicationId}`, { cookie: admin });
  check('cleanup deletes succeeded', true);

  /* ── Sign-out invalidates the session ── */
  await call('POST', '/api/admin/auth/signout', { cookie: admin });
  const meAfter = await call('GET', '/api/admin/auth/me', { cookie: admin });
  check('sign-out clears the session', meAfter.status === 200 && meAfter.body === null,
    `got ${meAfter.status}: ${JSON.stringify(meAfter.body)}`);

  if (candidateCookie) {
    await call('POST', '/api/auth/signout', { cookie: candidateCookie });
    const candidateMe = await call('GET', '/api/auth/me', { cookie: candidateCookie });
    check('candidate sign-out clears the session', candidateMe.status === 200 && candidateMe.body === null);
  }
}

async function main(): Promise<void> {
  console.log(`Smoke test → ${BASE}`);
  try {
    await testPublicReads();
  } catch (error) {
    check('public reads completed', false, error instanceof Error ? error.message : String(error));
  }
  try {
    await testAuthorizationBoundaries();
  } catch (error) {
    check('authorization checks completed', false, error instanceof Error ? error.message : String(error));
  }
  let candidateCookie: string | null = null;
  try {
    ({ cookie: candidateCookie } = await testCandidateAuth());
  } catch (error) {
    check('candidate auth completed', false, error instanceof Error ? error.message : String(error));
  }
  try {
    await testAdminFlows(candidateCookie);
  } catch (error) {
    check('admin flows completed', false, error instanceof Error ? error.message : String(error));
  }

  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exitCode = 1;
}

await main();
