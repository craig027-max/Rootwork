import { describe, expect, it } from 'vitest';
import {
  bearerToken,
  bodyTooLarge,
  contentLengthTooLarge,
  parseStripeSignatureHeader,
  timestampOutsideTolerance,
} from './stripeHttp';

describe('stripeHttp helpers', () => {
  it('parses a well-formed Stripe signature header', () => {
    expect(parseStripeSignatureHeader('t=1710000000,v1=abcdef')).toEqual({
      ok: true,
      timestamp: 1710000000,
    });
  });

  it('rejects missing and malformed signature headers', () => {
    expect(parseStripeSignatureHeader(null)).toEqual({ ok: false, reason: 'missing' });
    expect(parseStripeSignatureHeader('')).toEqual({ ok: false, reason: 'missing' });
    expect(parseStripeSignatureHeader('v1=abcdef')).toEqual({ ok: false, reason: 'malformed' });
    expect(parseStripeSignatureHeader('t=1710000000')).toEqual({ ok: false, reason: 'malformed' });
    expect(parseStripeSignatureHeader('t=abc,v1=abcdef')).toEqual({ ok: false, reason: 'malformed' });
  });

  it('flags timestamps outside the replay window', () => {
    expect(timestampOutsideTolerance(1000, 1000)).toBe(false);
    expect(timestampOutsideTolerance(1000, 1300)).toBe(false);
    expect(timestampOutsideTolerance(1000, 1301)).toBe(true);
    expect(timestampOutsideTolerance(1601, 1300)).toBe(true);
  });

  it('reads a strict Bearer token and ignores other schemes', () => {
    expect(bearerToken('Bearer jwt-token')).toBe('jwt-token');
    expect(bearerToken('bearer jwt-token')).toBe('jwt-token');
    expect(bearerToken('Basic jwt-token')).toBeNull();
    expect(bearerToken('Bearer')).toBeNull();
    expect(bearerToken(null)).toBeNull();
  });

  it('detects oversized bodies from Content-Length or the raw payload', () => {
    expect(contentLengthTooLarge('100')).toBe(false);
    expect(contentLengthTooLarge('999999')).toBe(true);
    expect(contentLengthTooLarge('nope')).toBe(true);
    expect(bodyTooLarge('{}')).toBe(false);
    expect(bodyTooLarge('x'.repeat(65_537))).toBe(true);
  });
});
