/** Non-PII parent auth intent across an email-confirmation page load (localStorage). */
export type AuthIntentKind = 'upgrade' | 'restore' | 'redeem';

export const AUTH_INTENT_STORAGE_KEY = 'wondral:authIntent:v1';

const TTL_MS = 2 * 60 * 60 * 1000;

type StoredAuthIntent = {
  kind: AuthIntentKind;
  exp: number;
  /** True when the parent tapped Choose Single Scholar before sign-up (upgrade only). */
  checkout?: boolean;
  /** True when Have a code? started on the plan, so the plan is still waiting. */
  plan?: boolean;
};

export type AuthIntentDetail = {
  kind: AuthIntentKind;
  pendingCheckout: boolean;
  pendingPlan: boolean;
};

function readRaw(): StoredAuthIntent | null {
  try {
    const raw = globalThis.localStorage?.getItem(AUTH_INTENT_STORAGE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { kind?: unknown; exp?: unknown; checkout?: unknown; plan?: unknown };
    if (v.kind !== 'upgrade' && v.kind !== 'restore' && v.kind !== 'redeem') {
      clearAuthIntent();
      return null;
    }
    const exp = typeof v.exp === 'number' && Number.isFinite(v.exp) ? v.exp : 0;
    if (exp <= Date.now()) {
      clearAuthIntent();
      return null;
    }
    const checkout =
      v.kind === 'upgrade' && v.checkout === true ? true : undefined;
    const plan = v.kind === 'redeem' && v.plan === true ? true : undefined;
    return { kind: v.kind, exp, checkout, plan };
  } catch {
    return null;
  }
}

/** Save which grown-up flow should resume after the parent confirms their email. */
export function saveAuthIntent(
  kind: AuthIntentKind,
  opts?: { pendingCheckout?: boolean; pendingPlan?: boolean },
): void {
  try {
    if (!globalThis.localStorage) return;
    const existing = readRaw();
    const exp =
      existing?.kind === kind ? existing.exp : Date.now() + TTL_MS;
    const payload: StoredAuthIntent = { kind, exp };
    if (kind === 'upgrade' && opts?.pendingCheckout) {
      payload.checkout = true;
    }
    if (kind === 'redeem' && opts?.pendingPlan) {
      payload.plan = true;
    }
    localStorage.setItem(AUTH_INTENT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // private mode / blocked storage
  }
}

/** Drop a held Choose tap on the stored upgrade intent without clearing upgrade/restore/redeem. */
export function clearAuthIntentPendingCheckout(): void {
  try {
    const raw = readRaw();
    if (!raw || raw.kind !== 'upgrade' || !raw.checkout) return;
    const rest: StoredAuthIntent = { kind: raw.kind, exp: raw.exp };
    localStorage.setItem(AUTH_INTENT_STORAGE_KEY, JSON.stringify(rest));
  } catch {
    // ignore
  }
}

/** Read the saved intent if it has not expired. */
export function readAuthIntent(): AuthIntentKind | null {
  return readRaw()?.kind ?? null;
}

/** Kind plus whether a Choose tap or the plan was held. */
export function readAuthIntentDetail(): AuthIntentDetail | null {
  const raw = readRaw();
  if (!raw) return null;
  return {
    kind: raw.kind,
    pendingCheckout: raw.kind === 'upgrade' && raw.checkout === true,
    pendingPlan: raw.kind === 'redeem' && raw.plan === true,
  };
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

/** Same-browser hold so a password-reset link does not drop the plan. */
export const PASSWORD_RESET_HOLD_KEY = 'wondral:passwordResetHold:v1';

const RESET_HOLD_TTL_MS = 2 * 60 * 60 * 1000;

export function savePasswordResetHold(): void {
  try {
    if (!globalThis.localStorage) return;
    localStorage.setItem(
      PASSWORD_RESET_HOLD_KEY,
      JSON.stringify({ exp: Date.now() + RESET_HOLD_TTL_MS }),
    );
  } catch {
    // private mode / blocked storage
  }
}

export function readPasswordResetHold(): boolean {
  try {
    const raw = globalThis.localStorage?.getItem(PASSWORD_RESET_HOLD_KEY);
    if (!raw) return false;
    const v = JSON.parse(raw) as { exp?: unknown };
    const exp = typeof v.exp === 'number' && Number.isFinite(v.exp) ? v.exp : 0;
    if (exp <= Date.now()) {
      clearPasswordResetHold();
      return false;
    }
    return true;
  } catch {
    clearPasswordResetHold();
    return false;
  }
}

export function clearPasswordResetHold(): void {
  try {
    globalThis.localStorage?.removeItem(PASSWORD_RESET_HOLD_KEY);
  } catch {
    // ignore
  }
}