/** @vitest-environment happy-dom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AUTH_INTENT_STORAGE_KEY,
  clearAuthIntent,
  clearAuthIntentPendingCheckout,
  consumeAuthIntent,
  readAuthIntent,
  readAuthIntentDetail,
  saveAuthIntent,
  PASSWORD_RESET_HOLD_KEY,
  clearPasswordResetHold,
  readPasswordResetHold,
  savePasswordResetHold,
} from './authIntentStorage';

describe('authIntentStorage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-01T12:00:00.000Z'));
  });

  afterEach(() => {
    localStorage.clear();
    vi.useRealTimers();
  });

  it('persists only kind and expiry — never email, password, or codes', () => {
    saveAuthIntent('upgrade');
    const raw = localStorage.getItem(AUTH_INTENT_STORAGE_KEY);
    expect(raw).toBeTruthy();
    expect(raw).not.toContain('@');
    expect(raw).not.toContain('password');
    const parsed = JSON.parse(raw!) as { kind: string; exp: number };
    expect(parsed.kind).toBe('upgrade');
    expect(parsed.exp).toBe(Date.now() + 2 * 60 * 60 * 1000);
    expect(Object.keys(parsed).sort()).toEqual(['exp', 'kind']);
  });

  it('can hold a Choose tap on upgrade without PII', () => {
    saveAuthIntent('upgrade', { pendingCheckout: true });
    const raw = localStorage.getItem(AUTH_INTENT_STORAGE_KEY)!;
    expect(raw).not.toContain('@');
    const parsed = JSON.parse(raw) as { kind: string; checkout?: boolean };
    expect(parsed.checkout).toBe(true);
    expect(readAuthIntentDetail()).toEqual({
      kind: 'upgrade',
      pendingCheckout: true,
      pendingPlan: false,
    });
    clearAuthIntentPendingCheckout();
    expect(readAuthIntentDetail()).toEqual({
      kind: 'upgrade',
      pendingCheckout: false,
      pendingPlan: false,
    });
  });

  it('round-trips upgrade, restore, and redeem', () => {
    saveAuthIntent('restore');
    expect(readAuthIntent()).toBe('restore');
    clearAuthIntent();
    saveAuthIntent('redeem');
    expect(consumeAuthIntent()).toBe('redeem');
    expect(readAuthIntent()).toBeNull();
  });

  it('can hold the plan on a redeem intent without storing the code', () => {
    saveAuthIntent('redeem', { pendingPlan: true });
    const raw = localStorage.getItem(AUTH_INTENT_STORAGE_KEY)!;
    expect(raw).not.toContain('@');
    expect(raw).not.toContain('WW-');
    expect(readAuthIntentDetail()).toEqual({
      kind: 'redeem',
      pendingCheckout: false,
      pendingPlan: true,
    });
  });

  it('expires after the two-hour TTL', () => {
    saveAuthIntent('upgrade');
    vi.advanceTimersByTime(2 * 60 * 60 * 1000);
    expect(readAuthIntent()).toBeNull();
    expect(localStorage.getItem(AUTH_INTENT_STORAGE_KEY)).toBeNull();
  });

  it('clears stale payloads with an unknown kind', () => {
    localStorage.setItem(
      AUTH_INTENT_STORAGE_KEY,
      JSON.stringify({ kind: 'secret-code', exp: Date.now() + 999_999 }),
    );
    expect(readAuthIntent()).toBeNull();
    expect(localStorage.getItem(AUTH_INTENT_STORAGE_KEY)).toBeNull();
  });

  it('survives blocked storage without throwing', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    const prev = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', { value: broken, configurable: true });
    expect(() => saveAuthIntent('upgrade')).not.toThrow();
    expect(readAuthIntent()).toBeNull();
    expect(() => clearAuthIntent()).not.toThrow();
    Object.defineProperty(globalThis, 'localStorage', { value: prev, configurable: true });
  });

  it('holds a password reset without storing the email', () => {
    savePasswordResetHold();
    const raw = localStorage.getItem(PASSWORD_RESET_HOLD_KEY);
    expect(raw).toBeTruthy();
    expect(raw).not.toContain('@');
    expect(readPasswordResetHold()).toBe(true);
    vi.advanceTimersByTime(2 * 60 * 60 * 1000);
    expect(readPasswordResetHold()).toBe(false);
    savePasswordResetHold();
    clearPasswordResetHold();
    expect(readPasswordResetHold()).toBe(false);
  });
});