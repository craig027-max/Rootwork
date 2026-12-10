/// <reference types="@cloudflare/workers-types" />
import { createClient } from '@supabase/supabase-js';
import {
  REDEEM_HTTP_STATUS,
  hashActivationCode,
  sha256Hex,
  type RedeemResult,
  type RedeemStatus,
} from '../../../src/core/activationCode';

interface Env {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

/** What the handler needs from the outside world. Injected so tests run without a network. */
export interface RedeemDeps {
  /** Resolve a Supabase access token to the signed-in user, or null. */
  getUser: (token: string) => Promise<{ id: string; isAnonymous: boolean } | null>;
  /** Call public.redeem_activation_code. Throws { code } on a database error. */
  redeem: (args: { userId: string; codeHash: string; ipHash: string | null }) => Promise<RedeemResult>;
  /** Pause after a failed attempt to slow down guessing. */
  delay: (ms: number) => Promise<void>;
}

const SERVER_STATUSES: ReadonlySet<RedeemStatus> = new Set([
  'redeemed',
  'used',
  'expired',
  'revoked',
  'unknown',
  'already_active',
  'consent_required',
  'rate_limited',
]);

/** PostgREST / Postgres codes that mean the migration has not been applied yet. */
const NOT_INSTALLED_CODES = new Set(['PGRST202', 'PGRST205', '42883', '42P01']);

/** Pause on failures; long enough to blunt guessing, short enough for a typo. */
export const FAILED_ATTEMPT_DELAY_MS = 400;

const reply = (result: RedeemResult): Response =>
  new Response(JSON.stringify(result), {
    status: REDEEM_HTTP_STATUS[result.status],
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

/**
 * POST /api/codes/redeem  { code: string }
 * Auth: Authorization: Bearer <supabase access token>
 *
 * Derives the parent from the verified token, never from the body. Hashes the
 * code here, so plaintext never reaches the database. The SQL function does
 * the atomic redeem + grant; this handler only maps its answer to HTTP.
 * Missing env or a database without the migration answers 503 'unavailable',
 * which the /redeem page shows as "not available yet".
 */
export async function handleRedeem(request: Request, deps: RedeemDeps): Promise<Response> {
  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return reply({ status: 'unauthenticated' });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const raw = body && typeof body === 'object' ? (body as { code?: unknown }).code : undefined;
  const typed = typeof raw === 'string' ? raw : '';

  let user: { id: string; isAnonymous: boolean } | null;
  try {
    user = await deps.getUser(token);
  } catch {
    user = null;
  }
  if (!user || user.isAnonymous) return reply({ status: 'unauthenticated' });

  const codeHash = await hashActivationCode(typed);
  if (!codeHash) {
    await deps.delay(FAILED_ATTEMPT_DELAY_MS);
    return reply({ status: 'unknown' });
  }

  const ip = request.headers.get('CF-Connecting-IP');
  const ipHash = ip ? await sha256Hex(`ww-redeem-ip:${ip}`) : null;

  let result: RedeemResult;
  try {
    result = await deps.redeem({ userId: user.id, codeHash, ipHash });
  } catch (err) {
    const code = (err as { code?: string } | null)?.code ?? '';
    if (NOT_INSTALLED_CODES.has(code)) return reply({ status: 'unavailable' });
    console.error('[codes] redeem failed', code);
    return reply({ status: 'error' });
  }

  if (!SERVER_STATUSES.has(result.status)) return reply({ status: 'error' });
  if (result.status !== 'redeemed' && result.status !== 'already_active') {
    await deps.delay(FAILED_ATTEMPT_DELAY_MS);
  }
  return reply(
    result.expires_at ? { status: result.status, expires_at: result.expires_at } : { status: result.status },
  );
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return reply({ status: 'unavailable' });
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return handleRedeem(request, {
    getUser: async (token) => {
      const { data, error } = await supabase.auth.getUser(token);
      if (error || !data?.user) return null;
      return { id: data.user.id, isAnonymous: data.user.is_anonymous ?? false };
    },
    redeem: async ({ userId, codeHash, ipHash }) => {
      const { data, error } = await supabase.rpc('redeem_activation_code', {
        p_user_id: userId,
        p_code_hash: codeHash,
        p_ip_hash: ipHash,
      });
      if (error) throw error;
      return data as RedeemResult;
    },
    delay: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  });
};
