import { describe, expect, it } from 'vitest';
import { grantEntitlementPatch, stripeRefId } from './entitlementGrant';

const NOW = new Date('2026-12-07T00:00:00.000Z');

function existing(status: string, paymentIntentId = 'pi_1') {
  return {
    stripe_payment_intent_id: paymentIntentId,
    status,
    granted_at: '2026-03-01T00:00:00.000Z',
    expires_at: '2027-03-01T00:00:00.000Z',
  };
}

describe('grantEntitlementPatch', () => {
  it('starts a one-year Single Scholar grant', () => {
    const patch = grantEntitlementPatch({
      parentId: 'parent_1',
      paymentIntentId: 'pi_1',
      customerId: 'cus_1',
      now: NOW,
      existing: null,
      revoked: false,
    });
    expect(patch).toMatchObject({
      parent_id: 'parent_1',
      tier: 'single',
      seats: 1,
      status: 'active',
      stripe_payment_intent_id: 'pi_1',
      granted_at: NOW.toISOString(),
    });
    const year = Date.parse(patch.expires_at) - Date.parse(patch.granted_at);
    expect(year).toBeGreaterThan(360 * 24 * 60 * 60 * 1000);
    expect(year).toBeLessThan(370 * 24 * 60 * 60 * 1000);
  });

  it('keeps the original year when the same charge is retried', () => {
    const patch = grantEntitlementPatch({
      parentId: 'parent_1',
      paymentIntentId: 'pi_1',
      customerId: 'cus_1',
      now: NOW,
      existing: existing('active'),
      revoked: false,
    });
    expect(patch).toMatchObject({
      status: 'active',
      granted_at: '2026-03-01T00:00:00.000Z',
      expires_at: '2027-03-01T00:00:00.000Z',
    });
  });

  it('does not turn a refunded charge back on', () => {
    const fromRow = grantEntitlementPatch({
      parentId: 'parent_1',
      paymentIntentId: 'pi_1',
      customerId: 'cus_1',
      now: NOW,
      existing: existing('refunded'),
      revoked: false,
    });
    const fromEvent = grantEntitlementPatch({
      parentId: 'parent_1',
      paymentIntentId: 'pi_1',
      customerId: 'cus_1',
      now: NOW,
      existing: null,
      revoked: true,
    });
    expect(fromRow.status).toBe('refunded');
    expect(fromRow.expires_at).toBe('2027-03-01T00:00:00.000Z');
    expect(fromEvent.status).toBe('refunded');
  });

  it('starts a new year when a refunded parent buys again', () => {
    const patch = grantEntitlementPatch({
      parentId: 'parent_1',
      paymentIntentId: 'pi_2',
      customerId: 'cus_1',
      now: NOW,
      existing: existing('refunded', 'pi_1'),
      revoked: false,
    });
    expect(patch).toMatchObject({
      status: 'active',
      stripe_payment_intent_id: 'pi_2',
      granted_at: NOW.toISOString(),
    });
  });
});

describe('stripeRefId', () => {
  it('reads an id string or an expanded object', () => {
    expect(stripeRefId('pi_1')).toBe('pi_1');
    expect(stripeRefId({ id: 'pi_obj' })).toBe('pi_obj');
    expect(stripeRefId(null)).toBeNull();
    expect(stripeRefId('')).toBeNull();
    expect(stripeRefId({ id: '' })).toBeNull();
  });
});
