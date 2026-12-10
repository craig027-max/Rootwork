import { supabase, hasSupabaseConfig } from './supabase';
import type { RedeemResult, RedeemStatus } from './activationCode';
import { SUPPORT_EMAIL } from './receipt';

const KNOWN: ReadonlySet<RedeemStatus> = new Set([
  'redeemed',
  'used',
  'expired',
  'revoked',
  'unknown',
  'already_active',
  'consent_required',
  'unauthenticated',
  'rate_limited',
  'unavailable',
  'error',
]);

/**
 * POST the typed code to /api/codes/redeem with the parent's access token.
 * The server derives the parent from the token and does the atomic redeem.
 * Anything unexpected (no backend, an HTML reply, a network drop) comes back
 * as a status the page can explain, never a thrown error.
 */
export async function redeemActivationCode(code: string): Promise<RedeemResult> {
  if (!hasSupabaseConfig) return { status: 'unavailable' };
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { status: 'unauthenticated' };
  let res: Response;
  try {
    res = await fetch('/api/codes/redeem', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ code }),
    });
  } catch {
    return { status: 'error' };
  }
  const body = (await res.json().catch(() => null)) as Partial<RedeemResult> | null;
  if (!body || typeof body.status !== 'string' || !KNOWN.has(body.status as RedeemStatus)) {
    return { status: res.status === 404 || res.status === 405 ? 'unavailable' : 'error' };
  }
  return typeof body.expires_at === 'string'
    ? { status: body.status as RedeemStatus, expires_at: body.expires_at }
    : { status: body.status as RedeemStatus };
}

/** A license end date in the reader's own time zone, e.g. "January 15, 2028". */
export function formatLicenseEnd(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/** One plain sentence per answer. Shown on /redeem. */
export function redeemMessage(result: RedeemResult): { text: string; error: boolean } | null {
  const until = result.expires_at ? formatLicenseEnd(result.expires_at) : '';
  switch (result.status) {
    case 'redeemed':
      return {
        text: `Code accepted! Single Scholar is unlocked until ${until}. It ends on its own. There is nothing to renew or pay.`,
        error: false,
      };
    case 'already_active':
      return {
        text: until
          ? `This account already has Single Scholar until ${until}. Your code was not used, so keep it.`
          : 'This account already has Single Scholar. Your code was not used, so keep it.',
        error: false,
      };
    case 'used':
      return {
        text: `This code has already been used. Each code works once. If that seems wrong, email ${SUPPORT_EMAIL}.`,
        error: true,
      };
    case 'expired':
    case 'revoked':
      return {
        text: `This code has expired or is no longer active. Email ${SUPPORT_EMAIL} for help.`,
        error: true,
      };
    case 'unknown':
      return { text: 'We don’t recognize that code. Check the letters and try again.', error: true };
    case 'rate_limited':
      return { text: 'Too many tries. Please wait 15 minutes and try again.', error: true };
    case 'unavailable':
      return { text: 'Activation codes aren’t available yet. Please try again later.', error: true };
    case 'error':
      return { text: 'Something went wrong. Check your connection and try again.', error: true };
    default:
      return null;
  }
}

