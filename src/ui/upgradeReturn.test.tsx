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

vi.mock('../app/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../app/hooks')>();
  return {
    ...actual,
    hasSupabaseConfig: true,
    // The real helper reads the Supabase flag closed over at module load.
    useShowUpgrade: () => true,
  };
});

vi.mock('../core/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/auth')>();
  return {
    ...actual,
    signIn: vi.fn(async () => ({
      user: { id: 'parent_1', email: 'parent@example.com', is_anonymous: false },
      session: { access_token: 'token' },
    })),
    signUp: vi.fn(async () => ({
      user: { id: 'parent_1', email: 'parent@example.com', is_anonymous: false },
      session: { access_token: 'token' },
    })),
    resetPasswordForEmail: vi.fn(async () => undefined),
    updateUserPassword: vi.fn(async () => undefined),
  };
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
import { PENDING_UPGRADE_KEY, useWondralStore } from '../app/store';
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

describe('Go Premium returns to the plan', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    sessionStorage.removeItem(PENDING_UPGRADE_KEY);
    profiles.current = profile();
    profiles.entitlement = null;
    useWondralStore.setState({
      ...snapshot,
      authStatus: 'signed-out',
      authUser: null,
      profile: null,
      entitlement: null,
      entitlementLoaded: true,
      view: 'grownups',
      parentGateAt: Date.now(),
      pendingUpgrade: false,
      askOpen: false,
      checkoutNotice: null,
      students: [],
      activeStudentId: null,
      passwordRecovery: false,
      passwordResetHold: false,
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
    useWondralStore.setState(snapshot, true);
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<App />);
    });
  }

  function buttonLabel(el: Element): string {
    const row = el.querySelector('.ww-link-row__label');
    return (row?.textContent ?? el.textContent ?? '').trim();
  }

  async function clickText(label: string) {
    const button = [...document.querySelectorAll('button')].find((el) => buttonLabel(el) === label);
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

  async function signIn() {
    const signInToggle = [...document.querySelectorAll('button')].find(
      (el) => el.getAttribute('type') === 'button' && el.textContent === 'Sign in',
    );
    if (signInToggle) {
      await act(async () => {
        signInToggle.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
    }
    await typeInto('input[type="email"]', 'parent@example.com');
    await typeInto('input[type="password"]', 'password1');
    const submit = [...document.querySelectorAll('button')].find(
      (el) => el.getAttribute('type') === 'submit' && el.textContent === 'Sign in',
    );
    if (!submit) throw new Error('missing Sign in submit');
    await act(async () => {
      submit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  async function loadSignedInAccount() {
    await act(async () => {
      useWondralStore.getState().applyAuthUser({
        id: 'parent_1',
        email: 'parent@example.com',
        is_anonymous: false,
      } as User);
      await loadAccountAfterSignIn();
    });
  }

  it('walks a new parent from Go Premium through consent to the closed plan', async () => {
    await show();
    await clickText('Go Premium');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(sessionStorage.getItem(PENDING_UPGRADE_KEY)).toBe('1');
    expect(document.body.textContent).toContain('Create a parent account');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'back to the plan',
    );
    expect(document.body.textContent).not.toContain('$49');

    await signIn();
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);

    await loadSignedInAccount();
    expect(document.body.textContent).toContain('Parental consent');
    expect(document.querySelector('[data-screen="consent-next"]')?.textContent).toBe('Next is the plan.');
    expect(document.body.textContent).not.toContain('$49');
    expect(document.querySelector('[data-screen="paywall"]')).toBeNull();

    const box = document.querySelector('input[type="checkbox"]');
    if (!(box instanceof HTMLInputElement)) throw new Error('missing consent checkbox');
    await act(async () => {
      box.click();
    });
    await clickText('I consent — continue');

    const paywall = document.querySelector('[data-screen="paywall"]');
    expect(paywall).toBeTruthy();
    expect(paywall?.textContent).toContain('Single Scholar');
    expect(paywall?.textContent).toContain('$49 / year');
    expect(paywall?.textContent).toContain('Purchases aren’t open yet');
    expect(paywall?.textContent).not.toContain('Choose');
    const buttons = [...(paywall?.querySelectorAll('button') ?? [])];
    expect(buttons.map((button) => buttonLabel(button))).toEqual([
      'Already bought?',
      'Have a code?',
      'Parent account',
      'Back to learning',
    ]);
    for (const button of buttons) expect(button.className).not.toContain('btn-sm');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);

    await loadSignedInAccount();
    expect(document.querySelector('[data-screen="paywall"]')).toBeTruthy();
    expect(useWondralStore.getState().view).toBe('paywall');

    await clickText('Back to learning');
    expect(useWondralStore.getState().view).toBe('home');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    expect(sessionStorage.getItem(PENDING_UPGRADE_KEY)).toBeNull();
    expect(document.body.textContent).toContain('For grown-ups');
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).not.toContain('Choose');
  });

  it('returns a new parent from Create account on the plan through consent', async () => {
    await act(async () => {
      useWondralStore.setState({
        view: 'paywall',
        parentGateAt: Date.now(),
        pendingUpgrade: false,
        pendingCheckout: false,
        pendingRestore: false,
      });
    });
    await show();
    const plan = document.querySelector('[data-screen="paywall"]');
    expect(plan?.textContent).toContain('Purchases aren’t open yet');
    expect(plan?.textContent).not.toContain('Choose');

    await clickText('Create account');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().pendingCheckout).toBe(false);
    expect(useWondralStore.getState().authIntent).toBe('sign-up');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'back to the plan',
    );
    expect(document.body.textContent).not.toContain('$49');

    await typeInto('input[type="email"]', 'parent@example.com');
    await typeInto('input[type="password"]', 'password1');
    const submit = [...document.querySelectorAll('button')].find(
      (el) => el.getAttribute('type') === 'submit' && el.textContent === 'Create account',
    );
    if (!submit) throw new Error('missing Create account submit');
    await act(async () => {
      submit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);

    await loadSignedInAccount();
    expect(document.querySelector('[data-screen="consent-next"]')?.textContent).toBe('Next is the plan.');
    expect(document.body.textContent).not.toContain('$49');

    const box = document.querySelector('input[type="checkbox"]');
    if (!(box instanceof HTMLInputElement)) throw new Error('missing consent checkbox');
    await act(async () => {
      box.click();
    });
    await clickText('I consent — continue');

    const after = document.querySelector('[data-screen="paywall"]');
    expect(after?.textContent).toContain('Single Scholar');
    expect(after?.textContent).toContain('$49 / year');
    expect(after?.textContent).toContain('Purchases aren’t open yet');
    expect(after?.textContent).not.toContain('Choose');
    expect(after?.textContent).not.toContain('Sign in');
    expect(after?.textContent).not.toContain('Create account');
    const buttons = [...(after?.querySelectorAll('button') ?? [])];
    for (const button of buttons) expect(button.className).not.toContain('btn-sm');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
  });

  it('returns a new parent from Sign in on the plan through consent', async () => {
    await act(async () => {
      useWondralStore.setState({
        view: 'paywall',
        parentGateAt: Date.now(),
        pendingUpgrade: false,
        pendingCheckout: false,
        pendingRestore: false,
      });
    });
    await show();
    await clickText('Sign in');
    expect(useWondralStore.getState().authIntent).toBe('sign-in');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'Sign in, then back to the plan.',
    );
    expect(document.body.textContent).not.toContain('$49');

    await signIn();
    await loadSignedInAccount();
    expect(document.body.textContent).toContain('Parental consent');
    expect(document.querySelector('[data-screen="consent-next"]')?.textContent).toBe('Next is the plan.');
    expect(document.body.textContent).not.toContain('$49');

    const box = document.querySelector('input[type="checkbox"]');
    if (!(box instanceof HTMLInputElement)) throw new Error('missing consent checkbox');
    await act(async () => {
      box.click();
    });
    await clickText('I consent — continue');

    const after = document.querySelector('[data-screen="paywall"]');
    expect(after?.textContent).toContain('Single Scholar');
    expect(after?.textContent).toContain('$49 / year');
    expect(after?.textContent).toContain('Purchases aren’t open yet');
    expect(after?.textContent).not.toContain('Choose');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
  });

  it('returns a consented parent from Sign in on the plan', async () => {
    profiles.current = profile({
      role: 'parent',
      consent_at: '2026-06-01T00:00:00.000Z',
      consent_method: 'checkbox',
    });
    await act(async () => {
      useWondralStore.setState({
        view: 'paywall',
        parentGateAt: Date.now(),
        pendingUpgrade: false,
        pendingCheckout: false,
        pendingRestore: false,
      });
    });
    await show();
    const plan = document.querySelector('[data-screen="paywall"]');
    expect(plan?.textContent).toContain('Purchases aren’t open yet');
    expect(plan?.textContent).not.toContain('Choose');

    await clickText('Sign in');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().pendingCheckout).toBe(false);
    expect(useWondralStore.getState().authIntent).toBe('sign-in');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'Sign in, then back to the plan.',
    );
    expect(document.querySelector('[data-screen="auth"] h1')?.textContent).toBe('Sign in');
    expect(document.querySelector('button[type="submit"]')?.textContent).toBe('Sign in');
    expect(document.body.textContent).not.toContain('$49');

    await signIn();
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);

    await loadSignedInAccount();
    const after = document.querySelector('[data-screen="paywall"]');
    expect(after?.textContent).toContain('Single Scholar');
    expect(after?.textContent).toContain('$49 / year');
    expect(after?.textContent).toContain('Purchases aren’t open yet');
    expect(after?.textContent).not.toContain('Choose');
    expect(after?.textContent).not.toContain('Sign in');
    expect(after?.textContent).not.toContain('Create account');
    const buttons = [...(after?.querySelectorAll('button') ?? [])];
    for (const button of buttons) expect(button.className).not.toContain('btn-sm');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    expect(useWondralStore.getState().view).toBe('paywall');
  });

  it('returns a consented parent straight to the plan, and a plain sign-in does not', async () => {
    profiles.current = profile({
      role: 'parent',
      consent_at: '2026-06-01T00:00:00.000Z',
      consent_method: 'checkbox',
    });
    await show();
    await clickText('Go Premium');
    await signIn();
    await loadSignedInAccount();
    expect(useWondralStore.getState().view).toBe('paywall');
    expect(document.body.textContent).toContain('Purchases aren’t open yet');
    expect(document.body.textContent).not.toContain('Choose');
    expect(document.body.textContent).not.toContain('Parental consent');

    await clickText('Back to learning');
    expect(document.body.textContent).not.toContain('$49');

    await act(async () => {
      useWondralStore.setState({
        authStatus: 'signed-out',
        authUser: null,
        profile: null,
        view: 'grownups',
        parentGateAt: Date.now(),
        pendingUpgrade: false,
      });
    });
    expect(document.querySelector('[data-screen="upgrade-return"]')).toBeNull();
    await clickText('Sign in');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    expect(document.querySelector('[data-screen="upgrade-return"]')).toBeNull();
    await signIn();
    await loadSignedInAccount();
    expect(useWondralStore.getState().view).not.toBe('paywall');
    expect(document.querySelector('[data-screen="paywall"]')).toBeNull();
    expect(document.body.textContent).not.toContain('$49');
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
  });

  it('opens the learners when Sign in on the plan finds the year already on the account', async () => {
    profiles.current = profile({
      role: 'parent',
      consent_at: '2026-06-01T00:00:00.000Z',
      consent_method: 'checkbox',
    });
    profiles.entitlement = {
      id: 'ent',
      parent_id: 'parent_1',
      tier: 'single',
      seats: 1,
      status: 'active',
      source: 'stripe',
      stripe_customer_id: 'cus_test',
      stripe_payment_intent_id: 'pi_test',
      granted_at: '2026-01-01T00:00:00.000Z',
      expires_at: '2028-01-01T00:00:00.000Z',
      created_at: '2026-01-01T00:00:00.000Z',
      updated_at: '2026-01-01T00:00:00.000Z',
    };
    await act(async () => {
      useWondralStore.setState({
        view: 'paywall',
        parentGateAt: Date.now(),
        pendingUpgrade: false,
        pendingCheckout: false,
        pendingRestore: false,
      });
    });
    await show();
    await clickText('Sign in');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'Sign in, then back to the plan.',
    );
    expect(document.body.textContent).not.toContain('$49');

    await signIn();
    await loadSignedInAccount();
    expect(useWondralStore.getState().view).toBe('dashboard');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    expect(document.querySelector('[data-screen="paywall"]')).toBeNull();
    expect(document.body.textContent).toContain('Your learners');
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).not.toContain('Choose');
    expect(document.body.textContent).not.toContain('Purchases aren’t open yet');
  });

  it('keeps the plan through Forgot password, then returns after the new password', async () => {
    profiles.current = profile({
      role: 'parent',
      consent_at: '2026-06-01T00:00:00.000Z',
      consent_method: 'checkbox',
    });
    await act(async () => {
      useWondralStore.setState({
        view: 'paywall',
        parentGateAt: Date.now(),
        pendingUpgrade: false,
        pendingCheckout: false,
        pendingRestore: false,
      });
    });
    await show();
    await clickText('Sign in');
    await clickText('Forgot password?');
    expect(document.querySelector('[data-screen="auth"] h1')?.textContent).toBe('Reset your password');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toBe(
      'Reset the password, then back to the plan.',
    );
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(document.body.textContent).not.toContain('$49');

    await typeInto('input[type="email"]', 'parent@example.com');
    await clickText('Send reset link');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().passwordResetHold).toBe(true);
    expect(document.body.textContent).toContain('Check your email for a password-reset link.');

    await act(async () => {
      useWondralStore.getState().applyAuthUser({
        id: 'parent_1',
        email: 'parent@example.com',
        is_anonymous: false,
      } as User);
      useWondralStore.getState().beginPasswordRecovery();
      await loadAccountAfterSignIn();
    });
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(document.querySelector('[data-screen="auth"] h1')?.textContent).toBe('Set a new password');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toBe(
      'Set a new password, then back to the plan.',
    );
    expect(document.body.textContent).not.toContain('$49');

    await typeInto('input[type="password"]', 'password2');
    const save = [...document.querySelectorAll('button')].find(
      (el) => el.getAttribute('type') === 'submit' && el.textContent === 'Save password',
    );
    if (!save) throw new Error('missing Save password');
    await act(async () => {
      save.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await loadSignedInAccount();

    const after = document.querySelector('[data-screen="paywall"]');
    expect(after?.textContent).toContain('Single Scholar');
    expect(after?.textContent).toContain('$49 / year');
    expect(after?.textContent).toContain('Purchases aren’t open yet');
    expect(after?.textContent).not.toContain('Choose');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    expect(useWondralStore.getState().passwordResetHold).toBe(false);
    expect(useWondralStore.getState().view).toBe('paywall');
  });

  it('keeps the plan through Have a code, then returns to Single Scholar', async () => {
    await act(async () => {
      useWondralStore.setState({
        view: 'paywall',
        parentGateAt: Date.now(),
        pendingUpgrade: false,
        pendingCheckout: false,
        pendingRestore: false,
      });
    });
    await show();
    await clickText('Have a code?');
    expect(useWondralStore.getState().view).toBe('redeem');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(document.querySelector('[data-screen="redeem"]')).toBeTruthy();
    expect(document.body.textContent).toContain('Back to the plan');
    expect(document.body.textContent).not.toContain('$49');
    const redeemButtons = [
      ...(document.querySelector('[data-screen="redeem"]')?.querySelectorAll('button') ?? []),
    ];
    for (const button of redeemButtons) expect(button.className).not.toContain('btn-sm');

    await clickText('Sign in to use code');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().pendingRedeemIntent).toBe(true);
    expect(document.querySelector('[data-screen="upgrade-return"]')).toBeNull();
    expect(document.body.textContent).not.toContain('Back to the plan');
    expect(document.body.textContent).not.toContain('$49');

    await clickText('Back to learning');
    expect(useWondralStore.getState().view).toBe('home');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);

    await act(async () => {
      useWondralStore.setState({
        view: 'paywall',
        parentGateAt: Date.now(),
        pendingUpgrade: false,
        pendingRedeemIntent: false,
      });
    });
    await clickText('Have a code?');
    await clickText('Back to the plan');
    const plan = document.querySelector('[data-screen="paywall"]');
    expect(plan?.textContent).toContain('Single Scholar');
    expect(plan?.textContent).toContain('$49 / year');
    expect(plan?.textContent).toContain('Purchases aren’t open yet');
    expect(plan?.textContent).not.toContain('Choose');
    expect(useWondralStore.getState().view).toBe('paywall');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeNull();

    await clickText('Parent account');
    await clickText('Have a code?');
    expect(useWondralStore.getState().view).toBe('redeem');
    expect(document.body.textContent).not.toContain('Back to the plan');
  });

  it('returns Sign in, Create account, Already bought, and Forgot password to the plan', async () => {
    await act(async () => {
      useWondralStore.setState({
        view: 'paywall',
        parentGateAt: Date.now(),
        pendingUpgrade: false,
        pendingCheckout: false,
        pendingRestore: false,
      });
    });
    await show();

    await clickText('Sign in');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'Sign in, then back to the plan.',
    );
    expect(document.body.textContent).toContain('Back to the plan');
    expect(document.body.textContent).not.toContain('$49');
    const signInExits = [
      ...(document.querySelector('[data-screen="auth"]')?.querySelectorAll('button') ?? []),
    ];
    for (const button of signInExits) expect(button.className).not.toContain('btn-sm');
    await clickText('Back to the plan');
    let plan = document.querySelector('[data-screen="paywall"]');
    expect(plan?.textContent).toContain('Single Scholar');
    expect(plan?.textContent).toContain('$49 / year');
    expect(plan?.textContent).toContain('Purchases aren’t open yet');
    expect(plan?.textContent).not.toContain('Choose');
    expect(useWondralStore.getState().view).toBe('paywall');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeNull();

    await clickText('Create account');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'Create the account, then back to the plan.',
    );
    expect(document.body.textContent).toContain('Back to the plan');
    expect(document.body.textContent).not.toContain('$49');
    await clickText('Back to the plan');
    plan = document.querySelector('[data-screen="paywall"]');
    expect(plan?.textContent).toContain('$49 / year');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);

    await clickText('Already bought?');
    expect(document.querySelector('[data-screen="restore-return"]')?.textContent).toContain(
      'look up a purchase',
    );
    expect(document.body.textContent).toContain('Back to the plan');
    expect(document.body.textContent).not.toContain('$49');
    await clickText('Back to the plan');
    plan = document.querySelector('[data-screen="paywall"]');
    expect(plan?.textContent).toContain('Single Scholar');
    expect(plan?.textContent).toContain('Purchases aren’t open yet');
    expect(useWondralStore.getState().pendingRestore).toBe(false);
    expect(useWondralStore.getState().view).toBe('paywall');

    await clickText('Sign in');
    await clickText('Forgot password?');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toBe(
      'Reset the password, then back to the plan.',
    );
    expect(document.body.textContent).toContain('Back to sign in');
    expect(document.body.textContent).toContain('Back to the plan');
    expect(document.body.textContent).not.toContain('$49');
    await clickText('Back to the plan');
    plan = document.querySelector('[data-screen="paywall"]');
    expect(plan?.textContent).toContain('$49 / year');
    expect(plan?.textContent).not.toContain('Choose');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeNull();

    await clickText('Parent account');
    await clickText('Sign in');
    expect(document.querySelector('[data-screen="upgrade-return"]')).toBeNull();
    expect(document.body.textContent).not.toContain('Back to the plan');
    expect(document.body.textContent).toContain('Back to learning');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
  });

  it('leaves Parent account’s Have a code on its own path', async () => {
    await act(async () => {
      useWondralStore.setState({
        view: 'grownups',
        parentGateAt: Date.now(),
        pendingUpgrade: false,
      });
    });
    await show();
    await clickText('Have a code?');
    expect(useWondralStore.getState().view).toBe('redeem');
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    expect(document.body.textContent).not.toContain('Back to the plan');
    expect(document.body.textContent).toContain('Parent account');
  });
});
