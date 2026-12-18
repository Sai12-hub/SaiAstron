import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('astronup-intro-seen', '1')); });

for (const path of ['/', '/about', '/services', '/activities', '/careers', '/contact']) {
  test(`mobile: ${path} has no horizontal overflow`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(800);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test('mobile: burger opens and closes the navigation drawer', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /open navigation menu/i }).click();
  const drawer = page.getByRole('navigation', { name: /mobile navigation/i });
  await expect(drawer).toBeVisible();
  await drawer.getByRole('link', { name: /services/i }).click();
  await expect(page).toHaveURL(/\/services$/);
});

test('mobile: intro plays with the reduced panel set', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('.ai')).toBeVisible();
  await expect(page.locator('.ai-panel-a')).toBeHidden();
  await expect(page.locator('.ai')).toHaveCount(0, { timeout: 8000 });
  await ctx.close();
});
