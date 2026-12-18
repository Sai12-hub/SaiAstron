import { defineConfig, devices } from '@playwright/test';

/* Website: by default Playwright serves the production build (npm run build first)
   with `vite preview` on :4174. Set WEB_URL to test any other running server instead.
   Admin app / admin API must already be running (ADMIN_URL, ADMIN_API).
   Uses the installed Microsoft Edge, so no browser download is needed. */
const WEB_URL = process.env.WEB_URL ?? 'http://localhost:4174';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'e2e-report' }]],
  webServer: process.env.WEB_URL ? undefined : { command: 'npx vite preview --port 4174 --strictPort', url: 'http://localhost:4174', reuseExistingServer: true, timeout: 60_000 },
  use: { baseURL: WEB_URL, channel: 'msedge', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop-edge', use: { ...devices['Desktop Edge'], channel: 'msedge', viewport: { width: 1440, height: 900 } }, testIgnore: /mobile\.spec\.ts/ },
    { name: 'mobile-edge', use: { ...devices['Pixel 7'], channel: 'msedge' }, testMatch: /mobile\.spec\.ts/ },
  ],
});
