/**
 * Activation codes — the shared, app-agnostic part of the prepaid-license spec
 * (docs/activation-codes.md). Wondral Chemistry and Piano Surge use the same
 * format, normalization, hashing, and expiry rule; only the prefix differs.
 *
 * Email-plus consent: a code is tied to the order's Step Up email (hashed). The
 * grown-up types code + email, we mail a single-use link, and only opening it
 * grants the seat. See docs/activation-codes.md.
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

/** How long an emailed confirmation link works, and holds the code for its account. */
export const CONFIRM_TTL_HOURS = 24;
/** A second email for the same code waits at least this long. */
export const RESEND_WAIT_SECONDS = 60;

/**
 * The default redeem-by deadline of a new batch: the issue date plus 12 calendar
 * months (same rule as the license term). --redeem-by overrides it.
 */
export function defaultRedeemBy(issuedAt: Date): Date {
  return codeLicenseExpiry(issuedAt, CODE_TERM_MONTHS);
}

const EMAIL_RE = /^[^\s@<>()[\],;:\\"]+@[^\s@<>()[\],;:\\"]+\.[^\s@<>()[\],;:\\"]{2,}$/;

/** Trimmed and lowercased; null when it cannot be an email address. */
export function normalizeEmail(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const e = input.trim().toLowerCase();
  if (e.length < 6 || e.length > 254 || !EMAIL_RE.test(e)) return null;
  return e;
}

/**
 * What is stored for the order email: sha256('ww-email:' + codeHash + ':' + email).
 * Per code, so the same address on two codes hashes differently.
 */
export async function activationEmailHash(codeHash: string, email: string): Promise<string | null> {
  const normalized = normalizeEmail(email);
  return normalized ? sha256Hex('ww-email:' + codeHash + ':' + normalized) : null;
}

const B64URL = /^[A-Za-z0-9_-]{43}$/;

/** 256 random bits as base64url (43 characters) for the emailed link. */
export function generateConfirmToken(
  randomBytes: (n: number) => Uint8Array = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n)),
): string {
  const bytes = randomBytes(32);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function isConfirmToken(value: unknown): value is string {
  return typeof value === 'string' && B64URL.test(value);
}

/** Every answer the start and confirm endpoints can give. */
export type RedeemStatus =
  | 'pending'
  | 'redeemed'
  | 'used'
  | 'expired'
  | 'revoked'
  | 'unknown'
  | 'email_mismatch'
  | 'email_invalid'
  | 'email_failed'
  | 'in_progress'
  | 'already_active'
  | 'link_invalid'
  | 'link_used'
  | 'link_expired'
  | 'consent_required'
  | 'unauthenticated'
  | 'rate_limited'
  | 'unavailable'
  | 'error';

export interface RedeemResult {
  status: RedeemStatus;
  /** pending: when the emailed link stops working. redeemed / already_active: when the license ends. */
  expires_at?: string;
}

export const REDEEM_HTTP_STATUS: Record<RedeemStatus, number> = {
  pending: 202,
  redeemed: 200,
  used: 409,
  already_active: 409,
  in_progress: 409,
  expired: 410,
  revoked: 410,
  link_expired: 410,
  link_used: 410,
  link_invalid: 404,
  unknown: 404,
  email_mismatch: 403,
  email_invalid: 400,
  consent_required: 403,
  unauthenticated: 401,
  rate_limited: 429,
  unavailable: 503,
  email_failed: 502,
  error: 500,
};

/** The stored code row, as the decisions need it. */
export interface StoredActivationCode {
  email_hash: string;
  redeemed_at: string | null;
  revoked_at: string | null;
  redeem_by: string | null;
}

/** An emailed confirmation, as the decisions need it. */
export interface StoredConfirmation {
  user_id: string;
  created_at: string;
  expires_at: string;
  used_at: string | null;
  cancelled_at: string | null;
}

const at = (iso: string): number => new Date(iso).getTime();

/**
 * What start_activation_code answers, in the same order as the SQL function
 * (the authority): unknown, email mismatch, used, revoked, expired, held by
 * another account, already licensed, resend too soon, else pending.
 */
export function decideStart(args: {
  code: StoredActivationCode | null;
  emailHash: string;
  userId: string;
  /** The code's open (unused, uncancelled) confirmation, if any. */
  open: StoredConfirmation | null;
  activeUntil: string | null;
  hasActiveLicense: boolean;
  now: Date;
}): RedeemResult {
  const { code, open, now } = args;
  const nowMs = now.getTime();
  if (!code) return { status: 'unknown' };
  if (code.email_hash !== args.emailHash) return { status: 'email_mismatch' };
  if (code.redeemed_at) return { status: 'used' };
  if (code.revoked_at) return { status: 'revoked' };
  if (code.redeem_by && at(code.redeem_by) <= nowMs) return { status: 'expired' };
  const live = open && at(open.expires_at) > nowMs ? open : null;
  if (live && live.user_id !== args.userId) return { status: 'in_progress' };
  if (args.hasActiveLicense) {
    return args.activeUntil ? { status: 'already_active', expires_at: args.activeUntil } : { status: 'already_active' };
  }
  if (live && at(live.created_at) > nowMs - RESEND_WAIT_SECONDS * 1000) return { status: 'rate_limited' };
  return { status: 'pending', expires_at: new Date(nowMs + CONFIRM_TTL_HOURS * 3600 * 1000).toISOString() };
}

/** What confirm_activation_code answers, in the same order as the SQL function. */
export function decideConfirm(args: {
  confirmation: StoredConfirmation | null;
  code: StoredActivationCode | null;
  activeUntil: string | null;
  hasActiveLicense: boolean;
  now: Date;
}): RedeemResult {
  const { confirmation: c, code, now } = args;
  const nowMs = now.getTime();
  if (!c || !code) return { status: 'link_invalid' };
  if (c.used_at) return { status: 'link_used' };
  if (c.cancelled_at || at(c.expires_at) <= nowMs) return { status: 'link_expired' };
  if (code.redeemed_at) return { status: 'used' };
  if (code.revoked_at) return { status: 'revoked' };
  if (code.redeem_by && at(code.redeem_by) <= nowMs) return { status: 'expired' };
  if (args.hasActiveLicense) {
    return args.activeUntil ? { status: 'already_active', expires_at: args.activeUntil } : { status: 'already_active' };
  }
  return { status: 'redeemed', expires_at: codeLicenseExpiry(now).toISOString() };
}
