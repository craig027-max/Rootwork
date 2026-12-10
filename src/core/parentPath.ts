import type { AppView, AuthStatus } from '../app/store';

/**
 * Where “For grown-ups” goes. The math check still sits in front of the plan
 * and the learners.
 *
 * Someone who has not paid lands on the price-free full-set screen first, then
 * the check, then the plan. A parent who already paid, or whose purchase is
 * still loading, lands on the dashboard so a price cannot flash before we know.
 */
export function parentDoor(s: {
  authStatus: AuthStatus;
  /** True when `isEntitlementActive` says the current row grants access. */
  active: boolean;
  entitlementLoaded: boolean;
}): 'offer' | 'dashboard' {
  if (s.authStatus === 'loading') return 'dashboard';
  if (s.authStatus === 'authenticated' && !s.entitlementLoaded) return 'dashboard';
  if (s.active) return 'dashboard';
  return 'offer';
}

export type PathStepState = 'done' | 'now' | 'later' | 'closed';

export interface PathStep {
  id: 'gate' | 'plan' | 'checkout' | 'unlocked';
  label: string;
  detail: string;
  state: PathStepState;
}

/**
 * The four beats on the plan screen. The price stays on the plan card,
 * above these steps, so a phone still shows the price and the next tap.
 * Checkout stays closed until both checkout flags are the string `true`.
 */
export function paywallPath(purchasesOpen: boolean): PathStep[] {
  return [
    { id: 'gate', label: 'Grown-up check', detail: 'Done', state: 'done' },
    { id: 'plan', label: 'Single Scholar', detail: 'This screen', state: 'now' },
    purchasesOpen
      ? { id: 'checkout', label: 'Checkout', detail: 'The button below starts it', state: 'later' }
      : { id: 'checkout', label: 'Checkout', detail: 'Not open yet', state: 'closed' },
    { id: 'unlocked', label: 'Unlocked', detail: 'Then add one student', state: 'later' },
  ];
}

/** One line under the sum. No price, no account form, and no buy button. */
export function gateContinueLine(view: AppView): string {
  switch (view) {
    case 'paywall':
      return 'Answer this to continue to the plan.';
    case 'dashboard':
      return 'Answer this to continue to your learners.';
    case 'report':
      return 'Answer this to continue to the progress report.';
    case 'auth':
      return 'Answer this to continue to the account.';
    case 'consent':
      return 'Answer this to continue.';
    case 'redeem':
      return 'Answer this to continue to your activation code.';
    default:
      return 'Answer this to continue. It keeps account and payment screens for a grown-up.';
  }
}
