import { useState } from 'react';
import { useWondralStore } from '../app/store';
import { startCheckout } from '../core/checkout';
import { checkoutEnabled } from '../core/checkoutEnabled';
import { resolveEntryView } from '../core/consentGate';
import { getEntitlement, isEntitlementActive } from '../core/entitlement';
import { paywallPath } from '../core/parentPath';
import { useOnline, hasSupabaseConfig } from '../app/hooks';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { LegalLink } from './components/LegalLink';
import { ROOTS } from '../data/roots';
import { SINGLE_SCHOLAR } from '../core/singleScholar';

// Display copy for the only plan. The charged amount is the Stripe Price behind
// STRIPE_PRICE_SINGLE, and checkout refuses that Price unless it matches
// SINGLE_SCHOLAR (one-time $49). See docs/go-live-checkout.md.
const PLAN = {
  name: SINGLE_SCHOLAR.name,
  price: SINGLE_SCHOLAR.displayPrice,
  blurb: `One student. All ${ROOTS.length} roots across every tier, plus the full Root Rush quiz.`,
  jewel: 'jade',
};

function messageFor(code: string): string {
  switch (code) {
    case 'network':
      return "Couldn't reach checkout. Check your connection and try again.";
    case 'no_url':
      return 'Checkout is temporarily unavailable. Please try again shortly.';
    case 'checkout_disabled':
      return "Purchases aren't open yet.";
    case 'price_not_configured':
    case 'stripe_error':
      return 'Payments are being set up. Please try again later.';
    default:
      return 'Something went wrong starting checkout. Please try again.';
  }
}

/**
 * The paywall (tier picker → Stripe Checkout). Reachable from a locked root or
 * "Go Premium". CRUCIAL: it NEVER dead-ends. When the backend is unconfigured or
 * the device is offline, the CTAs are disabled and a calm notice explains why —
 * never a broken redirect or an error screen (the PianoSurge App Store lesson).
 */
export function Paywall() {
  const setView = useWondralStore((s) => s.setView);
  const authUser = useWondralStore((s) => s.authUser);
  const online = useOnline();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const purchasesOpen = checkoutEnabled();
  const signedIn = Boolean(authUser && !authUser.isAnonymous);
  const steps = paywallPath(purchasesOpen);

  const unavailable = !hasSupabaseConfig || !online;

  function signInPlain() {
    // A plain Sign in must not come back to this plan. Go Premium holds that.
    useWondralStore.getState().clearPendingUpgrade();
    setView('auth');
  }

  async function buy() {
    setError(null);
    setInfo(null);
    const store = useWondralStore.getState();
    // Account and consent come before a charge. The plan stays on screen
    // until both are done; requestUpgrade brings them back here.
    const next = resolveEntryView({
      authStatus: store.authStatus,
      role: store.profile?.role ?? null,
      consentAt: store.profile?.consent_at ?? null,
      entitled: isEntitlementActive(store.entitlement),
      offline: !online,
      intent: 'upgrade',
    });
    if (next !== 'paywall') {
      store.requestUpgrade();
      return;
    }
    setBusy(true);
    const res = await startCheckout();
    setBusy(false);
    if (res && 'error' in res) {
      // The purchase IS the COPPA consent — an anonymous user must sign up first.
      if (res.error === 'account_required') {
        useWondralStore.getState().holdUpgrade();
        setView('auth');
        return;
      }
      // 409 from the double-purchase guard: this account already paid (stale tab
      // or a second tab). Good news, not an error — refresh the entitlement into
      // the store so the app unlocks right here.
      if (res.error === 'already_entitled') {
        setInfo('Good news — this account is already unlocked! Everything is open.');
        const store = useWondralStore.getState();
        const parentId = store.authUser?.id;
        if (parentId) {
          try {
            store.setEntitlement(await getEntitlement(parentId));
          } catch {
            // non-fatal — the notice + "Back to learning" still work
          }
        }
        return;
      }
      setError(messageFor(res.error));
    }
    // success → the browser navigates to Stripe; nothing more to do here.
  }

  return (
    <div className="ww-stack" data-screen="paywall" style={{ maxWidth: 760, margin: '0 auto' }}>
      <div>
        <p className="ww-eyebrow">Unlock everything</p>
        <h1 className="text-gradient-hero">Go Premium</h1>
        <p className="ww-muted">
          Try the free starter set first. Paid plans are nonrefundable. Single Scholar is one
          student for one year.
        </p>
      </div>

      <ol className="ww-path" data-screen="parent-path">
        {steps.map((step, index) => (
          <li
            key={step.id}
            data-step={step.id}
            data-state={step.state}
            aria-current={step.state === 'now' ? 'step' : undefined}
          >
            <span className="ww-path-index">{`${index + 1}. `}</span>
            <span className="ww-path-label">{`${step.label} `}</span>
            <span className="ww-path-detail">{step.detail}</span>
          </li>
        ))}
      </ol>

      {!purchasesOpen ? (
        <div className="ww-notice" role="status">
          Purchases aren’t open yet.
        </div>
      ) : unavailable ? (
        <div className="ww-notice" role="status">
          {online
            ? 'Purchasing isn’t available in this preview build (no payment backend configured). The free starter set still works.'
            : 'You’re offline. Reconnect to upgrade — the free starter set keeps working in the meantime.'}
        </div>
      ) : null}

      {info ? (
        <div className="ww-notice" role="status">
          {info}
        </div>
      ) : null}

      {error ? (
        <div className="ww-notice is-error" role="alert">
          {error}
        </div>
      ) : null}

      <div className="ww-paywall-tiers">
        <Card jewel={PLAN.jewel} className="ww-stack" interactive>
          <p className="ww-eyebrow">{PLAN.name}</p>
          <h2 className="text-gradient">{PLAN.price}</h2>
          <p className="ww-muted" style={{ minHeight: 60 }}>
            {PLAN.blurb}
          </p>
          {purchasesOpen ? (
            <Button jewel={PLAN.jewel} block disabled={unavailable || busy} onClick={() => void buy()}>
              {busy ? 'Starting checkout…' : `Choose ${PLAN.name}`}
            </Button>
          ) : null}
        </Card>
      </div>

      <p className="ww-muted ww-legal-links">
        <strong>Try the free starter set first. Paid plans are nonrefundable.</strong> One-time
        payment for one year of access. It ends automatically. There is no renewal. By purchasing
        you agree to the <LegalLink page="terms" /> and <LegalLink page="privacy" />.
      </p>

      <div className="ww-row">
        {signedIn ? null : (
          <Button variant="ghost" onClick={signInPlain}>
            Sign in
          </Button>
        )}
        <Button variant="ghost" onClick={() => setView('grownups')}>
          Parent account
        </Button>
        <Button variant="ghost" onClick={() => setView('home')}>
          Back to learning
        </Button>
      </div>
    </div>
  );
}
