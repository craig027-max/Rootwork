import { supabase, hasSupabaseConfig } from './supabase';
import type { RedeemResult, RedeemStatus } from './activationCode';
import { SUPPORT_EMAIL } from './receipt';

const KNOWN: ReadonlySet<RedeemStatus> = new Set([
  'pending',
  'redeemed',
  'used',
  'expired',
  'revoked',
  'unknown',
  'email_mismatch',
  'email_invalid',
  'email_failed',
  'in_progress',
  'already_active',
  'link_invalid',
  'link_used',
  'link_expired',
  'consent_required',
  'unauthenticated',
  'rate_limited',
  'unavailable',
  'error',
]);

async function post(path: string, headers: Record<string, string>, body: unknown): Promise<RedeemResult> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
    });
  } catch {
    return { status: 'error' };
  }
  const parsed = (await res.json().catch(() => null)) as Partial<RedeemResult> | null;
  if (!parsed || typeof parsed.status !== 'string' || !KNOWN.has(parsed.status as RedeemStatus)) {
    // No function behind the path (old build, preview without Functions): not available yet.
    return { status: res.status === 404 || res.status === 405 ? 'unavailable' : 'error' };
  }
  return typeof parsed.expires_at === 'string'
    ? { status: parsed.status as RedeemStatus, expires_at: parsed.expires_at }
    : { status: parsed.status as RedeemStatus };
}

/**
 * Step 1: send the typed code and the order email with the parent's access
 * token. On a match the server emails a link and answers 'pending'. No seat is
 * granted and the code is not used yet. Anything unexpected (no backend, an
 * HTML reply, a network drop) comes back as a status the page can explain.
 */
export async function startActivation(code: string, email: string): Promise<RedeemResult> {
  if (!hasSupabaseConfig) return { status: 'unavailable' };
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return { status: 'unauthenticated' };
  return post('/api/codes/start', { authorization: `Bearer ${token}` }, { code, email });
}

/** Step 2: the emailed link was opened. No sign-in needed; the token is the proof. */
export async function confirmActivation(token: string): Promise<RedeemResult> {
  return post('/api/codes/confirm', {}, { token });
}

/**
 * Pick up ?confirm=<token> from the address bar on first load and remove it
 * from the URL, so the token is not left in history or shared by a copy/paste.
 */
export function consumeConfirmLink(): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const token = params.get('confirm');
  if (token === null) return null;
  params.delete('confirm');
  const qs = params.toString();
  window.history.replaceState({}, '', window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash);
  return token.slice(0, 128);
}

/** A license end date in the reader's own time zone, e.g. "January 15, 2028". */
export function formatLicenseEnd(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/** One plain sentence per answer. Shown on /redeem. */
export function redeemMessage(result: RedeemResult, email = ''): { text: string; error: boolean } | null {
  const until = result.expires_at ? formatLicenseEnd(result.expires_at) : '';
  switch (result.status) {
    case 'pending':
      return {
        text: `Check your email. We sent a confirmation link to ${email || 'that address'}. It works once and lasts 24 hours. Your code isn’t used until you open it.`,
        error: false,
      };
    case 'redeemed':
      return {
        text: `Confirmed! Single Scholar is unlocked until ${until}. It ends on its own. There is nothing to renew or pay.`,
        error: false,
      };
    case 'already_active':
      return {
        text: until
          ? `This account already has Single Scholar until ${until}. Your code was not used, so keep it.`
          : 'This account already has Single Scholar. Your code was not used, so keep it.',
        error: false,
      };
    case 'email_mismatch':
      return { text: 'That email doesn’t match this code’s order. Use the email the order was placed with.', error: true };
    case 'email_invalid':
      return { text: 'Enter the email address from your order.', error: true };
    case 'email_failed':
      return { text: 'We couldn’t send the email. Please try again in a moment.', error: true };
    case 'in_progress':
      return {
        text: `This code is being confirmed by another account. Try again tomorrow, or email ${SUPPORT_EMAIL}.`,
        error: true,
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
    case 'link_expired':
      return {
        text: 'This confirmation link has expired or was replaced by a newer one. Enter your code and email again to get a new link.',
        error: true,
      };
    case 'link_used':
      return {
        text: `This confirmation link was already used. If your account isn’t unlocked, sign in or email ${SUPPORT_EMAIL}.`,
        error: true,
      };
    case 'link_invalid':
      return { text: 'We don’t recognize this link. Enter your code and email again to get a new one.', error: true };
    case 'rate_limited':
      return { text: 'Too many tries. Please wait a few minutes and try again.', error: true };
    case 'unavailable':
      return { text: 'Activation codes aren’t available yet. Please try again later.', error: true };
    case 'error':
      return { text: 'Something went wrong. Check your connection and try again.', error: true };
    default:
      return null;
  }
}
