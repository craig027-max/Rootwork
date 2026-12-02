import type { StoredReceipt } from './checkoutRecord';

/**
 * Read the receipt the webhook writes after a paid Checkout session.
 * The entitlement can land a moment before the receipt row, and a single
 * read then stays empty for the rest of the visit. A purchase return looks
 * a few more times. A later visit looks once.
 */
export async function pollLatestReceipt(
  load: () => Promise<StoredReceipt | null>,
  opts?: { attempts?: number; delayMs?: number; sleep?: (ms: number) => Promise<void> },
): Promise<StoredReceipt | null> {
  const attempts = Math.max(1, opts?.attempts ?? 1);
  const delayMs = opts?.delayMs ?? 1500;
  const sleep = opts?.sleep ?? delay;
  let lastError: unknown = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) await sleep(delayMs);
    try {
      const row = await load();
      lastError = null;
      if (row) return row;
    } catch (err) {
      lastError = err;
    }
  }
  if (lastError) throw lastError;
  return null;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
