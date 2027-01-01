/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isEntitlementActive } from '../core/entitlement';
import { formatLicenseEnd } from '../core/redeem';
import type { Entitlement } from '../core/supabase';

vi.mock('../app/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../app/hooks')>();
  const { useWondralStore } = await import('../app/store');
  const { isEntitlementActive: active } = await import('../core/entitlement');
  return {
    ...actual,
    hasSupabaseConfig: true,
    useShowUpgrade: () => {
      const s = useWondralStore.getState();
      return s.authStatus !== 'loading' && !active(s.entitlement);
    },
  };
});

import { App } from '../app/App';
import { useWondralStore } from '../app/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function entitlement(): Entitlement {
  return {
    id: 'ent',
    parent_id: 'parent',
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
}

function sumAnswer(root: ParentNode): string {
  const match = (root.textContent ?? '').match(/What is (\d+) \+ (\d+)\?/);
  if (!match) throw new Error('gate did not ask a sum');
  return String(Number(match[1]) + Number(match[2]));
}

function buttonLabel(el: Element): string {
  const row = el.querySelector('.ww-link-row__label');
  return (row?.textContent ?? el.textContent ?? '').trim();
}

function findButton(label: string): HTMLButtonElement | undefined {
  return [...document.querySelectorAll('button')].find((el) => buttonLabel(el) === label);
}

describe('first launch reaches the plan', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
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
      askOpen: false,
      checkoutNotice: null,
      students: [],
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
    useWondralStore.setState(snapshot, true);
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<App />);
    });
  }

  async function click(el: Element | null) {
    if (!el) throw new Error('missing click target');
    await act(async () => {
      el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  async function clickText(label: string) {
    await click(findButton(label) ?? null);
  }

  async function fillGate(value: string) {
    const input = document.querySelector('#ww-gate-answer');
    if (!(input instanceof HTMLInputElement)) throw new Error('missing gate input');
    await act(async () => {
      const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      proto?.set?.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  async function passGate() {
    const gate = document.querySelector('[data-screen="parent-gate"]');
    if (!gate) throw new Error('missing gate');
    await fillGate(sumAnswer(gate));
    await clickText('Continue');
  }

  it('walks home → full set → grown-up check → plan, with checkout closed', async () => {
    await show();
    expect(document.body.textContent).toContain('For grown-ups');
    expect(document.body.textContent).not.toMatch(/\$|Sign in|Choose/);

    await clickText('For grown-ups');
    const offer = document.querySelector('[data-screen="scholar-offer"]');
    expect(useWondralStore.getState().view).toBe('offer');
    expect(offer?.textContent).toContain('The full set');
    expect(offer?.textContent).toContain('starter roots stay free');
    expect(offer?.textContent).toContain('The full set opens the other');
    expect(offer?.textContent).toContain('The full Root Rush quiz');
    expect(offer?.textContent).toContain('One student');
    expect(offer?.textContent).toContain('grown-up check');
    expect(offer?.textContent).not.toMatch(/\$|Sign in|Choose|Go Premium|Already bought/);
    const offerButtons = [...(offer?.querySelectorAll('button') ?? [])];
    expect(offerButtons.map((button) => buttonLabel(button))).toEqual(['Continue', 'Back to learning']);
    for (const button of offerButtons) expect(button.className).not.toContain('btn-sm');
    expect(offer?.querySelector('.ww-offer-includes')).toBeTruthy();
    expect(offer?.querySelector('.ww-link-row')).toBeTruthy();

    await clickText('Continue');
    expect(useWondralStore.getState().view).toBe('paywall');
    const gate = document.querySelector('[data-screen="parent-gate"]');
    expect(gate?.textContent).toContain('continue to the plan');
    expect(gate?.textContent).not.toMatch(/\$|Sign in|Choose|Go Premium/);

    await passGate();
    const plan = document.querySelector('[data-screen="paywall"]');
    const path = document.querySelector('[data-screen="parent-path"]');
    expect(plan?.textContent).toContain('Single Scholar');
    expect(plan?.textContent).toContain('$49 / year');
    expect(plan?.querySelector('[data-screen="scholar-includes"]')?.textContent).toContain(
      'The full Root Rush quiz',
    );
    expect(plan?.textContent).toContain('Purchases aren’t open yet');
    expect(plan?.textContent).toContain('Paid plans are nonrefundable');
    expect(plan?.textContent).not.toContain('Choose');
    expect(plan?.textContent).not.toContain('Family');
    expect(path?.querySelector('[data-step="gate"]')?.getAttribute('data-state')).toBe('done');
    expect(path?.querySelector('[data-step="plan"]')?.getAttribute('data-state')).toBe('now');
    expect(path?.querySelector('[data-step="checkout"]')?.getAttribute('data-state')).toBe('closed');
    expect(path?.textContent).toContain('1.');
    expect(path?.textContent).toContain('4.');
    expect(path?.querySelector('[data-step="unlocked"]')?.textContent).toContain('After checkout or a code');
    const buttons = [...(plan?.querySelectorAll('button') ?? [])];
    expect(buttons.map((button) => buttonLabel(button))).toEqual([
      'Sign in',
      'Create account',
      'Already bought?',
      'Have a code?',
      'Parent account',
      'Back to learning',
    ]);
    for (const button of buttons) expect(button.className).not.toContain('btn-sm');
    const actions = plan?.querySelector('[data-screen="paywall-actions"]');
    const card = plan?.querySelector('.ww-paywall-tiers');
    const legal = plan?.querySelector('.ww-legal-links');
    expect(card && actions && legal && path).toBeTruthy();
    expect(card!.compareDocumentPosition(actions!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(actions!.compareDocumentPosition(legal!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(legal!.compareDocumentPosition(path!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(plan?.textContent?.indexOf('$49 / year')).toBeLessThan(
      plan?.textContent?.indexOf('Sign in') ?? -1,
    );

    await clickText('Sign in');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().pendingRestore).toBe(false);
    expect(useWondralStore.getState().authIntent).toBe('sign-in');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'back to the plan',
    );
    expect(document.querySelector('[data-screen="restore-return"]')).toBeNull();
    expect(document.querySelector('[data-screen="auth"] h1')?.textContent).toBe('Sign in');
    expect(document.body.textContent).toContain('Parent email');
    expect(document.body.textContent).toContain('Password');
    expect(document.querySelector('button[type="submit"]')?.textContent).toBe('Sign in');
    expect(document.body.textContent).not.toContain('$49');

    await clickText('Back to learning');
    await clickText('For grown-ups');
    await clickText('Continue');
    await passGate();
    await clickText('Create account');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(useWondralStore.getState().pendingRestore).toBe(false);
    expect(useWondralStore.getState().pendingCheckout).toBe(false);
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'back to the plan',
    );
    expect(document.querySelector('[data-screen="restore-return"]')).toBeNull();
    expect(document.querySelector('h1')?.textContent).toBe('Create a parent account');
    expect(document.querySelector('button[type="submit"]')?.textContent).toBe('Create account');
    expect(document.body.textContent).not.toContain('$49');
  });

  it('opens the learners when Already bought? finds a purchase', async () => {
    await show();
    await clickText('For grown-ups');
    await clickText('Continue');
    await passGate();
    await clickText('Already bought?');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().pendingRestore).toBe(true);
    expect(useWondralStore.getState().pendingUpgrade).toBe(false);
    expect(document.querySelector('[data-screen="restore-return"]')?.textContent).toContain(
      'look up a purchase',
    );
    expect(document.querySelector('[data-screen="upgrade-return"]')).toBeNull();
    expect(document.body.textContent).not.toContain('$49');

    const row = entitlement();
    await act(async () => {
      useWondralStore.setState({
        authStatus: 'authenticated',
        authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
        entitlement: row,
        entitlementLoaded: true,
      });
    });
    expect(useWondralStore.getState().pendingRestore).toBe(false);
    expect(useWondralStore.getState().view).toBe('dashboard');
    const endDay = formatLicenseEnd(row.expires_at ?? '');
    const unlocked = document.querySelector('[data-screen="unlocked"]');
    expect(unlocked?.textContent).toContain(`already unlocked until ${endDay}`);
    expect(unlocked?.textContent).toContain('Nothing renews');
    expect(unlocked?.textContent).not.toMatch(/\$/);
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).not.toContain('Choose');
  });

  it('keeps the account one step from the plan, and Go Premium still returns', async () => {
    await show();
    await clickText('For grown-ups');
    await clickText('Continue');
    await passGate();
    await clickText('Parent account');
    const hub = document.querySelector('[data-screen="grownups"]');
    expect(hub?.textContent).toContain('Go Premium');
    expect(hub?.textContent).toContain('Sign in');
    expect(hub?.textContent).toContain('Create account');
    expect(hub?.textContent).not.toContain('Plan is next');
    expect(hub?.textContent).not.toContain('Sign in or create account');
    expect(hub?.textContent).not.toContain('$49');
    expect(hub?.querySelectorAll('.ww-link-row').length).toBeGreaterThan(0);
    const buttons = [...(hub?.querySelectorAll('button') ?? [])];
    for (const button of buttons) expect(button.className).not.toContain('btn-sm');

    await clickText('Go Premium');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(document.body.textContent).toContain('Create a parent account');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'back to the plan',
    );
    expect(document.body.textContent).not.toContain('$49');
  });

  it('opens learners for a paid parent, and says the account is unlocked', async () => {
    const row = entitlement();
    expect(isEntitlementActive(row)).toBe(true);
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
      entitlement: row,
      entitlementLoaded: true,
    });
    await show();
    await clickText('For grown-ups');
    expect(useWondralStore.getState().view).toBe('dashboard');
    expect(document.body.textContent).toContain('your learners');
    expect(document.body.textContent).not.toMatch(/\$|Choose|Go Premium/);

    await passGate();
    const unlocked = document.querySelector('[data-screen="unlocked"]');
    const endDay = formatLicenseEnd(row.expires_at ?? '');
    expect(unlocked?.textContent).toContain(`You’re unlocked until ${endDay}`);
    expect(unlocked?.textContent).toContain('It ends on its own. Nothing renews.');
    expect(unlocked?.textContent).toContain('one student');
    expect(unlocked?.textContent).not.toMatch(/\$/);
    expect(document.body.textContent).toContain('Add student');
    expect(document.body.textContent).not.toContain('See the plan');
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).toContain('Privacy');
    expect(document.body.textContent).toContain('Terms');
    expect(document.body.textContent).toContain('Support');
    const buttons = [...document.querySelectorAll('button')].filter(
      (button) => button.textContent === 'Add student' || button.textContent === 'Back to learning',
    );
    for (const button of buttons) expect(button.className).not.toContain('btn-sm');
  });

  it('tells a grown-up the year ended, and keeps the date behind the check', async () => {
    const row = entitlement();
    row.expires_at = '2026-01-02T00:00:00.000Z';
    const endDay = formatLicenseEnd(row.expires_at);
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
      entitlement: row,
      entitlementLoaded: true,
    });
    await show();
    await clickText('For grown-ups');
    const offer = document.querySelector('[data-screen="scholar-offer"]');
    expect(offer?.textContent).not.toContain('ended');
    expect(offer?.textContent).not.toContain('refunded');
    expect(offer?.textContent).not.toMatch(/\$/);

    await clickText('Continue');
    const gate = document.querySelector('[data-screen="parent-gate"]');
    expect(gate?.textContent).not.toContain('ended');
    expect(gate?.textContent).not.toMatch(/\$/);

    await passGate();
    const term = document.querySelector('[data-screen="paywall"] [data-screen="access-term"]');
    expect(term?.textContent).toBe(
      `This year ended on ${endDay}. The full set is locked again. The free starter roots stay free.`,
    );
    expect(term?.textContent).not.toMatch(/\$|Choose|buy/i);
    expect(document.body.textContent).toContain('Purchases aren’t open yet');
    expect(document.body.textContent).toContain('Paid plans are nonrefundable');
    expect(document.body.textContent).not.toContain('Choose');
    const planButtons = [
      ...(document.querySelector('[data-screen="paywall"]')?.querySelectorAll('button') ?? []),
    ];
    for (const button of planButtons) expect(button.className).not.toContain('btn-sm');
    const price = document.querySelector('[data-screen="paywall"] h2');
    const actions = document.querySelector('[data-screen="paywall-actions"]');
    expect(
      price && actions && (price.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBeTruthy();
    expect(
      actions && term && (actions.compareDocumentPosition(term) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBeTruthy();

    await clickText('Parent account');
    await clickText('Dashboard');
    const learners = document.querySelector('[data-screen="access-term"]');
    expect(learners?.textContent).toContain(`This year ended on ${endDay}`);
    expect(document.body.textContent).not.toContain('$49');
    expect(document.body.textContent).toContain('See the plan');
    const seePlan = [...document.querySelectorAll('button')].find((button) => button.textContent === 'See the plan');
    expect(seePlan?.className).not.toContain('btn-sm');
  });

  it('says a refund locked the full set, with no price on the learners screen', async () => {
    const row = entitlement();
    row.status = 'refunded';
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
      entitlement: row,
      entitlementLoaded: true,
      view: 'dashboard',
    });
    await show();
    expect(document.querySelector('[data-screen="access-term"]')).toBeNull();
    expect(document.body.textContent).not.toContain('refunded');
    await passGate();
    expect(document.querySelector('[data-screen="access-term"]')?.textContent).toBe(
      'This purchase was refunded. The full set is locked. The free starter roots stay free.',
    );
    expect(document.body.textContent).not.toMatch(/\$49|Choose/);
    expect(document.body.textContent).toContain('See the plan');
  });

  it('does not call last year over while a new payment is still recording', async () => {
    const row = entitlement();
    row.expires_at = '2026-01-02T00:00:00.000Z';
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
      entitlement: row,
      entitlementLoaded: true,
      view: 'dashboard',
      parentGateAt: Date.now(),
      checkoutNotice: 'unlocked',
    });
    await show();
    expect(document.body.textContent).toContain('You’re unlocked');
    expect(document.body.textContent).not.toContain('ended');
    expect(document.querySelector('[data-screen="unlocked"]')?.textContent).not.toMatch(/\$/);
  });
});
