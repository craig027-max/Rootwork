import { describe, expect, it } from 'vitest';
import type { AppView } from '../app/store';
import { gateContinueLine, parentDoor, paywallPath } from './parentPath';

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
});

describe('paywallPath', () => {
  it('keeps checkout closed when purchases are off', () => {
    const steps = paywallPath(false);
    expect(steps.map((step) => step.id)).toEqual(['gate', 'plan', 'checkout', 'unlocked']);
    expect(steps[0]).toMatchObject({ state: 'done', detail: 'Done' });
    expect(steps[1]).toMatchObject({ state: 'now', label: 'Single Scholar' });
    expect(steps[2]).toMatchObject({ state: 'closed', detail: 'Not open yet' });
    expect(steps[3]).toMatchObject({ label: 'Unlocked', detail: 'Then add one student' });
    expect(JSON.stringify(steps)).not.toMatch(/\$|Choose|49/);
  });

  it('points at the button when purchases are open', () => {
    const checkout = paywallPath(true)[2];
    expect(checkout).toMatchObject({
      state: 'later',
      detail: 'The button below starts it',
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
