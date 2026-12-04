import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end checks run against the PRODUCTION build served by `vite preview`
 * on port 4173 (the same SPA fallback a static host needs), not the dev
 * server. An already running preview is reused; stop it and rebuild after
 * changing the app (see README, Tests).
 *
 * Projects
 * - desktop  1440×900, bundled Chromium, fine pointer.
 * - mobile   Pixel 7 (390×844, touch, coarse pointer).
 * - media    1440×900 in the installed Google Chrome (`channel: 'chrome'`),
 *            which decodes the site's H.264 recordings and films; only
 *            tests/media.spec.ts. Playwright's bundled Chromium cannot.
 */
const assertions = { grepInvert: /@screens/, testIgnore: /media\.spec\.ts/ }

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  // Two at a time: every page plays video, and with the default (half the cores) the pages' timers and smooth scrolls
  // were starved past the assertions' 8s (2026-12-02: a 450ms timer behind a film's button fired after 6 to 19s with
  // six workers, 0.46 to 1.2s with one).
  workers: 2,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: true,
    timeout: 180_000,
  },
  projects: [
    { name: 'desktop', ...assertions, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', ...assertions, use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    {
      name: 'media',
      testMatch: /media\.spec\.ts/,
      grepInvert: /@screens/,
      use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1440, height: 900 } },
    },
  ],
})
