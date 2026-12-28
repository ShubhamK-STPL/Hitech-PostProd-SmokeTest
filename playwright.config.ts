import { defineConfig, devices } from '@playwright/test';

const env = process.env.TEST_ENV || process.env.ENV || 'dev';
const { config } = require(`./config/${env}.ts`);

export default defineConfig({
  // ── Test Discovery ────────────────────────────────────────────────────────
  testDir:        './tests',
  testMatch:      '**/*.spec.ts',
  timeout:        30_000,         // per-test timeout
  expect:         { timeout: 5_000 },

  // ── Execution ─────────────────────────────────────────────────────────────
  fullyParallel:  false,
  workers:        process.env.CI ? 4 : 2,
  retries:        process.env.CI ? 2 : 0,    // retry flaky tests in CI only
  forbidOnly:     !!process.env.CI,           // prevent .only in CI

  // ── Reporting ─────────────────────────────────────────────────────────────
  reporter: [
    ['html',  { outputFolder: 'playwright-report', open: 'never' }],
    ['allure-playwright'],
    ['list'],                                 // real-time console output
    ...(process.env.CI ? [['github'] as [string]] : [])
  ],

  // ── Global Setup ──────────────────────────────────────────────────────────
  globalSetup:    './core/global.setup.ts',
  globalTeardown: './core/global.teardown.ts',

  // ── Auth State (reused across all tests — not re-login per test) ──────────
  use: {
    baseURL:           config.BASE_URL,
    headless:          false,
    screenshot:        'only-on-failure',
    video:             'retain-on-failure',
    trace:             'retain-on-failure',
    actionTimeout:     10_000,
    navigationTimeout: 30_000,
  },

  // ── Projects (browsers / test types) ──────────────────────────────────────
  projects: [
    // UI tests
    {
      name:         'chromium',
      use:          { ...devices['Desktop Chrome'] },
    },
    // {
    //   name:         'firefox',
    //   use:          { ...devices['Desktop Firefox'] },
    // },

    // API tests — no browser needed
    {
      name:    'api',
      testDir: './tests/api',
      use:     { storageState: undefined },
    },
  ],

  // ── Output ────────────────────────────────────────────────────────────────
  outputDir: 'test-results/',
});