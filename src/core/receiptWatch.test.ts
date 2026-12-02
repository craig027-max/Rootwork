import { describe, expect, it, vi } from 'vitest';
import type { StoredReceipt } from './checkoutRecord';
import { pollLatestReceipt } from './receiptWatch';

const row = { id: 'receipt-1' } as StoredReceipt;

describe('pollLatestReceipt', () => {
  it('returns a row that is already stored', async () => {
    const load = vi.fn(async () => row);
    await expect(pollLatestReceipt(load, { attempts: 4, delayMs: 0 })).resolves.toBe(row);
    expect(load).toHaveBeenCalledOnce();
  });

  it('waits through an empty read until the webhook writes the row', async () => {
    const load = vi
      .fn<() => Promise<StoredReceipt | null>>()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(row);
    const sleep = vi.fn(async () => {});
    await expect(pollLatestReceipt(load, { attempts: 4, delayMs: 1500, sleep })).resolves.toBe(row);
    expect(load).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledOnce();
  });

  it('returns null when the purchase never stores a receipt', async () => {
    const load = vi.fn(async () => null);
    await expect(pollLatestReceipt(load, { attempts: 2, delayMs: 0 })).resolves.toBeNull();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('throws when every read fails, so the screen can ask the parent to check again', async () => {
    const load = vi.fn(async () => {
      throw new Error('offline');
    });
    await expect(pollLatestReceipt(load, { attempts: 2, delayMs: 0 })).rejects.toThrow('offline');
  });
});
