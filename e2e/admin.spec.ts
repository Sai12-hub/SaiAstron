import { test, expect } from '@playwright/test';

/* Admin app + admin API. No real credentials are used here: these tests only
   check the sign-in screen and that the API refuses what it must refuse. */
const ADMIN_URL = process.env.ADMIN_URL ?? 'http://localhost:5174';
const ADMIN_API = process.env.ADMIN_API ?? 'http://localhost:4100';

test('admin sign-in screen renders with readable title', async ({ page }) => {
  await page.goto(ADMIN_URL);
  const title = page.locator('.auth-title');
  await expect(title).toHaveText(/welcome back/i);
  expect(await title.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(225, 242, 250)');
  await expect(page.getByLabel(/admin email address/i)).toBeVisible();
});

test('admin API refuses an email that is not on the allow-list', async ({ request }) => {
  const res = await request.post(`${ADMIN_API}/api/admin/auth/signin`, {
    data: { email: `not-allowed-${Date.now()}@example.test`, password: 'Wrong-Passw0rd!', remember: false },
  });
  expect([400, 401, 403]).toContain(res.status());
});

test('admin UI shows the error for a refused sign-in', async ({ page }) => {
  await page.goto(ADMIN_URL);
  await page.getByLabel(/admin email address/i).fill(`not-allowed-${Date.now()}@example.test`);
  await page.getByLabel(/^password/i).fill('Wrong-Passw0rd!');
  await page.getByRole('button', { name: /^sign in$/i }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('.ax-admin')).toHaveCount(0);
});

for (const path of ['/api/admin/applications', '/api/admin/messages', '/api/admin/employees', '/api/admin/users', '/api/admin/log']) {
  test(`admin API blocks ${path} without a session`, async ({ request }) => {
    const res = await request.get(`${ADMIN_API}${path}`);
    expect([401, 403]).toContain(res.status());
  });
}
