import { describe, expect, it } from 'vitest';
import {
  CODE_ALPHABET,
  codeLicenseExpiry,
  generateActivationCode,
  hashActivationCode,
  normalizeActivationCode,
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
