/**
 * WAIT UTILITY
 * Poll-based waits for async state changes (API, DB, UI).
 *
 * Usage:
 *   await waitForCondition(
 *     () => orderDb.getStatus(orderId).then(s => s === 'CONFIRMED'),
 *     { timeoutMs: 15_000, label: 'Order confirmed in DB' }
 *   );
 */
interface WaitOptions {
  timeoutMs:  number;
  intervalMs: number;
  label?:     string;
}

const DEFAULTS: WaitOptions = { timeoutMs: 10_000, intervalMs: 500 };

export async function waitForCondition(
  condition: () => Promise<boolean>,
  options:   Partial<WaitOptions> = {}
): Promise<void> {
  const opts    = { ...DEFAULTS, ...options };
  const start   = Date.now();

  while (Date.now() - start < opts.timeoutMs) {
    if (await condition()) return;
    await new Promise(r => setTimeout(r, opts.intervalMs));
  }

  throw new Error(
    `[Wait] Condition "${opts.label ?? 'unnamed'}" not met within ${opts.timeoutMs}ms`
  );
}