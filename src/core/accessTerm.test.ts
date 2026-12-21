import { describe, expect, it } from 'vitest';
import { accessTerm, dashboardNotice, openNotice } from './accessTerm';
import { formatLicenseEnd } from './redeem';
import type { Entitlement } from './supabase';

const NOW = Date.parse('2026-06-18T12:00:00.000Z');
const FUTURE = '2027-06-18T15:00:00.000Z';
const PAST = '2026-01-01T00:00:00.000Z';

function makeEnt(overrides: Partial<Entitlement> = {}): Entitlement {
  return {
    id: 'ent_1',
    parent_id: 'parent_1',
    tier: 'single',
    seats: 1,
    status: 'active',
    source: 'stripe',
    stripe_customer_id: null,
    stripe_payment_intent_id: null,
    granted_at: PAST,
    expires_at: null,
    created_at: PAST,
    updated_at: PAST,
    ...overrides,
  };
}

describe('accessTerm', () => {
  it('says nothing when there is no row', () => {
    expect(accessTerm(null, NOW)).toEqual({ kind: 'none', dateLabel: null, closedText: null });
  });

  it('names the local end day while the year is open, with no price', () => {
    const term = accessTerm(makeEnt({ expires_at: FUTURE, source: 'code' }), NOW);
    expect(term.kind).toBe('open');
    expect(term.dateLabel).toBe(formatLicenseEnd(FUTURE));
    expect(term.dateLabel).toMatch(/2027/);
    expect(term.closedText).toBeNull();
    const notice = openNotice(
      'You’re unlocked. Add the one student on this plan, then start learning.',
      term,
    );
    expect(notice).toBe(
      `You’re unlocked until ${term.dateLabel}. It ends on its own. Nothing renews. Add the one student on this plan, then start learning.`,
    );
    expect(notice).not.toMatch(/\$|Choose|buy/i);
  });

  it('leaves an open row with no end date on the original sentence', () => {
    const term = accessTerm(makeEnt({ expires_at: null }), NOW);
    expect(term).toEqual({ kind: 'open', dateLabel: null, closedText: null });
    const lead = 'You’re unlocked. Tap Start to open every root for this student.';
    expect(openNotice(lead, term)).toBe(lead);
  });

  it('says the year ended on the local day once expires_at has passed', () => {
    const term = accessTerm(makeEnt({ expires_at: PAST }), NOW);
    const day = formatLicenseEnd(PAST);
    expect(term).toEqual({
      kind: 'ended',
      dateLabel: day,
      closedText: `This year ended on ${day}. The full set is locked again. The free starter roots stay free.`,
    });
    expect(term.closedText).not.toMatch(/\$|Choose|buy/i);
  });

  it('treats the exact end instant as ended', () => {
    const atNow = new Date(NOW).toISOString();
    const term = accessTerm(makeEnt({ expires_at: atNow }), NOW);
    expect(term.kind).toBe('ended');
    expect(term.closedText).toContain(formatLicenseEnd(atNow));
  });

  it('does not invent an end day when the status is expired but the date is still ahead', () => {
    const term = accessTerm(makeEnt({ status: 'expired', expires_at: FUTURE }), NOW);
    expect(term.kind).toBe('ended');
    expect(term.dateLabel).toBeNull();
    expect(term.closedText).toBe(
      'This year has ended. The full set is locked again. The free starter roots stay free.',
    );
  });

  it('says a refund closed the full set, and does not quote the old end day', () => {
    const term = accessTerm(makeEnt({ status: 'refunded', expires_at: FUTURE }), NOW);
    expect(term).toEqual({
      kind: 'refunded',
      dateLabel: null,
      closedText:
        'This purchase was refunded. The full set is locked. The free starter roots stay free.',
    });
    expect(term.closedText).not.toMatch(/\$|Choose|buy/i);
  });
});

describe('dashboardNotice', () => {
  it('keeps the open sentence while a payment is still recording', () => {
    const term = accessTerm(makeEnt({ expires_at: PAST }), NOW);
    const notice = dashboardNotice({
      unlocked: true,
      purchaseReturn: true,
      hasStudents: false,
      alreadyUnlocked: false,
      term,
    });
    expect(notice?.screen).toBe('unlocked');
    expect(notice?.text).toContain('You’re unlocked');
    expect(notice?.text).not.toContain('ended');
    expect(notice?.text).not.toMatch(/\$/);
  });

  it('names the stored end day above an empty roster', () => {
    const term = accessTerm(makeEnt({ expires_at: FUTURE }), NOW);
    const notice = dashboardNotice({
      unlocked: true,
      purchaseReturn: false,
      hasStudents: false,
      alreadyUnlocked: true,
      term,
    });
    expect(notice?.text).toContain(`until ${term.dateLabel}`);
    expect(notice?.text).toContain('Nothing renews');
    expect(notice?.text).toContain('Add the one student');
    expect(notice?.text).not.toMatch(/\$/);
  });
});
