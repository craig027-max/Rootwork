/**
 * Activation codes — the shared, app-agnostic part of the prepaid-license spec
 * (docs/activation-codes.md). Wondral Chemistry and Piano Surge use the same
 * format, normalization, hashing, and expiry rule; only the prefix differs.
 *
 * Format: PREFIX-XXXX-XXXX-XXXX, 12 random characters from a 32-character
 * alphabet with no 0/O/1/I (60 bits of entropy). Only sha256(normalized) is
 * stored. Redemption is case-insensitive and ignores dashes and spaces.
 */

/** 32 characters: digits 2-9 and A-Z without I and O. */
export const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export const CODE_PREFIX = 'WW';
export const CODE_GROUPS = 3;
export const CODE_GROUP_LEN = 4;
export const CODE_BODY_LEN = CODE_GROUPS * CODE_GROUP_LEN;
/** A code-granted Single Scholar lasts exactly this many calendar months. */
export const CODE_TERM_MONTHS = 12;

const BODY_RE = new RegExp(`^[${CODE_ALPHABET}]{${CODE_BODY_LEN}}$`);

/** A fresh random code, grouped for reading aloud: WW-XXXX-XXXX-XXXX. */
export function generateActivationCode(
  randomBytes: (n: number) => Uint8Array = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n)),
): string {
  // 256 is a multiple of 32, so byte % 32 is unbiased.
  const bytes = randomBytes(CODE_BODY_LEN);
  let body = '';
  for (let i = 0; i < CODE_BODY_LEN; i++) body += CODE_ALPHABET[(bytes[i] ?? 0) % 32];
  return formatActivationCode(CODE_PREFIX + body);
}

/** WWABCD... -> WW-ABCD-EFGH-JKLM. Input must already be normalized. */
export function formatActivationCode(normalized: string): string {
  const body = normalized.slice(CODE_PREFIX.length);
  const groups: string[] = [];
  for (let i = 0; i < body.length; i += CODE_GROUP_LEN) groups.push(body.slice(i, i + CODE_GROUP_LEN));
  return [CODE_PREFIX, ...groups].join('-');
}

/**
 * The canonical form that is hashed: uppercase, dashes and whitespace removed,
 * prefix included. A typed code without the prefix gets it added. Returns null
 * when the result cannot be a real code (wrong length or a character outside
 * the alphabet), so the server can answer "not recognized" without a lookup.
 */
export function normalizeActivationCode(input: string): string | null {
  if (typeof input !== 'string' || input.length > 64) return null;
  let s = input.toUpperCase().replace(/[\s\-\u2010-\u2015]/g, '');
  if (s.length === CODE_BODY_LEN) s = CODE_PREFIX + s;
  if (s.length !== CODE_PREFIX.length + CODE_BODY_LEN || !s.startsWith(CODE_PREFIX)) return null;
  return BODY_RE.test(s.slice(CODE_PREFIX.length)) ? s : null;
}

/** sha256 hex of a string (Web Crypto: browser, Workers, and Node 20+). */
export async function sha256Hex(text: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** The stored hash of a code, or null when the input is not a well-formed code. */
export async function hashActivationCode(input: string): Promise<string | null> {
  const normalized = normalizeActivationCode(input);
  return normalized ? sha256Hex(normalized) : null;
}

/**
 * Expiry of a code-granted license: exactly CODE_TERM_MONTHS calendar months
 * after redemption, same clock time (UTC), clamped to the month's last day
 * (Feb 29 -> Feb 28). Mirrors Postgres `timestamptz + interval '12 months'`
 * in a UTC session, which is what the redeem function stores.
 */
export function codeLicenseExpiry(redeemedAt: Date, months: number = CODE_TERM_MONTHS): Date {
  const y = redeemedAt.getUTCFullYear();
  const m = redeemedAt.getUTCMonth() + months;
  const targetYear = y + Math.floor(m / 12);
  const targetMonth = ((m % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const day = Math.min(redeemedAt.getUTCDate(), lastDay);
  return new Date(
    Date.UTC(
      targetYear,
      targetMonth,
      day,
      redeemedAt.getUTCHours(),
      redeemedAt.getUTCMinutes(),
      redeemedAt.getUTCSeconds(),
      redeemedAt.getUTCMilliseconds(),
    ),
  );
}

/** Every answer the redeem endpoint can give. */
export type RedeemStatus =
  | 'redeemed'
  | 'used'
  | 'expired'
  | 'revoked'
  | 'unknown'
  | 'already_active'
  | 'consent_required'
  | 'unauthenticated'
  | 'rate_limited'
  | 'unavailable'
  | 'error';

export interface RedeemResult {
  status: RedeemStatus;
  /** ISO time the license ends (redeemed / already_active). */
  expires_at?: string;
}

export const REDEEM_HTTP_STATUS: Record<RedeemStatus, number> = {
  redeemed: 200,
  used: 409,
  already_active: 409,
  expired: 410,
  revoked: 410,
  unknown: 404,
  consent_required: 403,
  unauthenticated: 401,
  rate_limited: 429,
  unavailable: 503,
  error: 500,
};

/** The stored code row, as the redeem decision needs it. */
export interface StoredActivationCode {
  redeemed_at: string | null;
  revoked_at: string | null;
  redeem_by: string | null;
}

/**
 * The redeem decision for one code, in the same order as the SQL function
 * public.redeem_activation_code (the authority). Used by tests and as the
 * reference for the sibling apps.
 */
export function decideRedeem(args: {
  code: StoredActivationCode | null;
  activeUntil: string | null;
  hasActiveLicense: boolean;
  now: Date;
}): RedeemResult {
  const { code, now } = args;
  if (!code) return { status: 'unknown' };
  if (code.redeemed_at) return { status: 'used' };
  if (code.revoked_at) return { status: 'revoked' };
  if (code.redeem_by && new Date(code.redeem_by).getTime() <= now.getTime()) return { status: 'expired' };
  if (args.hasActiveLicense) {
    return args.activeUntil ? { status: 'already_active', expires_at: args.activeUntil } : { status: 'already_active' };
  }
  return { status: 'redeemed', expires_at: codeLicenseExpiry(now).toISOString() };
}
