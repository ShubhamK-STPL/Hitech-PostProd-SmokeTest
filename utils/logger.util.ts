/**
 * LOGGER UTILITY
 * Structured logger wrapping winston.
 * Use log.step() to annotate Playwright traces and Allure reports.
 */
import { test } from '@playwright/test';

const levels = {
  info:  (msg: string, ctx?: object) => console.info(`[INFO]  ${msg}`, ctx ?? ''),
  warn:  (msg: string, ctx?: object) => console.warn(`[WARN]  ${msg}`, ctx ?? ''),
  error: (msg: string, err?: Error)  => console.error(`[ERROR] ${msg}`, err ?? ''),
  debug: (msg: string, ctx?: object) => {
    if (process.env.LOG_LEVEL === 'debug') console.debug(`[DEBUG] ${msg}`, ctx ?? '');
  },
  /** Annotates Playwright trace + Allure report with a named step */
  step:  (msg: string) => test.step(msg, async () => {}),
};

export const log = levels;