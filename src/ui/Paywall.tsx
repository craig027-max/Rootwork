import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useWondralStore } from '../app/store';
import { accessTerm } from '../core/accessTerm';
import { startCheckout } from '../core/checkout';
import { checkoutEnabled } from '../core/checkoutEnabled';
import { resolveEntryView } from '../core/consentGate';
import { getEntitlement, isEntitlementActive } from '../core/entitlement';
import { paywallPath } from '../core/parentPath';
import {
  paywallCarryOverLine,
  paywallHasLearnerProgress,
  paywallValueHighlights,
} from '../core/paywallSummary';
import { useOnline, hasSupabaseConfig } from '../app/hooks';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { LegalLink } from './components/LegalLink';
import { LinkRow } from './components/LinkRow';
import { ROOTS } from '../data/roots';
import { scholarIncludes } from '../core/scholarOffer';
import { SINGLE_SCHOLAR } from '../core/singleScholar';

// Display copy for the only plan. The charged amount is the Stripe Price behind
// STRIPE_PRICE_SINGLE, and checkout refuses that Price unless it matches
// SINGLE_SCHOLAR (one-time $49). See docs/go-live-checkout.md.
const PLAN = {
  name: SINGLE_SCHOLAR.name,
  price: SINGLE_SCHOLAR.displayPrice,
  jewel: 'jade',
};

/**
 * After the browser starts heading to Stripe, the button stays on its loading
 * state. This is only the safety net for a navigation that never happens (a
 * blocked redirect): the button comes back so the plan never dead-ends.
 */
const HANDOFF_SAFETY_MS = 20_000;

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
  const profile = useWondralStore((s) => s.profile);
  const consented = Boolean(profile?.role === 'parent' && profile.consent_at);
  const completedRootCount = useWondralStore((s) => s.completedRoots.size);
  const stats = useWondralStore((s) => s.stats);
  const learnerProgress = {
    completedRootCount,
    xp: stats.xp,
    streakCurrent: stats.streakCurrent,
  };
  const carryOver = paywallCarryOverLine(learnerProgress);
  const valueHighlights = paywallValueHighlights();
  const steps = paywallPath({ purchasesOpen, signedIn, consented });

  const unavailable = !hasSupabaseConfig || !online;
  const authStatus = useWondralStore((s) => s.authStatus);
  const entitlement = useWondralStore((s) => s.entitlement);
  const checkoutNotice = useWondralStore((s) => s.checkoutNotice);
  const recording =
    checkoutNotice === 'unlocking' ||
    checkoutNotice === 'unlocked' ||
    checkoutNotice === 'pending' ||
    checkoutNotice === 'needs-sign-in';
  const closedText = recording ? null : accessTerm(entitlement).closedText;
  const pendingCheckout = useWondralStore((s) => s.pendingCheckout);
  const purchaseLookup = useWondralStore((s) => s.purchaseLookup);
  const [checking, setChecking] = useState(false);
  // One tap, one checkout: a second tap while one is starting (or the browser is
  // still heading to Stripe) does nothing instead of racing a second session.
  const startingRef = useRef(false);
  const handoffTimer = useRef<number | null>(null);

  function release() {
    if (handoffTimer.current != null) window.clearTimeout(handoffTimer.current);
    handoffTimer.current = null;
    startingRef.current = false;
    setBusy(false);
  }

  const releaseOnReturn = useEffectEvent(release);
  useEffect(() => {
    // Back from Stripe can restore this page from the browser's cache, mid-handoff.
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) releaseOnReturn();
    };
    window.addEventListener('pageshow', onShow);
    return () => {
      window.removeEventListener('pageshow', onShow);
      if (handoffTimer.current != null) window.clearTimeout(handoffTimer.current);
    };
  }, []);

  function routeCheckoutAuth(opts: { expired: boolean }) {
    const store = useWondralStore.getState();
    store.holdUpgrade();
    store.holdCheckout();
    if (opts.expired) {
      store.beginSessionExpiredReauth();
      store.openAuth('sign-in');
    } else {
      store.openAuth('sign-up');
    }
  }

  function entryNow() {
    const store = useWondralStore.getState();
    return resolveEntryView({
      authStatus: store.authStatus,
      role: store.profile?.role ?? null,
      consentAt: store.profile?.consent_at ?? null,
      entitled: isEntitlementActive(store.entitlement),
      offline: !online,
      intent: 'upgrade',
    });
  }

  function signInFromPlan() {
    // The path line tells a returning parent to sign in here. Hold the plan
    // so a consented account comes back to Single Scholar. Already bought?
    // stays its own path. Parent account’s Sign in stays a plain sign-in.
    const store = useWondralStore.getState();
    store.clearPendingRestore();
    store.holdUpgrade();
    store.openAuth('sign-in');
  }

  function createAccountFromPlan() {
    // The path line tells a new parent to create the account here. Hold the
    // plan so consent returns to Single Scholar.
    const store = useWondralStore.getState();
    store.clearPendingRestore();
    store.holdUpgrade();
    store.openAuth('sign-up');
  }

  function alreadyBought() {
    const store = useWondralStore.getState();
    store.setPurchaseLookup(null);
    setError(null);
    setInfo(null);
    if (!signedIn) {
      store.clearPendingUpgrade();
      store.holdRestore();
      store.openAuth('sign-in');
      return;
    }
    void lookupPurchase();
  }

  async function lookupPurchase() {
    const store = useWondralStore.getState();
    const parentId = store.authUser?.id;
    if (!parentId) return;
    setChecking(true);
    setError(null);
    setInfo(null);
    try {
      const ent = await getEntitlement(parentId);
      store.setEntitlement(ent);
      if (isEntitlementActive(ent)) {
        store.setPurchaseLookup('unlocked');
        store.setView('dashboard');
        return;
      }
      store.setPurchaseLookup('none');
    } catch {
      setError('Could not check this account. Try again in a moment.');
    } finally {
      setChecking(false);
    }
  }

  async function buy() {
    if (startingRef.current) return;
    setError(null);
    setInfo(null);
    const store = useWondralStore.getState();
    // Account and consent come before a charge. The plan stays on screen
    // until both are done; requestUpgrade brings them back here.
    const next = entryNow();
    if (next !== 'paywall') {
      // Remember this tap. When the parent comes back from sign-in or consent,
      // the plan starts checkout itself, so Choose is tapped once, not twice.
      if (next === 'auth' || next === 'consent') store.holdCheckout();
      store.requestUpgrade();
      return;
    }
    startingRef.current = true;
    setBusy(true);
    const res = await startCheckout();
    if (!res) {
      // The browser is navigating to Stripe. Stay on the loading state until it
      // leaves; do not hand the button back and invite a second tap.
      handoffTimer.current = window.setTimeout(release, HANDOFF_SAFETY_MS);
      return;
    }
    release();
    if ('error' in res) {
      // The purchase IS the COPPA consent — an anonymous user must sign up first.
      if (res.error === 'account_required') {
        routeCheckoutAuth({ expired: false });
        return;
      }
      // 401 from create-checkout-session — the client still looked signed in.
      if (res.error === 'unauthenticated') {
        routeCheckoutAuth({ expired: true });
        return;
      }
      // 409 from the double-purchase guard: this account already paid (stale tab
      // or a second tab). Good news, not an error — refresh the entitlement into
      // the store so the app unlocks right here.
      if (res.error === 'already_entitled') {
        const latest = useWondralStore.getState();
        const parentId = latest.authUser?.id;
        if (parentId) {
          try {
            const ent = await getEntitlement(parentId);
            latest.setEntitlement(ent);
            if (isEntitlementActive(ent)) {
              latest.setPurchaseLookup('unlocked');
              latest.setView('dashboard');
              return;
            }
          } catch {
            // non-fatal — the notice + "Back to learning" still work
          }
        }
        setInfo('Good news — this account is already unlocked! Everything is open.');
        return;
      }
      setError(messageFor(res.error));
    }
  }

  // Back from sign-in or consent after a Choose tap: carry on to checkout.
  const resumeCheckout = useEffectEvent(() => {
    const store = useWondralStore.getState();
    const next = entryNow();
    if (next === 'home') store.clearPendingCheckout();
    if (next !== 'paywall') return;
    store.clearPendingCheckout();
    void buy();
  });
  useEffect(() => {
    if (!pendingCheckout || !purchasesOpen || unavailable) return;
    // Next tick, so the screen paints first and a StrictMode re-run can cancel it.
    const id = window.setTimeout(resumeCheckout, 0);
    return () => window.clearTimeout(id);
  }, [pendingCheckout, purchasesOpen, unavailable, authStatus, profile, entitlement]);

  return (
    <div className="ww-stack ww-paywall" data-screen="paywall" style={{ maxWidth: 760, margin: '0 auto' }}>
      <div>
        <p className="ww-eyebrow">Unlock everything</p>
        <h1 className="text-gradient-hero">Go Premium</h1>
        <p className="ww-muted">
          Try the free starter set first. Paid plans are nonrefundable. Single Scholar is one
          student for one year.
        </p>
      </div>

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

      {purchaseLookup === 'none' ? (
        <div className="ww-notice" role="status" data-screen="purchase-lookup">
          No purchase is on this account yet.
        </div>
      ) : null}

      {error ? (
        <div className="ww-notice is-error" role="alert">
          {error}
        </div>
      ) : null}

      {carryOver ? (
        <div className="ww-notice ww-paywall-carry" role="status" data-screen="paywall-progress">
          {carryOver}
        </div>
      ) : null}

      <div
        className="ww-paywall-value"
        data-screen="paywall-value"
        data-progress={paywallHasLearnerProgress(learnerProgress) ? 'active' : 'none'}
      >
        <p className="ww-eyebrow">What you unlock</p>
        <ul className="ww-includes">
          {valueHighlights.map((item) => (
            <li key={item.id}>{item.text}</li>
          ))}
        </ul>
      </div>

      {/* Price, then the next tap, then the agreement. The four steps stay on
          the page. On a phone or a sideways tablet they used to sit under this
          block, so Sign in and Back to learning started below the screen. */}
      <div className="ww-paywall-tiers">
        <Card jewel={PLAN.jewel} className="ww-stack" interactive>
          <p className="ww-eyebrow">{PLAN.name}</p>
          <h2 className="text-gradient">{PLAN.price}</h2>
          <ul className="ww-includes" data-screen="scholar-includes">
            {scholarIncludes(ROOTS.length).map((item) => (
              <li key={item.id}>{item.text}</li>
            ))}
          </ul>
          {purchasesOpen ? (
            <Button
              jewel={PLAN.jewel}
              block
              disabled={unavailable || busy || checking || authStatus === 'loading'}
              aria-busy={busy}
              onClick={() => void buy()}
            >
              {busy ? 'Opening secure checkout…' : `Choose ${PLAN.name}`}
            </Button>
          ) : null}
        </Card>
      </div>

      <div className="ww-paywall-actions" data-screen="paywall-actions">
        {signedIn ? null : (
          <>
            <Button jewel={PLAN.jewel} onClick={signInFromPlan}>
              Sign in
            </Button>
            <LinkRow onClick={createAccountFromPlan}>Create account</LinkRow>
          </>
        )}
        <LinkRow disabled={checking} onClick={alreadyBought}>
          {checking ? 'Checking this account…' : 'Already bought?'}
        </LinkRow>
        <LinkRow
          onClick={() => {
            // A parent who opened the code from the plan can come back.
            // Parent account’s Have a code? stays its own path.
            const store = useWondralStore.getState();
            store.clearPendingRestore();
            store.holdUpgrade();
            setView('redeem');
          }}
        >
          Have a code?
        </LinkRow>
        <LinkRow onClick={() => setView('grownups')}>Parent account</LinkRow>
        <LinkRow onClick={() => setView('home')}>Back to learning</LinkRow>
      </div>

      {closedText ? (
        <div className="ww-notice" data-screen="access-term" role="status">
          {closedText}
        </div>
      ) : null}

      <p className="ww-muted">
        <strong>Try the free starter set first. Paid plans are nonrefundable.</strong> One-time
        payment for one year of access. It ends automatically. There is no renewal. By purchasing
        you agree to the Terms of Service and Privacy Policy.
      </p>
      <p className="ww-legal-links">
        <LegalLink page="terms" />
        <LegalLink page="privacy" />
      </p>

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
    </div>
  );
}
