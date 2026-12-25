import { describe, expect, it } from 'vitest';
import type { AppView } from '../app/store';
import { gateContinueLine, parentDoor, paywallPath, purchaseReturnView } from './parentPath';

describe('parentDoor', () => {
  it('sends a first launch to the price-free full set', () => {
    expect(parentDoor({ authStatus: 'signed-out', active: false, entitlementLoaded: true })).toBe(
      'offer',
    );
    expect(parentDoor({ authStatus: 'anonymous', active: false, entitlementLoaded: true })).toBe(
      'offer',
    );
  });

  it('sends a signed-in parent who has not paid to the price-free full set', () => {
    expect(
      parentDoor({ authStatus: 'authenticated', active: false, entitlementLoaded: true }),
    ).toBe('offer');
  });

  it('sends a paid parent to the learners, and hides the plan while that row is loading', () => {
    expect(parentDoor({ authStatus: 'authenticated', active: true, entitlementLoaded: true })).toBe(
      'dashboard',
    );
    expect(parentDoor({ authStatus: 'loading', active: false, entitlementLoaded: false })).toBe(
      'dashboard',
    );
    expect(
      parentDoor({ authStatus: 'authenticated', active: false, entitlementLoaded: false }),
    ).toBe('dashboard');
  });

  it('keeps a Checkout return on the purchase path instead of the unpaid full set', () => {
    expect(
      parentDoor({
        authStatus: 'signed-out',
        active: false,
        entitlementLoaded: true,
        checkoutNotice: 'needs-sign-in',
        signedIn: false,
      }),
    ).toBe('auth');
    expect(
      parentDoor({
        authStatus: 'authenticated',
        active: false,
        entitlementLoaded: true,
        checkoutNotice: 'pending',
        signedIn: true,
      }),
    ).toBe('dashboard');
    expect(
      parentDoor({
        authStatus: 'signed-out',
        active: false,
        entitlementLoaded: true,
        checkoutNotice: 'unlocking',
        signedIn: false,
      }),
    ).toBe('dashboard');
    expect(
      parentDoor({
        authStatus: 'signed-out',
        active: false,
        entitlementLoaded: true,
        checkoutNotice: 'cancelled',
        signedIn: false,
      }),
    ).toBe('offer');
  });
});

describe('purchaseReturnView', () => {
  it('sends a signed-out paid return to the parent account, and every other purchase notice to the learners', () => {
    expect(purchaseReturnView('needs-sign-in', false)).toBe('auth');
    expect(purchaseReturnView('needs-sign-in', true)).toBe('dashboard');
    expect(purchaseReturnView('unlocking', false)).toBe('dashboard');
    expect(purchaseReturnView('pending', true)).toBe('dashboard');
    expect(purchaseReturnView('unlocked', true)).toBe('dashboard');
    expect(purchaseReturnView('cancelled', false)).toBeNull();
    expect(purchaseReturnView(null, false)).toBeNull();
  });
});

describe('paywallPath', () => {
  it('keeps checkout closed when purchases are off', () => {
    const steps = paywallPath({ purchasesOpen: false, signedIn: false, consented: false });
    expect(steps.map((step) => step.id)).toEqual(['gate', 'plan', 'checkout', 'unlocked']);
    expect(steps[0]).toMatchObject({ state: 'done', detail: 'Done' });
    expect(steps[1]).toMatchObject({ state: 'now', label: 'Single Scholar' });
    expect(steps[2]).toMatchObject({ state: 'closed', detail: 'Not open yet' });
    expect(steps[3]).toMatchObject({ label: 'Unlocked', detail: 'After checkout or a code' });
    expect(JSON.stringify(steps)).not.toMatch(/\$|Choose|49/);
  });

  it('points at the button when purchases are open and the account is ready', () => {
    const steps = paywallPath({ purchasesOpen: true, signedIn: true, consented: true });
    expect(steps[1]).toMatchObject({ state: 'done', detail: 'This screen' });
    expect(steps[2]).toMatchObject({
      state: 'now',
      detail: 'The button below starts it',
    });
    expect(steps[3]).toMatchObject({ detail: 'Then add one student' });
  });

  it('tells a signed-out parent to finish the account first', () => {
    const steps = paywallPath({ purchasesOpen: true, signedIn: false, consented: false });
    expect(steps[1]).toMatchObject({
      state: 'now',
      detail: 'Sign in or create an account below',
    });
    expect(steps[2]).toMatchObject({
      state: 'later',
      detail: 'After your account is ready',
    });
  });

  it('waits on consent before checkout when signed in but not consented', () => {
    const steps = paywallPath({ purchasesOpen: true, signedIn: true, consented: false });
    expect(steps[1]).toMatchObject({
      state: 'now',
      detail: 'Parental consent when you choose',
    });
    expect(steps[2]).toMatchObject({
      state: 'later',
      detail: 'After parental consent',
    });
  });
});

describe('gateContinueLine', () => {
  const views: AppView[] = [
    'home',
    'deck',
    'quiz',
    'daily',
    'auth',
    'consent',
    'paywall',
    'grownups',
    'dashboard',
    'report',
    'privacy',
    'terms',
    'support',
  ];

  it('names the next grown-up screen without a price or a buy button', () => {
    expect(gateContinueLine('paywall')).toBe('Answer this to continue to the plan.');
    expect(gateContinueLine('dashboard')).toBe('Answer this to continue to your learners.');
    expect(gateContinueLine('report')).toBe('Answer this to continue to the progress report.');
    expect(gateContinueLine('auth')).toBe('Answer this to continue to the account.');
    expect(gateContinueLine('consent')).toBe('Answer this to continue.');
    expect(gateContinueLine('grownups')).toContain('grown-up');
    for (const view of views) {
      expect(gateContinueLine(view)).not.toMatch(/\$|Choose|Sign in|Go Premium/);
    }
  });
});