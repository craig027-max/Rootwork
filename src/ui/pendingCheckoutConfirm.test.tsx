/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import type { User } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Entitlement, Profile } from '../core/supabase';

const mocks = vi.hoisted(() => ({
  profile: null as Profile | null,
  entitlement: null as Entitlement | null,
  startCheckout: vi.fn(),
}));

vi.mock('../core/checkoutEnabled', () => ({ checkoutEnabled: () => true }));
vi.mock('../core/checkout', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/checkout')>();
  return {
    ...actual,
    startCheckout: mocks.startCheckout,
    consumeCheckoutReturn: () => null,
    pollEntitlementUnlock: async () => false,
  };
});
vi.mock('../app/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../app/hooks')>();
  return { ...actual, hasSupabaseConfig: true, useShowUpgrade: () => true };
});
vi.mock('../core/entitlement', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/entitlement')>();
  return {
    ...actual,
    getEntitlement: vi.fn(async () => mocks.entitlement),
  };
});
vi.mock('../core/profile', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/profile')>();
  return {
    ...actual,
    getProfile: vi.fn(async () => mocks.profile),
    getStudentProfiles: vi.fn(async () => []),
    updateProfile: vi.fn(async (_id: string, updates: Partial<Profile>) => {
      if (!mocks.profile) return;
      mocks.profile = { ...mocks.profile, ...updates };
    }),
  };
});

import { App } from '../app/App';
import { AUTH_INTENT_STORAGE_KEY, saveAuthIntent } from '../core/authIntentStorage';
import { loadAccountAfterSignIn } from '../core/hydrate';
import {
  PENDING_CHECKOUT_KEY,
  PENDING_UPGRADE_KEY,
  restorePersistedAuthIntent,
  useWondralStore,
} from '../app/store';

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

const CONSENTED = {
  role: 'parent' as const,
  consent_at: '2026-06-01T00:00:00.000Z',
  consent_method: 'checkbox' as const,
};

describe('pending Choose survives email confirmation', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    sessionStorage.clear();
    localStorage.clear();
    mocks.startCheckout.mockReset();
    mocks.startCheckout.mockResolvedValue(undefined);
    mocks.profile = profile();
    mocks.entitlement = null;
    useWondralStore.setState({
      ...snapshot,
      authStatus: 'signed-out',
      authUser: null,
      profile: null,
      entitlement: null,
      entitlementLoaded: true,
      view: 'home',
      parentGateAt: null,
      pendingUpgrade: false,
      pendingCheckout: false,
      pendingRestore: false,
      askOpen: false,
      checkoutNotice: null,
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

  async function click(label: string) {
    const button = [...document.querySelectorAll('button')].find((el) =>
      (el.textContent ?? '').includes(label),
    );
    if (!button) throw new Error(`missing button ${label}`);
    await act(async () => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  async function completeConsent() {
    const box = document.querySelector('input[type="checkbox"]');
    if (!(box instanceof HTMLInputElement)) throw new Error('missing consent checkbox');
    await act(async () => {
      box.click();
    });
    await click('I consent — continue');
    await act(async () => {
      await new Promise((r) => setTimeout(r, 5));
    });
  }

  async function arriveFromEmailConfirm(opts: { pendingCheckout: boolean }) {
    saveAuthIntent('upgrade', { pendingCheckout: opts.pendingCheckout });
    sessionStorage.removeItem(PENDING_UPGRADE_KEY);
    sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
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

  it('restores pendingCheckout after confirmation and resumes checkout once on the plan', async () => {
    await arriveFromEmailConfirm({ pendingCheckout: true });
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().pendingCheckout).toBe(true);
    expect(sessionStorage.getItem(PENDING_CHECKOUT_KEY)).toBe('1');
    expect(useWondralStore.getState().view).toBe('consent');

    await show();
    await completeConsent();
    expect(useWondralStore.getState().view).toBe('paywall');
    expect(mocks.startCheckout).toHaveBeenCalledTimes(1);
    expect(useWondralStore.getState().pendingCheckout).toBe(false);
  });

  it('Go Premium without Choose does not auto-start checkout after confirmation', async () => {
    await arriveFromEmailConfirm({ pendingCheckout: false });
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().pendingCheckout).toBe(false);
    expect(useWondralStore.getState().view).toBe('consent');

    mocks.profile = profile(CONSENTED);
    useWondralStore.setState({ profile: profile(CONSENTED) });
    await show();
    await completeConsent();
    expect(useWondralStore.getState().view).toBe('paywall');
    await act(async () => {
      await new Promise((r) => setTimeout(r, 5));
    });
    expect(mocks.startCheckout).not.toHaveBeenCalled();
  });

  it('dropping the upgrade clears a persisted Choose flag', async () => {
    saveAuthIntent('upgrade', { pendingCheckout: true });
    useWondralStore.getState().holdCheckout();
    useWondralStore.getState().holdUpgrade();
    useWondralStore.getState().setView('home');
    expect(localStorage.getItem(AUTH_INTENT_STORAGE_KEY)).toBeNull();
    expect(sessionStorage.getItem(PENDING_CHECKOUT_KEY)).toBeNull();
  });

  it('an expired persisted Choose flag does not resume checkout', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-01T12:00:00.000Z'));
    saveAuthIntent('upgrade', { pendingCheckout: true });
    vi.advanceTimersByTime(2 * 60 * 60 * 1000 + 1);
    vi.useRealTimers();
    mocks.profile = profile(CONSENTED);
    await act(async () => {
      useWondralStore.getState().applyAuthUser({
        id: 'parent_1',
        email: 'parent@example.com',
        is_anonymous: false,
      } as User);
      restorePersistedAuthIntent();
      await loadAccountAfterSignIn();
    });
    expect(useWondralStore.getState().pendingCheckout).toBe(false);
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    useWondralStore.setState({ view: 'paywall', parentGateAt: Date.now() });
    await show();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 5));
    });
    expect(mocks.startCheckout).not.toHaveBeenCalled();
  });
});