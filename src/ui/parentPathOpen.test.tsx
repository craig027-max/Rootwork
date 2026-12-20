/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Profile } from '../core/supabase';

const { startCheckout } = vi.hoisted(() => ({ startCheckout: vi.fn(async () => undefined) }));

vi.mock('../core/checkoutEnabled', () => ({ checkoutEnabled: () => true }));
vi.mock('../core/checkout', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/checkout')>();
  return {
    ...actual,
    startCheckout,
    consumeCheckoutReturn: () => null,
    pollEntitlementUnlock: async () => false,
  };
});
vi.mock('../app/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../app/hooks')>();
  return { ...actual, hasSupabaseConfig: true };
});

import { App } from '../app/App';
import { useWondralStore } from '../app/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function profile(): Profile {
  return {
    id: 'parent',
    display_name: null,
    grade_level: null,
    role: 'parent',
    consent_at: '2026-06-01T00:00:00.000Z',
    consent_method: 'checkbox',
    vpc_payment_ref: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  };
}

function sumAnswer(root: ParentNode): string {
  const match = (root.textContent ?? '').match(/What is (\d+) \+ (\d+)\?/);
  if (!match) throw new Error('gate did not ask a sum');
  return String(Number(match[1]) + Number(match[2]));
}

describe('the plan starts test checkout only after the account', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    startCheckout.mockClear();
    startCheckout.mockResolvedValue(undefined);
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

  async function clickText(label: string) {
    const button = [...document.querySelectorAll('button')].find((el) => el.textContent === label);
    if (!button) throw new Error(`missing button ${label}`);
    await act(async () => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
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

  async function openPlan() {
    await show();
    await clickText('For grown-ups');
    await clickText('Continue');
    const gate = document.querySelector('[data-screen="parent-gate"]');
    if (!gate) throw new Error('missing gate');
    await fillGate(sumAnswer(gate));
    await clickText('Continue');
  }

  it('sends a new parent to create an account before checkout', async () => {
    await openPlan();
    const plan = document.querySelector('[data-screen="paywall"]');
    expect(plan?.textContent).toContain('$49 / year');
    expect(plan?.textContent).toContain('After your account is ready');
    expect(plan?.querySelector('[data-step="plan"]')?.getAttribute('data-state')).toBe('now');
    expect(plan?.querySelector('[data-step="checkout"]')?.getAttribute('data-state')).toBe('later');
    const choose = [...(plan?.querySelectorAll('button') ?? [])].find((button) =>
      (button.textContent ?? '').includes('Choose Single Scholar'),
    );
    expect(choose).toBeTruthy();
    expect(choose?.className).not.toContain('btn-sm');
    expect(choose?.hasAttribute('disabled')).toBe(false);

    await clickText('Choose Single Scholar');
    expect(startCheckout).not.toHaveBeenCalled();
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().pendingUpgrade).toBe(true);
    expect(document.body.textContent).toContain('Create a parent account');
    expect(document.querySelector('[data-screen="upgrade-return"]')?.textContent).toContain(
      'bring you back to the plan',
    );
    expect(document.body.textContent).not.toContain('$49');
  });

  it('starts checkout for a consented parent and does not leave the plan on its own', async () => {
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
      profile: profile(),
      view: 'paywall',
      parentGateAt: Date.now(),
    });
    await show();
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeNull();
    await clickText('Choose Single Scholar');
    expect(startCheckout).toHaveBeenCalledTimes(1);
    expect(useWondralStore.getState().view).toBe('paywall');
    expect(document.body.textContent).toContain('The button below starts it');
    expect(document.querySelector('[data-step="checkout"]')?.getAttribute('data-state')).toBe(
      'now',
    );
    expect(document.body.textContent).toContain('$49 / year');
    expect(document.body.textContent).toContain('Single Scholar');
    expect(document.body.textContent).not.toContain('Family');
  });
});
