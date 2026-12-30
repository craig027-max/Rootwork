/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { consume } = vi.hoisted(() => ({ consume: vi.fn() }));

vi.mock('../core/checkout', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../core/checkout')>();
  return {
    ...actual,
    consumeCheckoutReturn: consume,
    pollEntitlementUnlock: vi.fn(async () => false),
    refreshEntitlementOnce: vi.fn(async () => false),
  };
});

vi.mock('./hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./hooks')>();
  return { ...actual, hasSupabaseConfig: true };
});

import { App } from './App';
import { useWondralStore } from './store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('checkout return converts a parent', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    consume.mockReset();
    useWondralStore.setState({
      ...snapshot,
      view: 'home',
      parentGateAt: null,
      checkoutNotice: null,
      askOpen: false,
      authStatus: 'signed-out',
      authUser: null,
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
      await Promise.resolve();
    });
  }

  it('lands a paid parent on the gated dashboard, with no price on the gate', async () => {
    consume.mockReturnValue({ status: 'success', unlocked: Promise.resolve(true) });
    await show();
    expect(useWondralStore.getState().view).toBe('dashboard');
    expect(useWondralStore.getState().checkoutNotice).toBe('unlocked');
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
    expect(document.body.textContent).toContain('Payment received');
    expect(document.body.textContent).not.toContain('$');
    expect(document.body.textContent).not.toContain('Choose');
  });

  it('opens the gated dashboard while the receipt is still on its way', async () => {
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
    });
    consume.mockReturnValue({ status: 'success', unlocked: Promise.resolve(false) });
    await show();
    expect(useWondralStore.getState().view).toBe('dashboard');
    expect(useWondralStore.getState().checkoutNotice).toBe('pending');
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
    expect(document.body.textContent).toContain('Payment received');
    expect(document.body.textContent).not.toContain('$');
    expect(document.body.textContent).not.toContain('Choose');
    expect(document.body.textContent).not.toContain('4242');
  });

  it('asks a signed-out return to open the parent account, still behind the check', async () => {
    consume.mockReturnValue({ status: 'success', unlocked: Promise.resolve(false) });
    await show();
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().checkoutNotice).toBe('needs-sign-in');
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
    expect(document.body.textContent).toContain('Payment received');
    expect(document.body.textContent).toContain('parent who paid');
    expect(document.body.textContent).not.toContain('$');
    expect(document.querySelector('[data-screen="checkout-signin"]')).toBeNull();
  });

  async function passGate() {
    const match = (document.body.textContent ?? '').match(/What is (\d+) \+ (\d+)\?/);
    if (!match) throw new Error('gate did not ask a sum');
    const input = document.querySelector('#ww-gate-answer');
    if (!(input instanceof HTMLInputElement)) throw new Error('missing gate answer');
    await act(async () => {
      const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      proto?.set?.call(input, String(Number(match[1]) + Number(match[2])));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const cont = [...document.querySelectorAll('button')].find((el) => el.textContent === 'Continue');
    await act(async () => {
      cont?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  function buttonLabel(el: Element): string {
    const row = el.querySelector('.ww-link-row__label');
    return (row?.textContent ?? el.textContent ?? '').trim();
  }

  async function clickText(label: string) {
    const button = [...document.querySelectorAll('button')].find((el) => buttonLabel(el) === label);
    if (!button) throw new Error(`missing ${label}`);
    await act(async () => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  it('returns For grown-ups to the parent account after a paid return steps back to Home', async () => {
    consume.mockReturnValue({ status: 'success', unlocked: Promise.resolve(false) });
    await show();
    expect(useWondralStore.getState().checkoutNotice).toBe('needs-sign-in');
    await passGate();
    expect(document.body.textContent).toContain('Sign in as the parent who paid');
    expect(document.body.textContent).not.toContain('$');

    await clickText('Back to learning');
    expect(useWondralStore.getState().view).toBe('home');
    expect(document.body.textContent).toContain('Payment received');
    expect(document.body.textContent).toContain('For grown-ups');
    expect(document.body.textContent).not.toContain('$');
    expect(document.querySelector('[data-screen="scholar-offer"]')).toBeNull();

    await clickText('For grown-ups');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
    expect(document.body.textContent).toContain('continue to the account');
    expect(document.querySelector('[data-screen="scholar-offer"]')).toBeNull();
    expect(document.body.textContent).not.toContain('The full set');
    expect(document.body.textContent).not.toContain('$');
    expect(document.body.textContent).not.toContain('Choose');

    await passGate();
    expect(document.body.textContent).toContain('Sign in as the parent who paid');
    expect(document.body.textContent).not.toContain('$');
    const back = [...document.querySelectorAll('button')].find((el) => buttonLabel(el) === 'Back to learning');
    expect(back?.className).toContain('ww-link-row');
    expect(back?.className).not.toContain('btn-sm');
  });

  it('returns For grown-ups to the learners while a signed-in purchase is still unlocking', async () => {
    let finish: (ok: boolean) => void = () => {};
    const unlocked = new Promise<boolean>((resolve) => {
      finish = resolve;
    });
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
      entitlementLoaded: true,
    });
    consume.mockReturnValue({ status: 'success', unlocked });
    await show();
    expect(useWondralStore.getState().checkoutNotice).toBe('unlocking');
    await passGate();
    expect(document.querySelector('[data-screen="receipt-pending"]')).toBeTruthy();

    await clickText('Back to learning');
    expect(useWondralStore.getState().view).toBe('home');
    await clickText('For grown-ups');
    expect(useWondralStore.getState().view).toBe('dashboard');
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
    expect(document.body.textContent).toContain('continue to your learners');
    expect(document.querySelector('[data-screen="scholar-offer"]')).toBeNull();
    expect(document.body.textContent).not.toContain('The full set');
    expect(document.body.textContent).not.toContain('$');

    await act(async () => {
      finish(false);
      await Promise.resolve();
    });
  });

  it('returns to the plan behind the gate when checkout is cancelled, and says there was no charge', async () => {
    consume.mockReturnValue({ status: 'cancel' });
    await show();
    expect(useWondralStore.getState().view).toBe('paywall');
    expect(useWondralStore.getState().checkoutNotice).toBe('cancelled');
    expect(document.body.textContent).toContain('haven’t been charged');
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
    expect(document.querySelector('[data-screen="paywall"]')).toBeNull();
    expect(document.body.textContent).not.toContain('$');
  });
});
