/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import type { User } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Profile } from '../core/supabase';

const mocks = vi.hoisted(() => ({
  profile: null as Profile | null,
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
vi.mock('../core/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/auth')>();
  return {
    ...actual,
    signIn: vi.fn(async () => ({
      user: { id: 'parent_1', email: 'parent@example.com', is_anonymous: false },
      session: { access_token: 'token' },
    })),
  };
});
vi.mock('../core/profile', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/profile')>();
  return {
    ...actual,
    getProfile: vi.fn(async () => mocks.profile),
    updateProfile: vi.fn(async (_id: string, updates: Partial<Profile>) => {
      if (mocks.profile) mocks.profile = { ...mocks.profile, ...updates };
    }),
  };
});

import { App } from '../app/App';
import { PENDING_CHECKOUT_KEY, PENDING_UPGRADE_KEY, useWondralStore } from '../app/store';
import { loadAccountAfterSignIn } from '../core/hydrate';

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

function sumAnswer(root: ParentNode): string {
  const match = (root.textContent ?? '').match(/What is (\d+) \+ (\d+)\?/);
  if (!match) throw new Error('gate did not ask a sum');
  return String(Number(match[1]) + Number(match[2]));
}

describe('one tap on Single Scholar goes to checkout', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    sessionStorage.removeItem(PENDING_UPGRADE_KEY);
    sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
    mocks.startCheckout.mockReset();
    mocks.startCheckout.mockResolvedValue(undefined);
    mocks.profile = profile();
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
      askOpen: false,
      checkoutNotice: null,
      students: [],
      activeStudentId: null,
      passwordRecovery: false,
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
    sessionStorage.removeItem(PENDING_UPGRADE_KEY);
    sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
    useWondralStore.setState(snapshot, true);
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<App />);
    });
  }

  function buttonWith(text: string): HTMLButtonElement | undefined {
    return [...document.querySelectorAll('button')].find((el) =>
      (el.textContent ?? '').includes(text),
    );
  }

  async function click(text: string) {
    const button =
      [...document.querySelectorAll('button')].find((el) => el.textContent === text) ??
      buttonWith(text);
    if (!button) throw new Error(`missing button ${text}`);
    await act(async () => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  async function typeInto(selector: string, value: string) {
    const input = document.querySelector(selector);
    if (!(input instanceof HTMLInputElement)) throw new Error(`missing ${selector}`);
    await act(async () => {
      const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      proto?.set?.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  async function openPlanFromHome() {
    await show();
    await click('For grown-ups');
    await click('Continue');
    const gate = document.querySelector('[data-screen="parent-gate"]');
    if (!gate) throw new Error('missing gate');
    await typeInto('#ww-gate-answer', sumAnswer(gate));
    await click('Continue');
  }

  async function signInAndLoad() {
    // A Go Premium request opens the account screen in create-account mode.
    if (buttonWith('Back to sign in')) await click('Back to sign in');
    await typeInto('input[type="email"]', 'parent@example.com');
    await typeInto('input[type="password"]', 'password1');
    await click('Sign in');
    await act(async () => {
      useWondralStore.getState().applyAuthUser({
        id: 'parent_1',
        email: 'parent@example.com',
        is_anonymous: false,
      } as User);
      await loadAccountAfterSignIn();
    });
  }

  it('does not make a new parent tap Choose again after sign-in and consent', async () => {
    await openPlanFromHome();
    expect(document.querySelector('[data-screen="paywall"]')).toBeTruthy();

    // Tap 1: only account creation can come next, so it goes to sign-in.
    await click('Choose Single Scholar');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(mocks.startCheckout).not.toHaveBeenCalled();

    await signInAndLoad();
    expect(document.body.textContent).toContain('Parental consent');
    expect(mocks.startCheckout).not.toHaveBeenCalled();

    const box = document.querySelector('input[type="checkbox"]');
    if (!(box instanceof HTMLInputElement)) throw new Error('missing consent checkbox');
    await act(async () => {
      box.click();
    });
    await click('I consent — continue');

    // No second tap: the plan is back and checkout is already starting.
    expect(useWondralStore.getState().view).toBe('paywall');
    await act(async () => {
      await new Promise((r) => setTimeout(r, 5));
    });
    expect(mocks.startCheckout).toHaveBeenCalledTimes(1);
    expect(useWondralStore.getState().pendingCheckout).toBe(false);
    expect(sessionStorage.getItem(PENDING_CHECKOUT_KEY)).toBeNull();
  });

  it('goes straight to checkout for a consented parent returning after sign-in', async () => {
    mocks.profile = profile(CONSENTED);
    await openPlanFromHome();
    await click('Choose Single Scholar');
    expect(useWondralStore.getState().view).toBe('auth');
    await signInAndLoad();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 5));
    });
    expect(useWondralStore.getState().view).toBe('paywall');
    expect(mocks.startCheckout).toHaveBeenCalledTimes(1);
  });

  it('does not start checkout on its own when the parent only signed in', async () => {
    mocks.profile = profile(CONSENTED);
    await show();
    await act(async () => {
      useWondralStore.setState({ view: 'grownups', parentGateAt: Date.now() });
    });
    await click('Sign in');
    await signInAndLoad();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 5));
    });
    expect(mocks.startCheckout).not.toHaveBeenCalled();
  });

  it('shows loading on the first tap, keeps it through the Stripe handoff, and ignores a second tap', async () => {
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent_1', email: 'parent@example.com', isAnonymous: false },
      profile: profile(CONSENTED),
      view: 'paywall',
      parentGateAt: Date.now(),
    });
    let resolveCheckout: () => void = () => {};
    mocks.startCheckout.mockImplementation(
      () => new Promise<void>((resolve) => (resolveCheckout = resolve)),
    );
    await show();

    await click('Choose Single Scholar');
    expect(mocks.startCheckout).toHaveBeenCalledTimes(1);
    expect(buttonWith('Opening secure checkout')?.disabled).toBe(true);

    // The session is minted and the browser starts moving to Stripe.
    await act(async () => {
      resolveCheckout();
    });
    const loading = buttonWith('Opening secure checkout');
    expect(loading).toBeTruthy();
    expect(loading?.disabled).toBe(true);
    expect(buttonWith('Choose Single Scholar')).toBeUndefined();

    // A second tap (the old "nothing happened" reflex) must not start another session.
    await act(async () => {
      loading?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(mocks.startCheckout).toHaveBeenCalledTimes(1);
  });

  it('gives the button back with a message when checkout fails', async () => {
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent_1', email: 'parent@example.com', isAnonymous: false },
      profile: profile(CONSENTED),
      view: 'paywall',
      parentGateAt: Date.now(),
    });
    mocks.startCheckout.mockResolvedValue({ error: 'network' });
    await show();
    await click('Choose Single Scholar');
    expect(document.body.textContent).toContain("Couldn't reach checkout");
    expect(buttonWith('Choose Single Scholar')?.disabled).toBe(false);
  });

  it('forgets the Choose tap when the parent goes back to learning', async () => {
    await openPlanFromHome();
    await click('Choose Single Scholar');
    expect(useWondralStore.getState().pendingCheckout).toBe(true);
    await act(async () => {
      useWondralStore.getState().setView('home');
    });
    expect(useWondralStore.getState().pendingCheckout).toBe(false);
    expect(sessionStorage.getItem(PENDING_CHECKOUT_KEY)).toBeNull();
  });

  it('does not tap into a Stripe handoff while sign-in state is still loading', async () => {
    useWondralStore.setState({ authStatus: 'loading', view: 'paywall', parentGateAt: Date.now() });
    await show();
    expect(buttonWith('Choose Single Scholar')?.disabled).toBe(true);
  });
});
