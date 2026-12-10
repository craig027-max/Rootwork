/// <reference types="@cloudflare/workers-types" />
import { createClient } from '@supabase/supabase-js';
import { isConfirmToken, sha256Hex, type RedeemResult, type RedeemStatus } from '../../../src/core/activationCode';
import { FAILED_ATTEMPT_DELAY_MS, NOT_INSTALLED_CODES, reply } from './codesHttp';

interface Env {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

export interface ConfirmDeps {
  /** Call public.confirm_activation_code. Throws { code } on a database error. */
  confirm: (args: { tokenHash: string; ipHash: string | null }) => Promise<RedeemResult>;
  delay: (ms: number) => Promise<void>;
}

const STATUSES: ReadonlySet<RedeemStatus> = new Set([
  'redeemed',
  'used',
  'expired',
  'revoked',
  'already_active',
  'link_invalid',
  'link_used',
  'link_expired',
  'consent_required',
  'rate_limited',
]);

/**
 * POST /api/codes/confirm  { token: string }
 * No sign-in: the emailed token is the proof (256 random bits, single use,
 * 24 hours, only sent to the order's email). The seat goes to the account that
 * started the confirmation, never to whoever opens the link. Only a hash of
 * the token reaches the database.
 */
export async function handleConfirm(request: Request, deps: ConfirmDeps): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const raw = body && typeof body === 'object' ? (body as { token?: unknown }).token : undefined;
  if (!isConfirmToken(raw)) {
    await deps.delay(FAILED_ATTEMPT_DELAY_MS);
    return reply({ status: 'link_invalid' });
  }
  const ip = request.headers.get('CF-Connecting-IP');
  const ipHash = ip ? await sha256Hex(`ww-redeem-ip:${ip}`) : null;

  let result: RedeemResult;
  try {
    result = await deps.confirm({ tokenHash: await sha256Hex(raw), ipHash });
  } catch (err) {
    const code = (err as { code?: string } | null)?.code ?? '';
    if (NOT_INSTALLED_CODES.has(code)) return reply({ status: 'unavailable' });
    console.error('[codes] confirm failed', code);
    return reply({ status: 'error' });
  }
  if (!STATUSES.has(result.status)) return reply({ status: 'error' });
  if (result.status === 'link_invalid') await deps.delay(FAILED_ATTEMPT_DELAY_MS);
  return reply(result.expires_at ? { status: result.status, expires_at: result.expires_at } : { status: result.status });
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return reply({ status: 'unavailable' });
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return handleConfirm(request, {
    confirm: async ({ tokenHash, ipHash }) => {
      const { data, error } = await supabase.rpc('confirm_activation_code', {
        p_token_hash: tokenHash,
        p_ip_hash: ipHash,
      });
      if (error) throw error;
      return data as RedeemResult;
    },
    delay: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  });
};
