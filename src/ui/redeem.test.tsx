/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import type { User } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Entitlement, Profile } from '../core/supabase';
import type { RedeemResult } from '../core/activationCode';

const mocks = vi.hoisted(() => ({
  profile: null as Profile | null,
  start: vi.fn(),
  confirm: vi.fn(),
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
vi.mock('../core/redeem', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/redeem')>();
  return { ...actual, startActivation: mocks.start, confirmActivation: mocks.confirm };
});
vi.mock('../core/entitlement', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/entitlement')>();
  return { ...actual, getEntitlement: vi.fn(async () => mocks.entitlement) };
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
    getStudentProfiles: vi.fn(async () => []),
    updateProfile: vi.fn(async (_id: string, updates: Partial<Profile>) => {
      if (mocks.profile) mocks.profile = { ...mocks.profile, ...updates };
    }),
  };
});

import { App } from '../app/App';
import { PENDING_REDEEM_KEY, useWondralStore } from '../app/store';
import { consumeConfirmLink } from '../core/redeem';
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
const PARENT = { role: 'parent' as const, consent_at: '2026-06-01T00:00:00.000Z', consent_method: 'checkbox' as const };

function sumAnswer(root: ParentNode): string {
  const match = (root.textContent ?? '').match(/What is (\d+) \+ (\d+)\?/);
  if (!match) throw new Error('gate did not ask a sum');
  return String(Number(match[1]) + Number(match[2]));
}

describe('/redeem', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    sessionStorage.clear();
    mocks.start.mockReset();
    mocks.confirm.mockReset();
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
      pendingRedeemCode: null,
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
    sessionStorage.clear();
    useWondralStore.setState(snapshot, true);
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<App />);
    });
  }

  function buttonWith(text: string): HTMLButtonElement | undefined {
    const all = [...document.querySelectorAll('button')];
    return all.find((el) => el.textContent === text) ?? all.find((el) => (el.textContent ?? '').includes(text));
  }

  async function click(text: string) {
    const button = buttonWith(text);
    if (!button) throw new Error(`missing button ${text}`);
    await act(async () => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  async function typeInto(selector: string, value: string) {
    const input = document.querySelector(selector);
    if (!(input instanceof HTMLInputElement)) throw new Error(`missing ${selector}`);
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  async function passGate() {
    const gate = document.querySelector('[data-screen="parent-gate"]');
    if (!gate) throw new Error('missing gate');
    await typeInto('#ww-gate-answer', sumAnswer(gate));
    await click('Continue');
  }

  async function openRedeemDirect() {
    useWondralStore.setState({ view: 'redeem' });
    await show();
    expect(document.querySelector('[data-screen="redeem"]')).toBeNull();
    await passGate();
    expect(document.querySelector('[data-screen="redeem"]')).toBeTruthy();
  }

  function signedInParent() {
    mocks.profile = profile(PARENT);
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent_1', email: 'parent@example.com', isAnonymous: false },
      profile: mocks.profile,
    });
  }

  async function signInAndLoad() {
    await typeInto('input[type="email"]', 'parent@example.com');
    await typeInto('input[type="password"]', 'password1');
    await click('Sign in');
    await act(async () => {
      useWondralStore.getState().applyAuthUser({ id: 'parent_1', email: 'parent@example.com', is_anonymous: false } as User);
      await loadAccountAfterSignIn();
    });
  }

  function codeInput(): HTMLInputElement {
    const el = document.querySelector('#ww-redeem-code');
    if (!(el instanceof HTMLInputElement)) throw new Error('missing code input');
    return el;
  }

  it('shows an offline notice while disconnected and hides it when back online', async () => {
    signedInParent();
    await openRedeemDirect();
    await typeInto('#ww-redeem-code', 'WW-TEST-CODE');
    await typeInto('#ww-redeem-email', 'parent@example.com');
    await act(async () => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
      window.dispatchEvent(new Event('offline'));
    });
    expect(document.querySelector('[data-state="offline"]')?.textContent).toContain(
      'Reconnect to use your code',
    );
    const submit = buttonWith('Email me a link');
    expect(submit?.disabled).toBe(true);
    await act(async () => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
      window.dispatchEvent(new Event('online'));
    });
    expect(document.querySelector('[data-state="offline"]')).toBeNull();
    expect(buttonWith('Email me a link')?.disabled).toBe(false);
  });

  it('is behind the grown-up gate and shows the signed-out state, with no price', async () => {
    await openRedeemDirect();
    expect(document.querySelector('[data-state="sign-in-needed"]')).toBeTruthy();
    expect(buttonWith('Sign in to use code')).toBeTruthy();
    expect(buttonWith('Use code')).toBeUndefined();
    expect(document.body.textContent).not.toMatch(/\$\d/);
  });

  it('is linked from the grown-up area, not from the kid home screen', async () => {
    await show();
    expect(buttonWith('Have a code?')).toBeUndefined();
    await click('For grown-ups');
    await click('Continue');
    await passGate();
    // A signed-out grown-up lands on the plan; both the plan and the parent
    // account screen carry the link.
    expect(document.querySelector('[data-screen="paywall"]')).toBeTruthy();
    await click('Have a code?');
    expect(useWondralStore.getState().view).toBe('redeem');
    expect(document.body.textContent).toContain('Back to the plan');
    await click('Parent account');
    expect(document.querySelector('[data-screen="grownups"]')).toBeTruthy();
    await click('Have a code?');
    expect(useWondralStore.getState().view).toBe('redeem');
    expect(document.querySelector('[data-screen="redeem"]')).toBeTruthy();
  });

  const CODE = 'WW-7KQ3-MZ9T-PXRA';
  const EMAIL = 'family@example.com';

  async function fill(code = CODE, email = EMAIL) {
    await typeInto('#ww-redeem-code', code);
    await typeInto('#ww-redeem-email', email);
  }

  function heldInStorage() {
    return JSON.parse(sessionStorage.getItem(PENDING_REDEEM_KEY) ?? 'null');
  }

  it('keeps the typed code and email through sign-in and brings the parent back to /redeem', async () => {
    mocks.profile = profile(PARENT);
    await openRedeemDirect();
    await fill('ww-7kq3-mz9t-pxra', 'Family@Example.com');
    await click('Sign in to use code');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(heldInStorage()).toEqual({ code: 'ww-7kq3-mz9t-pxra', email: 'Family@Example.com' });

    await signInAndLoad();
    expect(useWondralStore.getState().view).toBe('redeem');
    expect(codeInput().value).toBe('ww-7kq3-mz9t-pxra');
    expect((document.querySelector('#ww-redeem-email') as HTMLInputElement).value).toBe('Family@Example.com');

    mocks.start.mockResolvedValue({ status: 'pending', expires_at: '2027-01-16T14:30:00.000Z' });
    await click('Email me a link');
    expect(mocks.start).toHaveBeenCalledWith('ww-7kq3-mz9t-pxra', 'Family@Example.com');
    expect(sessionStorage.getItem(PENDING_REDEEM_KEY)).toBeNull();
  });

  it('a brand-new account gives consent first, then returns to /redeem with both fields', async () => {
    mocks.profile = profile();
    await openRedeemDirect();
    await fill();
    await click('Create account');
    expect(useWondralStore.getState().view).toBe('auth');
    if (buttonWith('Back to sign in')) await click('Back to sign in');
    await signInAndLoad();
    expect(useWondralStore.getState().view).toBe('consent');
    const box = document.querySelector('input[type="checkbox"]');
    if (!(box instanceof HTMLInputElement)) throw new Error('missing consent checkbox');
    await act(async () => {
      box.click();
    });
    const agree = [...document.querySelectorAll('button')].find((b) => !b.disabled && /consent|agree|continue/i.test(b.textContent ?? ''));
    if (!agree) throw new Error('missing consent button');
    await act(async () => {
      agree.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(useWondralStore.getState().view).toBe('redeem');
    expect(codeInput().value).toBe(CODE);
    expect((document.querySelector('#ww-redeem-email') as HTMLInputElement).value).toBe(EMAIL);
  });

  it('Home drops a held code and email', async () => {
    useWondralStore.getState().holdRedeem(CODE, EMAIL);
    useWondralStore.getState().setView('home');
    expect(useWondralStore.getState().pendingRedeemCode).toBeNull();
    expect(useWondralStore.getState().pendingRedeemEmail).toBeNull();
    expect(sessionStorage.getItem(PENDING_REDEEM_KEY)).toBeNull();
  });

  it('asks for the email as well as the code, and sends nothing until both are typed', async () => {
    signedInParent();
    await openRedeemDirect();
    expect(document.querySelector('#ww-redeem-email')).toBeTruthy();
    await typeInto('#ww-redeem-code', CODE);
    expect((buttonWith('Email me a link') as HTMLButtonElement).disabled).toBe(true);
    expect(mocks.start).not.toHaveBeenCalled();
  });

  it('a matching email shows "check your email" and no seat is granted yet', async () => {
    signedInParent();
    await openRedeemDirect();
    mocks.start.mockResolvedValue({ status: 'pending', expires_at: '2027-01-16T14:30:00.000Z' });
    await fill(CODE, '  Family@Example.com ');
    await click('Email me a link');
    const msg = document.querySelector('[data-redeem-status="pending"]');
    expect(msg?.textContent).toContain('Check your email');
    expect(msg?.textContent).toContain('family@example.com');
    expect(msg?.textContent).toContain('24 hours');
    expect(document.querySelector('[data-state="check-email"]')).toBeTruthy();
    expect(document.querySelector('#ww-redeem-code')).toBeNull();
    expect(useWondralStore.getState().entitlement).toBeNull();
    // Starting over is one tap away.
    await click('Use a different email or send again');
    expect(codeInput()).toBeTruthy();
  });

  const cases: Array<[RedeemResult, RegExp, string]> = [
    [{ status: 'email_mismatch' }, /That email doesn’t match this code’s order/, 'email_mismatch'],
    [{ status: 'email_failed' }, /couldn’t send the email/, 'email_failed'],
    [{ status: 'in_progress' }, /being confirmed by another account/, 'in_progress'],
    [{ status: 'used' }, /already been used/, 'used'],
    [{ status: 'expired' }, /expired or is no longer active/, 'expired'],
    [{ status: 'revoked' }, /expired or is no longer active/, 'revoked'],
    [{ status: 'unknown' }, /don’t recognize that code/, 'unknown'],
    [{ status: 'unavailable' }, /aren’t available yet/, 'unavailable'],
    [{ status: 'rate_limited' }, /Too many tries/, 'rate_limited'],
    [{ status: 'error' }, /Something went wrong/, 'error'],
  ];
  it.each(cases)('shows a plain message for %o', async (result, text, status) => {
    signedInParent();
    await openRedeemDirect();
    mocks.start.mockResolvedValue(result);
    await fill();
    await click('Email me a link');
    const msg = document.querySelector(`[data-redeem-status="${status}"]`);
    expect(msg?.textContent).toMatch(text);
    expect(msg?.getAttribute('role')).toBe('alert');
    // The form stays so the grown-up can fix a typo.
    expect(codeInput()).toBeTruthy();
  });

  it('a server answer of unauthenticated switches to the sign-in state and keeps both fields', async () => {
    signedInParent();
    await openRedeemDirect();
    mocks.start.mockResolvedValue({ status: 'unauthenticated' });
    await fill();
    await click('Email me a link');
    expect(document.querySelector('[data-state="sign-in-needed"]')).toBeTruthy();
    expect(heldInStorage()).toEqual({ code: CODE, email: EMAIL });
  });

  it('a new account (no consent yet) is sent to consent and keeps both fields', async () => {
    signedInParent();
    await openRedeemDirect();
    mocks.start.mockResolvedValue({ status: 'consent_required' });
    await fill();
    await click('Email me a link');
    expect(useWondralStore.getState().view).toBe('consent');
    expect(heldInStorage()).toEqual({ code: CODE, email: EMAIL });
  });

  describe('the emailed link', () => {
    const expires = '2028-01-15T14:30:00.000Z';

    async function openLink(token = 'T'.repeat(43)) {
      // Boot the way a click on the email link does: /redeem?confirm=...
      window.history.replaceState({}, '', '/redeem?confirm=' + token);
      useWondralStore.setState({ view: 'redeem' });
      await show();
    }
    afterEach(() => window.history.replaceState({}, '', '/'));

    it('removes the token from the address bar and keeps the grown-up check in front', async () => {
      mocks.confirm.mockResolvedValue({ status: 'redeemed', expires_at: expires });
      await openLink();
      expect(window.location.search).toBe('');
      expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
      expect(mocks.confirm).not.toHaveBeenCalled();
      await passGate();
      expect(mocks.confirm).toHaveBeenCalledWith('T'.repeat(43));
      expect(mocks.confirm).toHaveBeenCalledTimes(1);
    });

    it('confirmed: shows the end date in the local time zone, even when not signed in', async () => {
      mocks.confirm.mockResolvedValue({ status: 'redeemed', expires_at: expires });
      await openLink();
      await passGate();
      const local = new Date(expires).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      const msg = document.querySelector('[data-redeem-status="redeemed"]');
      expect(msg?.textContent).toContain(`unlocked until ${local}`);
      expect(msg?.getAttribute('role')).toBe('status');
      expect(document.querySelector('[data-state="confirmed-note"]')).toBeTruthy();
      expect(document.querySelector('#ww-redeem-code')).toBeNull();
    });

    it('confirmed while signed in as the account: the app unlocks right away', async () => {
      signedInParent();
      mocks.entitlement = {
        id: 'e', parent_id: 'parent_1', tier: 'single', seats: 1, status: 'active', source: 'code',
        stripe_customer_id: null, stripe_payment_intent_id: null, granted_at: '2027-01-15T14:30:00.000Z',
        expires_at: expires, created_at: expires, updated_at: expires,
      };
      mocks.confirm.mockResolvedValue({ status: 'redeemed', expires_at: expires });
      await openLink();
      await passGate();
      expect(useWondralStore.getState().entitlement?.source).toBe('code');
      expect(buttonWith('Go to dashboard')).toBeTruthy();
    });

    it.each([
      [{ status: 'link_expired' }, /expired or was replaced/, 'link_expired'],
      [{ status: 'link_used' }, /already used/, 'link_used'],
      [{ status: 'link_invalid' }, /don’t recognize this link/, 'link_invalid'],
      [{ status: 'revoked' }, /no longer active/, 'revoked'],
    ] as Array<[RedeemResult, RegExp, string]>)('shows a plain message for %o and lets them start again', async (result, text, status) => {
      mocks.confirm.mockResolvedValue(result);
      await openLink();
      await passGate();
      const msg = document.querySelector(`[data-redeem-status="${status}"]`);
      expect(msg?.textContent).toMatch(text);
      expect(codeInput()).toBeTruthy();
    });

    it('consumeConfirmLink reads the token once and cleans the URL', () => {
      window.history.replaceState({}, '', '/redeem?confirm=abc&x=1');
      expect(consumeConfirmLink()).toBe('abc');
      expect(window.location.search).toBe('?x=1');
      expect(consumeConfirmLink()).toBeNull();
    });
  });
});
