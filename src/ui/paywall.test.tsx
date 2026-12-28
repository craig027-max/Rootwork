/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROOTS } from '../data/roots';
import { TESTED_ROOT_IDS } from '../data/testedRoots';
import type { Profile } from '../core/supabase';

const { checkoutOpen } = vi.hoisted(() => ({ checkoutOpen: { value: false } }));

vi.mock('../core/checkoutEnabled', () => ({
  checkoutEnabled: () => checkoutOpen.value,
}));
vi.mock('../app/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../app/hooks')>();
  return { ...actual, hasSupabaseConfig: true };
});

import { App } from '../app/App';
import { useWondralStore } from '../app/store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function profile(consentAt: string | null): Profile {
  return {
    id: 'parent',
    display_name: null,
    grade_level: null,
    role: 'parent',
    consent_at: consentAt,
    consent_method: consentAt ? 'checkbox' : null,
    vpc_payment_ref: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  };
}

describe('parent paywall clarity', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    checkoutOpen.value = false;
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    useWondralStore.setState({
      ...snapshot,
      authStatus: 'signed-out',
      authUser: null,
      profile: null,
      entitlement: null,
      entitlementLoaded: true,
      view: 'paywall',
      parentGateAt: Date.now(),
      progress: {},
      completedRoots: new Set(),
      stats: { ...snapshot.stats, xp: 0, streakCurrent: 0 },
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

  it('shows catalog-backed value copy when free-play progress is empty', async () => {
    await show();
    const plan = document.querySelector('[data-screen="paywall"]');
    const value = plan?.querySelector('[data-screen="paywall-value"]');
    expect(value?.getAttribute('data-progress')).toBe('none');
    expect(value?.textContent).toContain(String(TESTED_ROOT_IDS.size));
    expect(value?.textContent).toContain('Cross-device');
    expect(value?.textContent).not.toContain('animated root scenes');
    expect(plan?.querySelector('[data-screen="scholar-includes"]')?.textContent).toContain(
      String(ROOTS.length),
    );
    const signIn = [...(plan?.querySelectorAll('button') ?? [])].find(
      (button) => button.textContent === 'Sign in',
    );
    expect(signIn?.className).toContain('btn-spark');
    const create = [...(plan?.querySelectorAll('button') ?? [])].find((button) =>
      (button.querySelector('.ww-link-row__label')?.textContent ?? button.textContent) ===
      'Create account',
    );
    expect(create).toBeTruthy();
    expect(plan?.querySelector('[data-screen="paywall-progress"]')).toBeNull();
    const path = plan?.querySelector('[data-screen="parent-path"]');
    expect(path?.querySelector('[data-step="plan"]')?.getAttribute('data-state')).toBe('now');
    expect(path?.querySelector('[data-step="plan"]')?.textContent).toContain(
      'Sign in or create account below',
    );
  });

  it('shows carry-over and live path when the learner already played', async () => {
    useWondralStore.setState({
      progress: {
        bio: { completed: true, completedAt: Date.now() },
        geo: { completed: true, completedAt: Date.now() },
      },
      completedRoots: new Set(['bio', 'geo']),
      stats: { ...useWondralStore.getState().stats, xp: 50, streakCurrent: 3 },
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
      profile: profile('2026-06-01T00:00:00.000Z'),
    });
    await show();
    const plan = document.querySelector('[data-screen="paywall"]');
    const carry = plan?.querySelector('[data-screen="paywall-progress"]');
    expect(carry?.textContent).toContain('2 completed roots');
    expect(carry?.textContent).toContain('50 XP');
    expect(carry?.textContent).toContain('3-day streak');
    expect(carry?.textContent).toContain('carries over automatically');
    expect(plan?.querySelector('[data-screen="paywall-value"]')?.getAttribute('data-progress')).toBe(
      'active',
    );
    const checkout = plan?.querySelector('[data-step="checkout"]');
    expect(checkout?.getAttribute('data-state')).toBe('closed');
    expect(plan?.querySelector('[data-step="plan"]')?.getAttribute('data-state')).toBe('now');
  });

  it('marks checkout as the current step when purchases are open and consent is on file', async () => {
    checkoutOpen.value = true;
    useWondralStore.setState({
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
      profile: profile('2026-06-01T00:00:00.000Z'),
      view: 'paywall',
      parentGateAt: Date.now(),
    });
    await show();
    const path = document.querySelector('[data-screen="parent-path"]');
    expect(path?.querySelector('[data-step="plan"]')?.getAttribute('data-state')).toBe('done');
    expect(path?.querySelector('[data-step="checkout"]')?.getAttribute('data-state')).toBe('now');
    expect(path?.querySelector('[aria-current="step"]')?.getAttribute('data-step')).toBe('checkout');
  });

  it('keeps grown-up action buttons at full tap height', async () => {
    await show();
    const buttons = [
      ...(document.querySelector('[data-screen="paywall-actions"]')?.querySelectorAll('button') ?? []),
    ];
    expect(buttons.length).toBeGreaterThan(0);
    for (const button of buttons) {
      expect(button.className).not.toContain('btn-sm');
    }
  });
});