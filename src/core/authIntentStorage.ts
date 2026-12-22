/** Non-PII parent auth intent across an email-confirmation page load (localStorage). */
export type AuthIntentKind = 'upgrade' | 'restore' | 'redeem';

export const AUTH_INTENT_STORAGE_KEY = 'wondral:authIntent:v1';

const TTL_MS = 2 * 60 * 60 * 1000;

type StoredAuthIntent = {
  kind: AuthIntentKind;
  exp: number;
};

function readRaw(): StoredAuthIntent | null {
  try {
    const raw = globalThis.localStorage?.getItem(AUTH_INTENT_STORAGE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { kind?: unknown; exp?: unknown };
    if (v.kind !== 'upgrade' && v.kind !== 'restore' && v.kind !== 'redeem') {
      clearAuthIntent();
      return null;
    }
    const exp = typeof v.exp === 'number' && Number.isFinite(v.exp) ? v.exp : 0;
    if (exp <= Date.now()) {
      clearAuthIntent();
      return null;
    }
    return { kind: v.kind, exp };
  } catch {
    return null;
  }
}

/** Save which grown-up flow should resume after the parent confirms their email. */
export function saveAuthIntent(kind: AuthIntentKind): void {
  try {
    if (!globalThis.localStorage) return;
    const payload: StoredAuthIntent = { kind, exp: Date.now() + TTL_MS };
    localStorage.setItem(AUTH_INTENT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // private mode / blocked storage
  }
}

/** Read the saved intent if it has not expired. */
export function readAuthIntent(): AuthIntentKind | null {
  return readRaw()?.kind ?? null;
}

/** Read and remove the saved intent (after routing has consumed it). */
export function consumeAuthIntent(): AuthIntentKind | null {
  const kind = readRaw()?.kind ?? null;
  if (kind) clearAuthIntent();
  return kind;
}

export function clearAuthIntent(): void {
  try {
    globalThis.localStorage?.removeItem(AUTH_INTENT_STORAGE_KEY);
  } catch {
    // ignore
  }
}