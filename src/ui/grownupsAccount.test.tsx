/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../app/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../app/hooks')>();
  const { useWondralStore } = await import('../app/store');
  const { isEntitlementActive } = await import('../core/entitlement');
  return {
    ...actual,
    hasSupabaseConfig: true,
    useShowUpgrade: () => {
      const s = useWondralStore.getState();
      return s.authStatus !== 'loading' && !isEntitlementActive(s.entitlement);
    },
  };
});

import { App } from '../app/App';
import { useWondralStore } from '../app/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('parent account makes create-account obvious', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() =>
      null) as typeof HTMLCanvasElement.prototype.getContext;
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
      authIntent: 'sign-in',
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

  function buttonLabel(el: Element): string {
    const row = el.querySelector('.ww-link-row__label');
    return (row?.textContent ?? el.textContent ?? '').trim();
  }

  async function clickText(label: string) {
    const button = [...document.querySelectorAll('button')].find((el) => buttonLabel(el) === label);
    if (!button) throw new Error(`missing button: ${label}`);
    await act(async () => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
  }

  function hubButtons() {
    const hub = document.querySelector('[data-screen="grownups"]');
    return [...(hub?.querySelectorAll('button') ?? [])];
  }

  it('shows Sign in and Create account equally on the parent account screen', async () => {
    await show();
    const hub = document.querySelector('[data-screen="grownups"]');
    expect(hub?.textContent).toContain('Parent account');
    expect(hub?.textContent).not.toContain('Sign in or create account');
    expect(hub?.textContent).not.toContain('Plan is next');
    const labels = hubButtons().map((button) => buttonLabel(button));
    expect(labels).toContain('Sign in');
    expect(labels).toContain('Create account');
    const signIn = hubButtons().find((button) => buttonLabel(button) === 'Sign in');
    const create = hubButtons().find((button) => buttonLabel(button) === 'Create account');
    expect(signIn?.className).not.toContain('btn-sm');
    expect(create?.className).not.toContain('btn-sm');
    expect(create?.className).toBe(signIn?.className);
    expect(signIn?.className).toContain('ww-link-row');
    expect(hub?.querySelectorAll('.ww-link-row__chev').length).toBeGreaterThan(0);
  });

  it('opens the form in sign-up mode from Create account, and sign-in mode from Sign in', async () => {
    await show();
    await clickText('Create account');
    expect(useWondralStore.getState().view).toBe('auth');
    expect(useWondralStore.getState().authIntent).toBe('sign-up');
    expect(document.body.textContent).toContain('Create a parent account');
    const submit = document.querySelector('button[type="submit"]');
    expect(submit?.textContent).toBe('Create account');
    expect(document.querySelector('input[type="email"]')).toBeTruthy();
    expect(document.querySelector('input[type="password"]')).toBeTruthy();

    await clickText('Sign in');
    expect(document.querySelector('[data-screen="auth"] h1')?.textContent).toBe('Sign in');
    expect(document.querySelector('button[type="submit"]')?.textContent).toBe('Sign in');

    await act(async () => {
      useWondralStore.getState().openAuth('sign-in');
    });
    await show();
    expect(document.querySelector('[data-screen="auth"] h1')?.textContent).toBe('Sign in');
    expect(document.querySelector('button[type="submit"]')?.textContent).toBe('Sign in');
    expect(document.body.textContent).toContain('Create account');
    expect(document.body.textContent).toContain('Forgot password?');
    const toggle = [...document.querySelectorAll('button')].find(
      (button) => button.type === 'button' && buttonLabel(button) === 'Create account',
    );
    expect(toggle).toBeTruthy();
    expect(toggle?.className).not.toContain('btn-sm');
  });
});
