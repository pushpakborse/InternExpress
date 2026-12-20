import { defineConfig, devices } from '@playwright/test';
import { E2E_PORT, serverEnv } from './e2e/environment.js';

// Tests run against the production build, served by Express, with their own database.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  globalTeardown: './e2e/globalTeardown.js',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${E2E_PORT}`,
    // Set PLAYWRIGHT_CHANNEL to "msedge" or "chrome" to use an installed browser.
    channel: process.env.PLAYWRIGHT_CHANNEL,
    // Animations would only slow the tests down.
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run build && npm start',
    url: `http://localhost:${E2E_PORT}/api/health`,
    env: serverEnv,
    timeout: 60_000,
  },
});
