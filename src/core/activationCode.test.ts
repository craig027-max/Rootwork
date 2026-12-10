import { describe, expect, it } from 'vitest';
import {
  CODE_ALPHABET,
  activationEmailHash,
  codeLicenseExpiry,
  decideConfirm,
  decideStart,
  defaultRedeemBy,
  generateActivationCode,
  generateConfirmToken,
  hashActivationCode,
  isConfirmToken,
  normalizeActivationCode,
  normalizeEmail,
  sha256Hex,
} from './activationCode';

describe('activation code format', () => {
  it('uses 32 unambiguous characters', () => {
    expect(CODE_ALPHABET).toHaveLength(32);
    expect(new Set(CODE_ALPHABET).size).toBe(32);
    for (const bad of ['0', 'O', '1', 'I']) expect(CODE_ALPHABET).not.toContain(bad);
  });

  it('generates grouped WW-XXXX-XXXX-XXXX codes that are all different', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const code = generateActivationCode();
      expect(code).toMatch(/^WW-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
      seen.add(code);
    }
    expect(seen.size).toBe(2000);
  });

  it('maps bytes to characters without bias (byte % 32)', () => {
    expect(generateActivationCode((n) => new Uint8Array(n).fill(0))).toBe('WW-2222-2222-2222');
    expect(generateActivationCode((n) => new Uint8Array(n).fill(255))).toBe('WW-ZZZZ-ZZZZ-ZZZZ');
    expect(generateActivationCode((n) => new Uint8Array(n).fill(32))).toBe('WW-2222-2222-2222');
  });
});

describe('normalizeActivationCode', () => {
  it('is case-insensitive and ignores dashes and spaces', () => {
    for (const typed of ['WW-7KQ3-MZ9T-PXRA', 'ww-7kq3-mz9t-pxra', ' ww 7kq3 mz9t pxra ', 'WW7KQ3MZ9TPXRA', 'ww–7kq3—mz9t-pxra']) {
      expect(normalizeActivationCode(typed)).toBe('WW7KQ3MZ9TPXRA');
    }
  });

  it('adds the prefix when it was left off', () => {
    expect(normalizeActivationCode('7KQ3-MZ9T-PXRA')).toBe('WW7KQ3MZ9TPXRA');
  });

  it('rejects anything that cannot be a code', () => {
    for (const bad of ['', 'WW-7KQ3-MZ9T', 'WW-7KQ3-MZ9T-PXRA-AAAA', 'WW-0KQ3-MZ9T-PXRA', 'WW-OKQ3-MZ9T-PXRA', 'WW-1KQ3-MZ9T-PXRA', 'WW-IKQ3-MZ9T-PXRA', 'XX-7KQ3-MZ9T-PXRA', 'WW-7KQ3-MZ9T-PXR!', 'x'.repeat(100)]) {
      expect(normalizeActivationCode(bad)).toBeNull();
    }
  });
});

describe('hashActivationCode', () => {
  it('is sha256 hex of the normalized code, the same for every way of typing it', async () => {
    const expected = await sha256Hex('WW7KQ3MZ9TPXRA');
    expect(expected).toMatch(/^[0-9a-f]{64}$/);
    expect(await hashActivationCode('ww 7kq3-mz9t-pxra')).toBe(expected);
    expect(await hashActivationCode('WW-7KQ3-MZ9T-PXRA')).toBe(expected);
    expect(await hashActivationCode('WW-7KQ3-MZ9T-PXRB')).not.toBe(expected);
    expect(await hashActivationCode('nope')).toBeNull();
  });

  it('matches a known sha256 vector', async () => {
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});

describe('codeLicenseExpiry', () => {
  it('is exactly 12 calendar months after redemption, same clock time', () => {
    expect(codeLicenseExpiry(new Date('2027-01-15T14:30:05.123Z')).toISOString()).toBe('2028-01-15T14:30:05.123Z');
    expect(codeLicenseExpiry(new Date('2026-12-31T23:59:59.000Z')).toISOString()).toBe('2027-12-31T23:59:59.000Z');
  });

  it('clamps Feb 29 to Feb 28, like Postgres month math', () => {
    expect(codeLicenseExpiry(new Date('2028-02-29T15:00:00.000Z')).toISOString()).toBe('2029-02-28T15:00:00.000Z');
  });

  it('handles other month lengths', () => {
    expect(codeLicenseExpiry(new Date('2027-03-31T00:00:00.000Z'), 1).toISOString()).toBe('2027-04-30T00:00:00.000Z');
  });
});

describe('email-plus helpers', () => {
  it('normalizes the order email: trimmed and lowercased', () => {
    expect(normalizeEmail('  Family@Example.COM ')).toBe('family@example.com');
    for (const bad of ['', 'a@b', 'no-at.example.com', 'a b@c.com', 'a@b@c.com', '<x>@y.com', 42, null, 'a'.repeat(250) + '@x.com']) {
      expect(normalizeEmail(bad)).toBeNull();
    }
  });

  it('hashes the email per code, the same however it was typed', async () => {
    const codeA = await sha256Hex('WW7KQ3MZ9TPXRA');
    const codeB = await sha256Hex('WW2345ABCDEFGH');
    const h = await activationEmailHash(codeA, 'family@example.com');
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(await activationEmailHash(codeA, '  FAMILY@example.com ')).toBe(h);
    expect(await activationEmailHash(codeB, 'family@example.com')).not.toBe(h);
    expect(await activationEmailHash(codeA, 'other@example.com')).not.toBe(h);
    expect(await activationEmailHash(codeA, 'nope')).toBeNull();
    expect(h).not.toContain('family');
  });

  it('makes 43-character base64url tokens that never repeat', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const t = generateConfirmToken();
      expect(isConfirmToken(t)).toBe(true);
      seen.add(t);
    }
    expect(seen.size).toBe(500);
    expect(isConfirmToken('short')).toBe(false);
    expect(isConfirmToken('+'.repeat(43))).toBe(false);
    expect(generateConfirmToken((n) => new Uint8Array(n).fill(255))).toBe('_'.repeat(42) + '8');
  });
});

describe('defaultRedeemBy', () => {
  it('is the issue date plus 12 calendar months', () => {
    expect(defaultRedeemBy(new Date('2026-12-10T03:00:00.000Z')).toISOString()).toBe('2027-12-10T03:00:00.000Z');
    expect(defaultRedeemBy(new Date('2028-02-29T10:00:00.000Z')).toISOString()).toBe('2029-02-28T10:00:00.000Z');
    expect(defaultRedeemBy(new Date('2026-12-31T23:59:59.000Z')).toISOString()).toBe('2027-12-31T23:59:59.000Z');
  });
});

describe('decideStart and decideConfirm (reference for the SQL)', () => {
  const now = new Date('2027-01-15T14:30:00.000Z');
  const code = { email_hash: 'h', redeemed_at: null, revoked_at: null, redeem_by: null };
  const base = { emailHash: 'h', userId: 'u1', open: null, activeUntil: null, hasActiveLicense: false, now };

  it('checks in order: unknown, email, used, revoked, expired, held, licensed, too soon', () => {
    expect(decideStart({ ...base, code: null }).status).toBe('unknown');
    expect(decideStart({ ...base, code: { ...code, redeemed_at: 'x' }, emailHash: 'zz' }).status).toBe('email_mismatch');
    expect(decideStart({ ...base, code: { ...code, redeemed_at: 'x' } }).status).toBe('used');
    expect(decideStart({ ...base, code: { ...code, revoked_at: 'x' } }).status).toBe('revoked');
    expect(decideStart({ ...base, code: { ...code, redeem_by: '2027-01-15T14:30:00.000Z' } }).status).toBe('expired');
    const open = { user_id: 'u2', created_at: '2027-01-15T14:00:00.000Z', expires_at: '2027-01-16T14:00:00.000Z', used_at: null, cancelled_at: null };
    expect(decideStart({ ...base, code, open }).status).toBe('in_progress');
    expect(decideStart({ ...base, code, open: { ...open, expires_at: '2027-01-15T14:30:00.000Z' } }).status).toBe('pending');
    expect(decideStart({ ...base, code, hasActiveLicense: true, activeUntil: 'z' })).toEqual({ status: 'already_active', expires_at: 'z' });
    expect(decideStart({ ...base, code, open: { ...open, user_id: 'u1', created_at: '2027-01-15T14:29:30.000Z' } }).status).toBe('rate_limited');
    expect(decideStart({ ...base, code })).toEqual({ status: 'pending', expires_at: '2027-01-16T14:30:00.000Z' });
  });

  it('confirm: invalid, used, expired or replaced, then the code checks, then 12 months', () => {
    const conf = { user_id: 'u1', created_at: '2027-01-15T14:00:00.000Z', expires_at: '2027-01-16T14:00:00.000Z', used_at: null, cancelled_at: null };
    const args = { confirmation: conf, code, activeUntil: null, hasActiveLicense: false, now };
    expect(decideConfirm({ ...args, confirmation: null }).status).toBe('link_invalid');
    expect(decideConfirm({ ...args, confirmation: { ...conf, used_at: 'x' } }).status).toBe('link_used');
    expect(decideConfirm({ ...args, confirmation: { ...conf, cancelled_at: 'x' } }).status).toBe('link_expired');
    expect(decideConfirm({ ...args, confirmation: { ...conf, expires_at: '2027-01-15T14:30:00.000Z' } }).status).toBe('link_expired');
    expect(decideConfirm({ ...args, code: { ...code, redeemed_at: 'x' } }).status).toBe('used');
    expect(decideConfirm({ ...args, code: { ...code, revoked_at: 'x' } }).status).toBe('revoked');
    expect(decideConfirm({ ...args, code: { ...code, redeem_by: '2027-01-15T14:00:00.000Z' } }).status).toBe('expired');
    expect(decideConfirm({ ...args, hasActiveLicense: true }).status).toBe('already_active');
    expect(decideConfirm(args)).toEqual({ status: 'redeemed', expires_at: '2028-01-15T14:30:00.000Z' });
  });
});
