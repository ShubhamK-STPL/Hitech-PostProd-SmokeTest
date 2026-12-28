/**
 * FIXTURE COMPOSITION
 * Provides typed, auto-setup flows for all tests.
 */
import { test as base, expect } from '@playwright/test';
import { AuthFlow }           from '@flows/auth.flow';
import { MilkCollectionFlow } from '@flows/milk-collection.flow';
import type { User }          from '@core/types';

type AppFixtures = {
  authFlow:           AuthFlow;
  milkCollectionFlow: MilkCollectionFlow;
  authenticatedPage:  import('@playwright/test').Page;
  testData:           any;
  envConfig:          any;
};

export const test = base.extend<AppFixtures>({
  authenticatedPage: async ({ browser }, use: (value: import('@playwright/test').Page) => Promise<void>) => {
    const context = await browser.newContext({
      storageState: 'playwright/.auth/user.json',
      ignoreHTTPSErrors: true,
    });
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  authFlow: async ({ page }, use: (value: AuthFlow) => Promise<void>) => {
    await use(new AuthFlow(page));
  },

  // Here we use standard `page` for testing the full auth cycle manually in the flow instead of authenticatedPage
  milkCollectionFlow: async ({ page }, use: (value: MilkCollectionFlow) => Promise<void>) => {
    await use(new MilkCollectionFlow(page));
  },

  testData: async ({}, use: (value: any) => Promise<void>) => {
    const env = process.env.TEST_ENV || process.env.ENV || 'dev';
    const data = require(`../../test-data/${env}.json`);
    await use(data);
  },

  envConfig: async ({}, use: (value: any) => Promise<void>) => {
    const env = process.env.TEST_ENV || process.env.ENV || 'dev';
    const conf = require(`../../config/${env}.ts`).config;
    await use(conf);
  },
});

export { expect };