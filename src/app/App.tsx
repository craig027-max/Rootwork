import { useEffect, useRef } from 'react';
import '../styles/app.css';
import { useWondralStore } from './store';
import { pathForView, viewForPath } from './routes';
import {
  isLessonView,
  lessonHistoryAction,
  lessonHistoryState,
  viewFromHistoryState,
} from './lessonHistory';
import {
  consumeCheckoutReturn,
  noticeAfterUnlockMiss,
  pollEntitlementUnlock,
  refreshEntitlementOnce,
} from '../core/checkout';
import { consumeConfirmLink } from '../core/redeem';
import { isEntitlementActive } from '../core/entitlement';
import { readPasswordResetHold } from '../core/authIntentStorage';
import { needsParentGate, PARENT_GATE_MS } from '../core/parentGate';
import { Home } from '../ui/Home';
import { Deck } from '../ui/Deck';
import { RootRush } from '../ui/RootRush';
import { DailyChallenge } from '../ui/DailyChallenge';
import { AuthScreen } from '../ui/AuthScreen';
import { Consent } from '../ui/Consent';
import { Paywall } from '../ui/Paywall';
import { ScholarOffer } from '../ui/ScholarOffer';
import { Grownups } from '../ui/Grownups';
import { ParentGate } from '../ui/ParentGate';
import { AskGrownup } from '../ui/AskGrownup';
import { ParentDashboard } from '../ui/ParentDashboard';
import { ProgressReport } from '../ui/ProgressReport';
import { PrivacyPolicy } from '../ui/PrivacyPolicy';
import { TermsOfService } from '../ui/TermsOfService';
import { Support } from '../ui/Support';
import { Redeem } from '../ui/Redeem';
import { Celebration } from '../ui/Celebration';
import { BuildStamp } from '../ui/BuildStamp';
import { ForGrownupsDoor } from '../ui/ForGrownups';
import { Button } from '../ui/components/Button';
import type { AppView, CheckoutNotice } from './store';

function applyUnlockResult(ok: boolean) {
  const { setCheckoutNotice, setView } = useWondralStore.getState();
  if (ok) {
    setCheckoutNotice('unlocked');
    setView('dashboard');
    return;
  }
  const s = useWondralStore.getState();
  const notice = noticeAfterUnlockMiss({
    authStatus: s.authStatus,
    signedInParent: Boolean(s.authUser && !s.authUser.isAnonymous),
  });
  setCheckoutNotice(notice);
  // The price stays behind the gate. A signed-out return opens the account
  // screen (still gated). A signed-in return stays on the learners, where
  // the receipt shows up.
  if (notice === 'needs-sign-in') setView('auth');
  else if (notice === 'pending') setView('dashboard');
}

function CheckoutBanner({
  notice,
  onRetry,
  onDismiss,
}: {
  notice: CheckoutNotice;
  onRetry: () => void;
  onDismiss: () => void;
}) {
  if (!notice) return null;
  const dismissible = notice === 'unlocked' || notice === 'cancelled';
  return (
    <div
      className={`ww-notice${notice === 'pending' ? ' is-error' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="ww-row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <span>
          {notice === 'unlocking'
            ? 'Payment received — unlocking your account…'
            : notice === 'unlocked'
              ? '🎉 Payment received — everything is unlocked. Happy learning!'
              : notice === 'pending'
                ? 'Payment received — the unlock is taking longer than usual. It will finish on its own, or check again now.'
                : notice === 'needs-sign-in'
                  ? 'Payment received. After this check, the parent who paid can open their account and this device will unlock.'
                  : 'Checkout cancelled — you haven’t been charged.'}
        </span>
        {notice === 'pending' ? (
          <Button onClick={onRetry}>Check again</Button>
        ) : null}
        {dismissible ? (
          <Button variant="ghost" className="ww-banner-dismiss" onClick={onDismiss} aria-label="Dismiss">
            ✕
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function Screen({ view }: { view: AppView }) {
  const parentGateAt = useWondralStore((s) => s.parentGateAt);
  // Expiry is applied by the timer in App (it clears parentGateAt). Render
  // only reads that flag, so it stays pure.
  if (needsParentGate(view) && parentGateAt == null) {
    return <ParentGate />;
  }
  switch (view) {
    case 'deck':
      return <Deck />;
    case 'quiz':
      return <RootRush />;
    case 'daily':
      return <DailyChallenge />;
    case 'auth':
      return <AuthScreen />;
    case 'consent':
      return <Consent />;
    case 'paywall':
      return <Paywall />;
    case 'offer':
      return <ScholarOffer />;
    case 'grownups':
      return <Grownups />;
    case 'dashboard':
      return <ParentDashboard />;
    case 'report':
      return <ProgressReport />;
    case 'privacy':
      return <PrivacyPolicy />;
    case 'terms':
      return <TermsOfService />;
    case 'support':
      return <Support />;
    case 'redeem':
      return <Redeem />;
    case 'home':
    default:
      return <Home />;
  }
}

export function App() {
  const view = useWondralStore((s) => s.view);
  const setView = useWondralStore((s) => s.setView);
  const closeRoot = useWondralStore((s) => s.closeRoot);
  const checkoutNotice = useWondralStore((s) => s.checkoutNotice);
  const setCheckoutNotice = useWondralStore((s) => s.setCheckoutNotice);
  const authStatus = useWondralStore((s) => s.authStatus);
  const authUser = useWondralStore((s) => s.authUser);
  const pendingRestore = useWondralStore((s) => s.pendingRestore);
  const passwordRecovery = useWondralStore((s) => s.passwordRecovery);
  const passwordResetHold = useWondralStore((s) => s.passwordResetHold);
  const entitlement = useWondralStore((s) => s.entitlement);
  const entitlementLoaded = useWondralStore((s) => s.entitlementLoaded);
  const askOpen = useWondralStore((s) => s.askOpen);
  const closeAsk = useWondralStore((s) => s.closeAsk);
  const parentGateAt = useWondralStore((s) => s.parentGateAt);
  const clearParentGate = useWondralStore((s) => s.clearParentGate);

  // Handle a return from Stripe Checkout (?checkout=success|cancel) on first load.
  // consumeCheckoutReturn strips the URL param, so a StrictMode double-run (or a
  // reload) gets null the second time and leaves the banner state alone. The
  // notice lives in the store (an external system), not component state.
  useEffect(() => {
    const ret = consumeCheckoutReturn();
    if (!ret) return;
    if (ret.status === 'cancel') {
      // Back to the plan, still behind the grown-up check. No charge was made.
      setCheckoutNotice('cancelled');
      setView('paywall');
      return;
    }
    setCheckoutNotice('unlocking');
    // The webhook can finish after this redirect. Open the grown-up area now
    // so the receipt has a place to appear. The gate still covers that screen.
    // A kid still cannot see the price from here.
    useWondralStore.getState().clearPendingUpgrade();
    setView('dashboard');
    void ret.unlocked.then((ok) => applyUnlockResult(ok));
  }, [setCheckoutNotice, setView]);

  // An emailed activation link (/redeem?confirm=...): keep the token in memory,
  // strip it from the address bar, and open /redeem (behind the grown-up check).
  useEffect(() => {
    const token = consumeConfirmLink();
    if (!token) return;
    useWondralStore.getState().setConfirmToken(token);
    setView('redeem');
  }, [setView]);

  function retryUnlock() {
    setCheckoutNotice('unlocking');
    setView('dashboard');
    void pollEntitlementUnlock().then((ok) => applyUnlockResult(ok));
  }

  // Already bought? After sign-in, open the learners when this account paid,
  // or the plan when it has not.
  useEffect(() => {
    if (!pendingRestore) return;
    if (passwordRecovery || passwordResetHold || readPasswordResetHold()) return;
    if (view === 'privacy' || view === 'terms' || view === 'support') return;
    if (authStatus !== 'authenticated' || !entitlementLoaded) return;
    const store = useWondralStore.getState();
    store.clearPendingRestore();
    if (isEntitlementActive(entitlement)) {
      store.setPurchaseLookup('unlocked');
      store.setView('dashboard');
      return;
    }
    store.setPurchaseLookup('none');
    store.setView('paywall');
  }, [pendingRestore, passwordRecovery, passwordResetHold, authStatus, entitlementLoaded, entitlement, view]);

  // A paid return that had no parent session: once they sign in, read the grant.
  const refreshedParent = useRef<string | null>(null);
  const parentId = authUser && !authUser.isAnonymous ? authUser.id : null;
  useEffect(() => {
    if (checkoutNotice !== 'needs-sign-in' || !parentId) return;
    if (refreshedParent.current === parentId) return;
    refreshedParent.current = parentId;
    let cancel = false;
    void pollEntitlementUnlock().then((ok) => {
      if (cancel) return;
      applyUnlockResult(ok);
    });
    return () => {
      cancel = true;
    };
  }, [checkoutNotice, parentId, setCheckoutNotice, setView]);

  // The webhook can land while the tab is in the background.
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'visible') return;
      if (useWondralStore.getState().checkoutNotice !== 'pending') return;
      void refreshEntitlementOnce().then((ok) => {
        if (ok) applyUnlockResult(true);
      });
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [setCheckoutNotice, setView]);

  // The legal and support pages are the only URL-addressable views: keep the
  // address bar in sync as the view changes, and honor back/forward between
  // them and the app. Lesson views stay at `/` but take a history entry so
  // the phone Back button returns Home instead of leaving the site.
  useEffect(() => {
    const path = pathForView(view);
    if (path && location.pathname !== path) {
      history.pushState(null, '', path);
      return;
    }
    if (!path && viewForPath(location.pathname)) {
      history.pushState(null, '', '/');
      return;
    }
    const action = lessonHistoryAction({
      view,
      historyView: viewFromHistoryState(history.state),
    });
    if (action.type === 'push') history.pushState(lessonHistoryState(action.view), '', '/');
    else if (action.type === 'replace') history.replaceState(lessonHistoryState(action.view), '', '/');
    else if (action.type === 'back') history.back();
  }, [view]);

  useEffect(() => {
    const onPop = () => {
      const routed = viewForPath(location.pathname);
      if (routed) {
        setView(routed);
        return;
      }
      const store = useWondralStore.getState();
      // Phone Back from a lesson: close it and stay on Home. Do not follow
      // the browser off the site.
      if (isLessonView(store.view) || store.currentRootId) {
        store.closeRoot();
        return;
      }
      setView('home');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [setView]);

  // A passed gate expires even if the parent stays on the screen.
  useEffect(() => {
    if (!needsParentGate(view) || parentGateAt == null) return;
    const left = PARENT_GATE_MS - (Date.now() - parentGateAt);
    if (left <= 0) {
      clearParentGate();
      return;
    }
    const id = window.setTimeout(() => clearParentGate(), left);
    return () => window.clearTimeout(id);
  }, [view, parentGateAt, clearParentGate]);

  const playModal = view === 'quiz' || view === 'daily';

  return (
    <>
      <a className="ww-skip" href="#ww-main">
        Skip to content
      </a>
      <div className={`ww-app rw-ambient ww-app--${view}`} inert={askOpen ? true : undefined}>
        <header className="ww-topbar" inert={playModal ? true : undefined}>
          <button className="ww-brand" onClick={() => closeRoot()} aria-label="Wondral Words home">
            <span className="ww-mark" aria-hidden="true">
              🌱
            </span>
            <span>
              Wondral <span className="text-gradient-hero">Words</span>
            </span>
          </button>
          {view === 'home' ? <ForGrownupsDoor /> : null}
        </header>

        <main id="ww-main" className="ww-main">
          <CheckoutBanner
            notice={checkoutNotice}
            onRetry={retryUnlock}
            onDismiss={() => setCheckoutNotice(null)}
          />
          <div key={view} className="ww-view-enter">
            <Screen view={view} />
          </div>
        </main>

        <Celebration />
        <div inert={playModal ? true : undefined}>
          <BuildStamp />
        </div>
      </div>
      {askOpen ? <AskGrownup onBack={closeAsk} /> : null}
    </>
  );
}
