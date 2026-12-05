import { useEffect } from 'react';
import '../styles/app.css';
import { useWondralStore } from './store';
import { pathForView, viewForPath } from './routes';
import { consumeCheckoutReturn, pollEntitlementUnlock } from '../core/checkout';
import { needsParentGate, PARENT_GATE_MS } from '../core/parentGate';
import { Home } from '../ui/Home';
import { Deck } from '../ui/Deck';
import { RootRush } from '../ui/RootRush';
import { DailyChallenge } from '../ui/DailyChallenge';
import { AuthScreen } from '../ui/AuthScreen';
import { Consent } from '../ui/Consent';
import { Paywall } from '../ui/Paywall';
import { Grownups } from '../ui/Grownups';
import { ParentGate } from '../ui/ParentGate';
import { AskGrownup } from '../ui/AskGrownup';
import { ParentDashboard } from '../ui/ParentDashboard';
import { ProgressReport } from '../ui/ProgressReport';
import { PrivacyPolicy } from '../ui/PrivacyPolicy';
import { TermsOfService } from '../ui/TermsOfService';
import { Support } from '../ui/Support';
import { Celebration } from '../ui/Celebration';
import { BuildStamp } from '../ui/BuildStamp';
import { ForGrownupsDoor } from '../ui/ForGrownups';
import { Button } from '../ui/components/Button';
import type { AppView, CheckoutNotice } from './store';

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
      setCheckoutNotice('cancelled');
      return;
    }
    setCheckoutNotice('unlocking');
    // The webhook can finish after this redirect. Open the grown-up area now
    // so the receipt has a place to appear. The gate still covers that screen.
    // A kid still cannot see the price from here.
    useWondralStore.getState().clearPendingUpgrade();
    setView('dashboard');
    void ret.unlocked.then((ok) => {
      setCheckoutNotice(ok ? 'unlocked' : 'pending');
    });
  }, [setCheckoutNotice, setView]);

  function retryUnlock() {
    setCheckoutNotice('unlocking');
    setView('dashboard');
    void pollEntitlementUnlock().then((ok) => setCheckoutNotice(ok ? 'unlocked' : 'pending'));
  }

  // The legal and support pages are the only URL-addressable views: keep the
  // address bar in sync as the view changes, and honor back/forward between
  // them and the app.
  useEffect(() => {
    const path = pathForView(view);
    if (path && location.pathname !== path) history.pushState(null, '', path);
    else if (!path && viewForPath(location.pathname)) history.pushState(null, '', '/');
  }, [view]);

  useEffect(() => {
    const onPop = () => setView(viewForPath(location.pathname) ?? 'home');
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
          <Screen view={view} />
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
