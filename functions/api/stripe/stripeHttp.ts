/// <reference types="@cloudflare/workers-types" />

/** Stripe's default signed-payload replay window, in seconds. */
export const STRIPE_SIGNATURE_TOLERANCE_SEC = 300;

/** Checkout and webhook bodies are small; anything larger is refused unread of Stripe. */
export const MAX_STRIPE_BODY_BYTES = 65_536;

const NO_STORE = { 'cache-control': 'no-store' } as const;

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', ...NO_STORE },
  });
}

export function textResponse(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { 'content-type': 'text/plain; charset=utf-8', ...NO_STORE },
  });
}

export function methodNotAllowed(): Response {
  return new Response(JSON.stringify({ error: 'method_not_allowed' }), {
    status: 405,
    headers: {
      'content-type': 'application/json',
      allow: 'POST',
      ...NO_STORE,
    },
  });
}

export function jsonError(error: string, status: number): Response {
  return jsonResponse({ error }, status);
}

/**
 * Pull a Bearer token from Authorization. Anything else — missing header,
 * another scheme, extra tokens — is treated as unauthenticated.
 */
export function bearerToken(header: string | null): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header);
  const token = match?.[1]?.trim() ?? '';
  return token.length > 0 ? token : null;
}

export type StripeSignatureHeader =
  | { ok: true; timestamp: number }
  | { ok: false; reason: 'missing' | 'malformed' };

/** Require `t=<unix>,v1=<hex>` (optional extra v0/v1 items). */
export function parseStripeSignatureHeader(header: string | null): StripeSignatureHeader {
  if (header == null || header.trim() === '') return { ok: false, reason: 'missing' };
  const parts = header.split(',').map((part) => part.trim()).filter(Boolean);
  let timestamp: number | null = null;
  let sawV1 = false;
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq <= 0) return { ok: false, reason: 'malformed' };
    const key = part.slice(0, eq);
    const value = part.slice(eq + 1);
    if (key === 't') {
      if (!/^\d+$/.test(value)) return { ok: false, reason: 'malformed' };
      const parsed = Number(value);
      if (!Number.isSafeInteger(parsed) || parsed <= 0) return { ok: false, reason: 'malformed' };
      timestamp = parsed;
    } else if (key === 'v1') {
      if (!/^[0-9a-f]+$/i.test(value) || value.length < 2) return { ok: false, reason: 'malformed' };
      sawV1 = true;
    }
  }
  if (timestamp == null || !sawV1) return { ok: false, reason: 'malformed' };
  return { ok: true, timestamp };
}

export function timestampOutsideTolerance(
  timestamp: number,
  nowSec = Math.floor(Date.now() / 1000),
  toleranceSec = STRIPE_SIGNATURE_TOLERANCE_SEC,
): boolean {
  return Math.abs(nowSec - timestamp) > toleranceSec;
}

export function contentLengthTooLarge(header: string | null, maxBytes = MAX_STRIPE_BODY_BYTES): boolean {
  if (header == null || header.trim() === '') return false;
  if (!/^\d+$/.test(header.trim())) return true;
  return Number(header.trim()) > maxBytes;
}

export function bodyTooLarge(raw: string, maxBytes = MAX_STRIPE_BODY_BYTES): boolean {
  return new TextEncoder().encode(raw).byteLength > maxBytes;
}
