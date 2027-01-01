/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import type { User } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Entitlement, Profile } from '../core/supabase';

const profiles = vi.hoisted(() => ({
  current: null as Profile | null,
  entitlement: null as Entitlement | null,
}));

vi.mock('../core/checkoutEnabled', () => ({ checkoutEnabled: () => false }));
vi.mock('../core/checkout', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/checkout')>();
  return { ...actual, consumeCheckoutReturn: () => null, pollEntitlementUnlock: async () => false };
});
vi.mock('../app/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../app/hooks')>();
  return { ...actual, hasSupabaseConfig: true, useShowUpgrade: () => true };
});
vi.mock('../core/entitlement', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/entitlement')>();
  return {
    ...actual,
    getEntitlement: vi.fn(async () => profiles.entitlement),
  };
});
vi.mock('../core/profile', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/profile')>();
  return {
    ...actual,
    getProfile: vi.fn(async () => profiles.current),
    getStudentProfiles: vi.fn(async () => []),
    updateProfile: vi.fn(async (_id: string, updates: Partial<Profile>) => {
      if (!profiles.current) return;
      profiles.current = { ...profiles.current, ...updates };
    }),
  };
});

import { App } from '../app/App';
import {
  AUTH_INTENT_STORAGE_KEY,
  clearAuthIntent,
  saveAuthIntent,
} from '../core/authIntentStorage';
import { loadAccountAfterSignIn } from '../core/hydrate';
import { PENDING_UPGRADE_KEY, restorePersistedAuthIntent, useWondralStore } from '../app/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function profile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: 'parent_1',
    display_name: null,
    grade_level: null,
    role: null,
    consent_at: null,
    consent_method: null,
    vpc_payment_ref: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('email confirmation resumes grown-up checkout intents', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    sessionStorage.clear();
    localStorage.clear();
    profiles.current = profile();
    profiles.entitlement = null;
    useWondralStore.setState({
      ...snapshot,
      authStatus: 'signed-out',
      authUser: null,
      profile: null,
      entitlement: null,
      entitlementLoaded: true,
      view: 'home',
      pendingUpgrade: false,
      pendingRestore: false,
      pendingRedeemCode: null,
      pendingRedeemEmail: null,
      pendingRedeemIntent: false,
      parentGateAt: null,
      students: [],
      activeStudentId: null,
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    reactRoot = createRoot(host);
  });

  afterEach(() => {
    act(() => {
      reactRoot?.unmount();
    });
    host?.remove();
    sessionStorage.clear();
    localStorage.clear();
    useWondralStore.setState(snapshot, true);
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<App />);
    });
  }

  async function arriveFromEmailConfirm() {
    saveAuthIntent('upgrade');
    sessionStorage.removeItem(PENDING_UPGRADE_KEY);
    await act(async () => {
      useWondralStore.getState().applyAuthUser({
        id: 'parent_1',
        email: 'parent@example.com',
        is_anonymous: false,
      } as User);
      restorePersistedAuthIntent();
      await loadAccountAfterSignIn();
      useWondralStore.getState().passParentGate();
    });
  }

  it('returns a new parent to consent after Go Premium, simulating email confirmation', async () => {
    await arriveFromEmailConfirm();
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().view).toBe('consent');
    expect(sessionStorage.getItem(PENDING_UPGRADE_KEY)).toBe('1');
    expect(localStorage.getItem(AUTH_INTENT_STORAGE_KEY)).toBeNull();

    await show();
    expect(document.body.textContent).toContain('Parental consent');
    expect(document.body.textContent).not.toContain('$49');
  });

  it('resumes Already bought? after email confirmation', async () => {
    profiles.current = profile({
      role: 'parent',
      consent_at: '2026-06-01T00:00:00.000Z',
      consent_method: 'checkbox',
    });
    saveAuthIntent('restore');
    await act(async () => {
      useWondralStore.getState().applyAuthUser({
        id: 'parent_1',
        email: 'parent@example.com',
        is_anonymous: false,
      } as User);
      restorePersistedAuthIntent();
      await loadAccountAfterSignIn();
    });
    expect(localStorage.getItem(AUTH_INTENT_STORAGE_KEY)).toBeNull();
    expect(useWondralStore.getState().pendingRestore).toBe(true);
    await show();
    await act(async () => {
      useWondralStore.getState().passParentGate();
    });
    expect(useWondralStore.getState().view).toBe('paywall');
    expect(document.body.textContent).toContain('Single Scholar');
  });

  it('resumes redeem after email confirmation through consent', async () => {
    saveAuthIntent('redeem');
    await act(async () => {
      useWondralStore.getState().applyAuthUser({
        id: 'parent_1',
        email: 'parent@example.com',
        is_anonymous: false,
      } as User);
      restorePersistedAuthIntent();
      await loadAccountAfterSignIn();
    });
    expect(useWondralStore.getState().pendingRedeemIntent).toBe(true);
    expect(localStorage.getItem(AUTH_INTENT_STORAGE_KEY)).toBeNull();
    expect(useWondralStore.getState().view).toBe('consent');
    await act(async () => {
      useWondralStore.getState().passParentGate();
    });
    await show();
    expect(document.body.textContent).toContain('Parental consent');

    const box = document.querySelector('input[type="checkbox"]');
    if (!(box instanceof HTMLInputElement)) throw new Error('missing consent checkbox');
    await act(async () => {
      box.click();
    });
    const consent = [...document.querySelectorAll('button')].find(
      (el) => el.textContent === 'I consent — continue',
    );
    if (!consent) throw new Error('missing consent button');
    await act(async () => {
      consent.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(useWondralStore.getState().view).toBe('redeem');
    clearAuthIntent();
  });

  it('keeps the plan waiting when a code from the plan is confirmed by email', async () => {
    saveAuthIntent('redeem', { pendingPlan: true });
    await act(async () => {
      useWondralStore.getState().applyAuthUser({
        id: 'parent_1',
        email: 'parent@example.com',
        is_anonymous: false,
      } as User);
      restorePersistedAuthIntent();
      await loadAccountAfterSignIn();
    });
    expect(useWondralStore.getState().pendingRedeemIntent).toBe(true);
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().view).toBe('consent');
    await act(async () => {
      useWondralStore.getState().passParentGate();
    });
    await show();
    expect(document.body.textContent).toContain('Parental consent');
    expect(document.querySelector('[data-screen="consent-next"]')).toBeNull();
    expect(document.body.textContent).not.toContain('$49');
  });

  it('does not send an upgrade parent back to kid home', async () => {
    await arriveFromEmailConfirm();
    expect(useWondralStore.getState().view).toBe('consent');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
  });
});