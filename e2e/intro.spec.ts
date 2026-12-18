import { test, expect } from '@playwright/test';

test.describe('Orbit of Intelligence intro', () => {
  /* Phase changes are recorded inside the page (MutationObserver), so the
     assertions hold even when a GPU-less test browser runs frames slowly. */
  const recorder = () => {
    const w = window as unknown as { __ai: { t: number; ev: string }[] };
    w.__ai = [];
    const t0 = performance.now();
    let last = '';
    new MutationObserver(() => {
      const el = document.querySelector('.ai');
      const ev = el ? (el.className.match(/ai-p\d/)?.[0] ?? 'ai') : (last ? 'gone' : '');
      if (ev && ev !== last) { w.__ai.push({ t: Math.round(performance.now() - t0), ev }); last = ev; }
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  };
  const events = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __ai: { t: number; ev: string }[] }).__ai).catch(() => [] as { t: number; ev: string }[]);

  test('plays scenes in order on the home page, hands off to the nav logo, then unlocks the page', async ({ page }, info) => {
    await page.addInitScript(recorder);
    await page.goto('/');
    await expect.poll(async () => (await events(page)).some((e) => e.ev === 'gone'), { timeout: 15000 }).toBe(true);
    const ev = await events(page);
    info.annotations.push({ type: 'intro timeline (ms)', description: ev.map((e) => `${e.ev}@${e.t}`).join(' ') });
    const order = ev.map((e) => e.ev).filter((e) => e !== 'ai' && e !== 'ai-p0'); // p0 = mounted, not started
    expect(order).toEqual(['ai-p1', 'ai-p2', 'ai-p3', 'ai-p4', 'ai-p5', 'gone']);
    const at = (name: string) => ev.find((e) => e.ev === name)!.t;
    const start = ev.find((e) => e.ev === 'ai-p0')?.t ?? at('ai-p1'); // timers start at mount
    const span = at('gone') - start;
    expect(span).toBeGreaterThan(4300);   // 4.5 s designed length
    expect(span).toBeLessThan(9000);      // never trapped (8 s safety)
    await expect(page.locator('html')).toHaveAttribute('data-loader', 'done');
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    await expect(page.locator('.gx-header .gx-brand img')).toBeVisible();
    await expect(page.locator('h1.ax-hero-title')).toContainText('digital experiences');

    // once per session
    await page.reload();
    await page.waitForTimeout(800);
    await expect(page.locator('.ai')).toHaveCount(0);
  });

  test('Skip intro ends it quickly', async ({ page }) => {
    await page.addInitScript(recorder);
    await page.goto('/');
    const skip = page.getByRole('button', { name: /skip intro/i });
    await expect(skip).toBeAttached();
    await skip.dispatchEvent('click'); // no actionability wait: the button sits in a moving scene
    const clickedAt = await page.evaluate(() => performance.now());
    await expect(page.locator('.ai')).toHaveCount(0, { timeout: 4000 });
    const ev = await events(page);
    expect(ev.some((e) => e.ev === 'ai-p5')).toBe(true);
    const goneAt = ev.find((e) => e.ev === 'gone')!.t;
    // removal happens ~700 ms after the click (measured in page time)
    expect(goneAt).toBeLessThan(clickedAt + 2500);
  });

  test('Escape key skips the intro', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.ai')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.ai')).toHaveCount(0, { timeout: 2000 });
  });

  test('does not play with reduced motion or on interior pages', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.waitForTimeout(500);
    await expect(page.locator('.ai')).toHaveCount(0);
    await ctx.close();
    const ctx2 = await browser.newContext();
    const p2 = await ctx2.newPage();
    await p2.goto('/services');
    await p2.waitForTimeout(500);
    await expect(p2.locator('.ai')).toHaveCount(0);
    await ctx2.close();
  });

  test('uses no hand assets', async ({ page }) => {
    const urls: string[] = [];
    page.on('request', (r) => urls.push(r.url()));
    await page.goto('/');
    await page.waitForTimeout(5000);
    expect(urls.filter((u) => /hand/i.test(u))).toEqual([]);
  });
});
