/// <reference types="@cloudflare/workers-types" />
import { createClient } from '@supabase/supabase-js';
import {
  CONFIRM_TTL_HOURS,
  activationEmailHash,
  generateConfirmToken,
  hashActivationCode,
  normalizeEmail,
  sha256Hex,
  type RedeemResult,
  type RedeemStatus,
} from '../../../src/core/activationCode';
import { SUPPORT_EMAIL } from '../../../src/core/receipt';
import { FAILED_ATTEMPT_DELAY_MS, NOT_INSTALLED_CODES, reply } from './codesHttp';
import { confirmationEmail, mailerFromEnv, type MailEnv, type Mailer } from './mailer';

interface Env extends MailEnv {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  APP_BASE_URL?: string;
}

/** What the handler needs from the outside world. Injected so tests run without a network or real email. */
export interface StartDeps {
  /** Resolve a Supabase access token to the signed-in user, or null. */
  getUser: (token: string) => Promise<{ id: string; isAnonymous: boolean } | null>;
  /** Call public.start_activation_code. Throws { code } on a database error. */
  start: (args: {
    userId: string;
    codeHash: string;
    emailHash: string;
    ipHash: string | null;
    tokenHash: string;
  }) => Promise<RedeemResult>;
  /** Drop the hold when the email could not be sent. */
  cancel: (tokenHash: string) => Promise<void>;
  /** null = email is not set up: nothing is attempted and the page says "not available yet". */
  mailer: Mailer | null;
  /** Where the emailed link points, e.g. https://words.wondral.app */
  origin: string;
  /** The token for the emailed link. Injected for tests. */
  newToken?: () => string;
  /** Pause after a failed attempt to slow down guessing. */
  delay: (ms: number) => Promise<void>;
}

const STATUSES: ReadonlySet<RedeemStatus> = new Set([
  'pending',
  'used',
  'expired',
  'revoked',
  'unknown',
  'email_mismatch',
  'in_progress',
  'already_active',
  'consent_required',
  'rate_limited',
]);

/** Answers that are not the family's mistake and need no slow-down. */
const NO_DELAY: ReadonlySet<RedeemStatus> = new Set(['pending', 'already_active', 'rate_limited']);

/**
 * POST /api/codes/start  { code: string, email: string }
 * Auth: Authorization: Bearer <supabase access token>
 *
 * Step 1 of email-plus consent. Derives the parent from the verified token,
 * hashes the code and email here (plaintext never reaches the database), and
 * calls start_activation_code. On a match it emails a single-use link to the
 * address the family typed (which is the order's address, since it matched).
 * It never grants a seat and never consumes the code.
 * No email provider, no env, or no migration all answer 503 'unavailable'.
 */
export async function handleStart(request: Request, deps: StartDeps): Promise<Response> {
  if (!deps.mailer) return reply({ status: 'unavailable' });

  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return reply({ status: 'unauthenticated' });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const fields = body && typeof body === 'object' ? (body as { code?: unknown; email?: unknown }) : {};

  let user: { id: string; isAnonymous: boolean } | null;
  try {
    user = await deps.getUser(token);
  } catch {
    user = null;
  }
  if (!user || user.isAnonymous) return reply({ status: 'unauthenticated' });

  const email = normalizeEmail(fields.email);
  if (!email) return reply({ status: 'email_invalid' });

  const codeHash = await hashActivationCode(typeof fields.code === 'string' ? fields.code : '');
  if (!codeHash) {
    await deps.delay(FAILED_ATTEMPT_DELAY_MS);
    return reply({ status: 'unknown' });
  }
  const emailHash = await activationEmailHash(codeHash, email);
  if (!emailHash) return reply({ status: 'email_invalid' });

  const ip = request.headers.get('CF-Connecting-IP');
  const ipHash = ip ? await sha256Hex(`ww-redeem-ip:${ip}`) : null;
  const linkToken = (deps.newToken ?? generateConfirmToken)();
  const tokenHash = await sha256Hex(linkToken);

  let result: RedeemResult;
  try {
    result = await deps.start({ userId: user.id, codeHash, emailHash, ipHash, tokenHash });
  } catch (err) {
    const code = (err as { code?: string } | null)?.code ?? '';
    if (NOT_INSTALLED_CODES.has(code)) return reply({ status: 'unavailable' });
    console.error('[codes] start failed', code);
    return reply({ status: 'error' });
  }
  if (!STATUSES.has(result.status)) return reply({ status: 'error' });

  if (result.status === 'pending') {
    try {
      await deps.mailer.send(
        confirmationEmail({
          to: email,
          link: `${deps.origin}/redeem?confirm=${linkToken}`,
          supportEmail: SUPPORT_EMAIL,
          hours: CONFIRM_TTL_HOURS,
        }),
      );
    } catch {
      console.error('[codes] confirmation email failed');
      try {
        await deps.cancel(tokenHash);
      } catch {
        // The hold ends by itself at expiry.
      }
      return reply({ status: 'email_failed' });
    }
  } else if (!NO_DELAY.has(result.status)) {
    await deps.delay(FAILED_ATTEMPT_DELAY_MS);
  }
  return reply(result.expires_at ? { status: result.status, expires_at: result.expires_at } : { status: result.status });
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const mailer = mailerFromEnv(env);
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY || !mailer) return reply({ status: 'unavailable' });
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return handleStart(request, {
    mailer,
    // Built from the real serving origin (or a configured base), never a client header.
    origin: env.APP_BASE_URL ?? new URL(request.url).origin,
    getUser: async (token) => {
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data?.user) return null;
      return { id: data.user.id, isAnonymous: data.user.is_anonymous ?? false };
    },
    start: async ({ userId, codeHash, emailHash, ipHash, tokenHash }) => {
      const { data, error } = await supabase.rpc('start_activation_code', {
        p_user_id: userId,
        p_code_hash: codeHash,
        p_email_hash: emailHash,
        p_ip_hash: ipHash,
        p_token_hash: tokenHash,
      });
      if (error) throw error;
      return data as RedeemResult;
    },
    cancel: async (tokenHash) => {
      await supabase.rpc('cancel_activation_confirmation', { p_token_hash: tokenHash });
    },
    delay: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  });
};
