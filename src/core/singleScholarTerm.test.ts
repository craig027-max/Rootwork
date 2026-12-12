import { describe, expect, it } from 'vitest';
import { buildReceipt, type CheckoutRecord } from './receipt';
import { formatLicenseEnd } from './redeem';
import { singleScholarExpiresAt } from './singleScholarTerm';
import { grantEntitlementPatch } from './entitlementGrant';

function record(purchasedAt: string): CheckoutRecord {
  return {
    receiptNumber: 'WW-TEST-0001',
    purchasedAt,
    termStart: purchasedAt.slice(0, 10),
    item: 'Wondral Words — Single Scholar one-year license, no auto-renew',
    baseCents: 4900,
    discountCents: 0,
    taxCents: 0,
    feeCents: 0,
    totalPaidCents: 4900,
    card: { brand: 'Visa', last4: '4242' },
  };
}

describe('singleScholarExpiresAt', () => {
  it('matches the receipt service term end on the same local day', () => {
    const granted = new Date('2026-12-06T18:30:00.000Z');
    const receipt = buildReceipt(record(granted.toISOString()));
    const expires = singleScholarExpiresAt(granted);
    const [mm, dd, yyyy] = receipt.termEnd.split('/').map(Number);
    const expectedLong = new Date(yyyy, mm - 1, dd).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    expect(formatLicenseEnd(expires)).toBe(expectedLong);
    expect(receipt.termEnd).toBe('12/06/2027');
  });

  it('handles a leap-day purchase like the receipt does', () => {
    const granted = new Date('2024-02-29T12:00:00.000Z');
    const receipt = buildReceipt(record(granted.toISOString()));
    expect(receipt.termEnd).toBe('02/28/2025');
    const expires = singleScholarExpiresAt(granted);
    expect(formatLicenseEnd(expires)).toContain('February 28, 2025');
  });

  it('lands in grantEntitlementPatch for a new purchase', () => {
    const granted = new Date('2026-12-07T00:00:00.000Z');
    const patch = grantEntitlementPatch({
      parentId: 'parent_1',
      paymentIntentId: 'pi_1',
      customerId: null,
      now: granted,
      existing: null,
      revoked: false,
    });
    expect(patch.granted_at).toBe(granted.toISOString());
    expect(patch.expires_at).toBe(singleScholarExpiresAt(granted));
  });
});