/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import type { Session, User } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Profile } from '../core/supabase';
import { AUTH_INTENT_STORAGE_KEY } from '../core/authIntentStorage';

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

  async function resumeLikeHydrateSignedIn(user: User) {
    const { useWondralStore } = await import('../app/store');
    const { handleParentSignedIn, loadAccountAfterSignIn } = await import('../core/hydrate');
    const session = { user, access_token: 'fresh-token' } as Session;
    useWondralStore.getState().applyAuthUser(user);
    handleParentSignedIn(session);
    await loadAccountAfterSignIn();
  }

  return {
    ...actual,
    signIn: vi.fn(async () => {
      const user = {
        id: 'parent_1',
        email: 'parent@example.com',
        is_anonymous: false,
      } as User;
      await resumeLikeHydrateSignedIn(user);
      return { user, session: { access_token: 'fresh-token' } };
    }),
    signUp: vi.fn(async () => {
      const user = {
        id: 'parent_1',
        email: 'parent@example.com',
        is_anonymous: false,
      } as User;
      await resumeLikeHydrateSignedIn(user);
      return { user, session: { access_token: 'fresh-token' } };
    }),
  };
});
vi.mock('../core/profile', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/profile')>();
  return {
    ...actual,
    getProfile: vi.fn(async () => mocks.profile),
    getStudentProfiles: vi.fn(async () => []),
    updateProfile: vi.fn(async (_id: string, updates: Partial<Profile>) => {
      if (mocks.profile) mocks.profile = { ...mocks.profile, ...updates };
    }),
  };
});

import { App } from '../app/App';
import {
  PENDING_CHECKOUT_KEY,
  PENDING_UPGRADE_KEY,
  useWondralStore,
} from '../app/store';
import { signIn, signUp } from '../core/auth';
import { handleParentSignedIn, loadAccountAfterSignIn } from '../core/hydrate';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function profile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: 'parent_1',
    display_name: null,
    grade_level: null,
    role: 'parent',
    consent_at: '2026-06-01T00:00:00.000Z',
    consent_method: 'checkbox',
    vpc_payment_ref: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('expired checkout session returns to sign-in', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    sessionStorage.removeItem(PENDING_UPGRADE_KEY);
    sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
    localStorage.removeItem(AUTH_INTENT_STORAGE_KEY);
    mocks.startCheckout.mockReset();
    mocks.profile = profile();
    useWondralStore.setState({
      ...snapshot,
      authStatus: 'authenticated',
      authUser: { id: 'parent_1', email: 'parent@example.com', isAnonymous: false },
      profile: profile(),
      entitlement: null,
      entitlementLoaded: true,
      view: 'paywall',
      parentGateAt: Date.now(),
      pendingUpgrade: false,
      pendingCheckout: false,
      sessionExpiredReauth: false,
      askOpen: false,
      checkoutNotice: null,
      students: [],
      activeStudentId: null,
      passwordRecovery: false,
      authIntent: 'sign-in',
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
    localStorage.removeItem(AUTH_INTENT_STORAGE_KEY);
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

  async function typeInto(selector: string, value: string) {
    const input = document.querySelector(selector);
    if (!(input instanceof HTMLInputElement)) throw new Error(`missing ${selector}`);
    await act(async () => {
      const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      proto?.set?.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  async function submitAuth(submitLabel: string) {
    await typeInto('input[type="email"]', 'parent@example.com');
    await typeInto('input[type="password"]', 'password1');
    const submit = [...document.querySelectorAll('button')].find(
      (el) => el.getAttribute('type') === 'submit' && el.textContent === submitLabel,
    );
    if (!submit) throw new Error(`missing ${submitLabel} submit`);
    await act(async () => {
      submit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 5));
    });
  }

  it('routes unauthenticated checkout to sign-in and holds upgrade + checkout', async () => {
    mocks.startCheckout.mockResolvedValue({ error: 'unauthenticated' });
    await show();
    await click('Choose Single Scholar');

    expect(mocks.startCheckout).toHaveBeenCalledTimes(1);
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().authIntent).toBe('sign-in');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().pendingCheckout).toBe(true);
    expect(useWondralStore.getState().sessionExpiredReauth).toBe(true);
    expect(sessionStorage.getItem(PENDING_UPGRADE_KEY)).toBe('1');
    expect(sessionStorage.getItem(PENDING_CHECKOUT_KEY)).toBe('1');
    expect(localStorage.getItem(AUTH_INTENT_STORAGE_KEY)).toContain('"kind":"upgrade"');
    expect(document.querySelector('[data-screen="session-expired-return"]')?.textContent).toContain(
      'Your sign-in expired',
    );
    expect(document.querySelector('[data-screen="upgrade-return"]')).toBeNull();
    expect(document.body.textContent).not.toContain('Something went wrong starting checkout');
    expect(document.body.textContent).not.toContain('$49');
  });

  it('resumes checkout on the plan after sign-in when the session was expired', async () => {
    mocks.startCheckout
      .mockResolvedValueOnce({ error: 'unauthenticated' })
      .mockResolvedValueOnce(undefined);
    await show();
    await click('Choose Single Scholar');
    await submitAuth('Sign in');
    expect(useWondralStore.getState().view).toBe('paywall');
    expect(mocks.startCheckout).toHaveBeenCalledTimes(2);
    expect(useWondralStore.getState().sessionExpiredReauth).toBe(false);
    expect(useWondralStore.getState().pendingCheckout).toBe(false);
  });

  it('resumes when profile load finishes before the sign-in promise resolves', async () => {
    mocks.startCheckout
      .mockResolvedValueOnce({ error: 'unauthenticated' })
      .mockResolvedValueOnce(undefined);
    const user = {
      id: 'parent_1',
      email: 'parent@example.com',
      is_anonymous: false,
    } as User;
    let profileLoadedBeforeResolve = false;

    vi.mocked(signIn).mockImplementation(
      () =>
        new Promise((resolve) => {
          useWondralStore.getState().applyAuthUser(user);
          expect(useWondralStore.getState().sessionExpiredReauth).toBe(true);
          handleParentSignedIn({ user, access_token: 'fresh-token' } as Session);
          void loadAccountAfterSignIn().then(() => {
            profileLoadedBeforeResolve = true;
            expect(useWondralStore.getState().view).toBe('paywall');
            resolve({ user, session: { access_token: 'fresh-token' } });
          });
        }),
    );

    await show();
    await click('Choose Single Scholar');
    await submitAuth('Sign in');
    expect(profileLoadedBeforeResolve).toBe(true);
    expect(mocks.startCheckout).toHaveBeenCalledTimes(2);
    expect(useWondralStore.getState().sessionExpiredReauth).toBe(false);
  });

  it('resumes checkout after sign-up with an immediate session from the expired screen', async () => {
    mocks.profile = profile({ role: null, consent_at: null, consent_method: null });
    mocks.startCheckout
      .mockResolvedValueOnce({ error: 'unauthenticated' })
      .mockResolvedValueOnce(undefined);
    await show();
    await click('Choose Single Scholar');
    await click('Create account');
    expect(document.querySelector('[data-screen="session-expired-return"]')).toBeTruthy();
    await submitAuth('Create account');
    expect(useWondralStore.getState().view).toBe('consent');
    expect(useWondralStore.getState().sessionExpiredReauth).toBe(false);

    const box = document.querySelector('input[type="checkbox"]');
    if (!(box instanceof HTMLInputElement)) throw new Error('missing consent checkbox');
    await act(async () => {
      box.click();
    });
    await click('I consent — continue');
    await act(async () => {
      await new Promise((r) => setTimeout(r, 5));
    });
    expect(useWondralStore.getState().view).toBe('paywall');
    expect(vi.mocked(signUp)).toHaveBeenCalledTimes(1);
    expect(mocks.startCheckout).toHaveBeenCalledTimes(2);
    expect(useWondralStore.getState().pendingCheckout).toBe(false);
  });

  it('does not show the expired-session line on a normal Go Premium sign-in', async () => {
    useWondralStore.setState({
      authStatus: 'signed-out',
      authUser: null,
      profile: null,
      view: 'grownups',
      parentGateAt: Date.now(),
    });
    mocks.startCheckout.mockResolvedValue(undefined);
    await show();
    await click('Go Premium');
    expect(document.querySelector('[data-screen="session-expired-return"]')).toBeNull();
    expect(document.querySelector('[data-screen="upgrade-return"]')).toBeTruthy();
  });
});