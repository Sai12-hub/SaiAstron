import { test, expect, type Page } from '@playwright/test';

async function skipIntro(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('astronup-intro-seen', '1'));
}

test.beforeEach(async ({ page }) => { await skipIntro(page); });

test('brand: original logo renders without CSS filters in header and footer', async ({ page }) => {
  await page.goto('/');
  for (const sel of ['.gx-header .gx-brand img', '.gx-footer .gx-brand img']) {
    const img = page.locator(sel).first();
    await img.scrollIntoViewIfNeeded();
    await expect(img).toBeVisible();
    const info = await img.evaluate((el: HTMLImageElement) => ({ w: el.naturalWidth, filter: getComputedStyle(el).filter, alt: el.alt }));
    expect(info.w).toBeGreaterThan(0);
    expect(info.filter).toBe('none');
    expect(info.alt).toMatch(/AstronUp/);
  }
});

test('home page has no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await page.mouse.wheel(0, 4000);
  await page.waitForTimeout(2500);
  expect(errors.filter((e) => !/Failed to load resource|ERR_CONNECTION/i.test(e))).toEqual([]);
});

const routes: [string, RegExp][] = [
  ['/about', /About/i], ['/services', /Services/i], ['/activities', /Activit/i], ['/careers', /Careers/i], ['/contact', /Contact/i],
];
for (const [path, title] of routes) {
  test(`navigation: ${path} renders, sets its title and starts at the top`, async ({ page }) => {
    await page.goto('/');
    await page.mouse.wheel(0, 2500);
    await page.waitForTimeout(300);
    await page.locator(`.gx-main-nav a[href="${path}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page).toHaveTitle(title);
    await expect(page.locator('main h1').first()).toBeVisible();
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(5);
  });
}

test('module transition curtain appears between modules', async ({ page }) => {
  await page.goto('/');
  await page.locator('.gx-main-nav a[href="/services"]').click();
  await expect(page.locator('.rt')).toBeAttached({ timeout: 2000 });
  await expect(page.locator('.rt')).toHaveCount(0, { timeout: 3000 });
});

test('unknown route shows the custom 404 page', async ({ page }) => {
  await page.goto('/this-page-does-not-exist');
  await expect(page.locator('.pc-404')).toBeVisible();
  await expect(page.getByRole('link', { name: /home/i }).first()).toBeVisible();
});

test('Intelligence Engine: five nodes, keyboard focus updates the hologram', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.ie-card');
  await card.scrollIntoViewIfNeeded();
  const nodes = card.locator('.ie-node');
  await expect(nodes).toHaveCount(5);
  await nodes.nth(1).focus();
  await expect(card.locator('.ie-holo')).toContainText('Artificial Intelligence');
  await expect(nodes.nth(1)).toHaveAttribute('aria-pressed', 'true');
});

test('globe renders (WebGL with Bengaluru label on GPU devices, CSS fallback otherwise)', async ({ page }, info) => {
  await page.goto('/');
  const reach = page.locator('#reach');
  await reach.scrollIntoViewIfNeeded();
  await expect(reach.locator('canvas, .nearth-fallback').first()).toBeAttached({ timeout: 10000 });
  const webgl = await reach.locator('canvas').count();
  info.annotations.push({ type: 'globe', description: webgl ? 'WebGL canvas' : 'CSS fallback (no GPU)' });
  if (webgl) await expect(reach.locator('.nearth-label')).toHaveText('Bengaluru', { timeout: 10000 });
  else await expect(reach.locator('.nearth-fallback')).toBeVisible();
});

test('no orange accents on primary buttons', async ({ page }) => {
  await page.goto('/');
  const bg = await page.locator('.gx-hero .gx-btn-primary').first().evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(bg).toContain('rgb(23, 134, 180)');
  expect(bg).not.toMatch(/rgb\(2[0-5]\d, 1[0-6]\d, [0-9]{1,2}\)/);
});

test('careers jobs list loads from the API', async ({ page }) => {
  await page.goto('/careers/jobs');
  await expect(page.locator('main h1, main h2').first()).toBeVisible();
  const body = await page.locator('main').innerText();
  expect(body.length).toBeGreaterThan(100);
});

test('keyboard: skip-free tab order reaches the main nav', async ({ page }) => {
  await page.goto('/about');
  for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
  const active = await page.evaluate(() => document.activeElement?.tagName);
  expect(['A', 'BUTTON', 'INPUT']).toContain(active);
});
