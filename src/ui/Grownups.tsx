import { useWondralStore } from '../app/store';
import { useShowUpgrade } from '../app/hooks';
import { Button } from './components/Button';
import { LegalLink } from './components/LegalLink';
import { TESTED_LEGEND } from '../data/testedRoots';

/**
 * The only in-app door to account, plan, and purchase. Reached from Home’s
 * “For grown-ups” link after the parent gate. No store link — checkout stays
 * the existing in-app Stripe handoff, and a web purchase is the same account.
 */
export function Grownups() {
  const authUser = useWondralStore((s) => s.authUser);
  const setView = useWondralStore((s) => s.setView);
  const openAuth = useWondralStore((s) => s.openAuth);
  const requestUpgrade = useWondralStore((s) => s.requestUpgrade);
  const signOut = useWondralStore((s) => s.signOut);
  const showUpgrade = useShowUpgrade();
  const signedIn = Boolean(authUser && !authUser.isAnonymous);

  return (
    <div className="ww-stack ww-grownups-panel" data-screen="grownups">
      <div>
        <p className="ww-eyebrow">For grown-ups</p>
        <h1 className="text-gradient-hero">Parent account</h1>
        <p className="ww-muted">
          {showUpgrade
            ? 'The plan is next. Kids keep the free starter roots either way.'
            : 'Your learners and receipt are on the dashboard. Kids keep the free starter roots either way.'}
        </p>
        <p className="ww-muted ww-test-legend">{TESTED_LEGEND}</p>
        {!signedIn ? <p>Sign in or create account</p> : null}
      </div>
      <div className="ww-row" style={{ flexWrap: 'wrap' }}>
        {showUpgrade ? <Button onClick={requestUpgrade}>Go Premium</Button> : null}
        {signedIn ? (
          <Button variant={showUpgrade ? 'ghost' : 'spark'} onClick={() => setView('dashboard')}>
            Dashboard
          </Button>
        ) : (
          <>
            <Button variant="ghost" onClick={() => openAuth('sign-in')}>
              Sign in
            </Button>
            <Button variant="ghost" onClick={() => openAuth('sign-up')}>
              Create account
            </Button>
          </>
        )}
        {signedIn ? (
          <Button variant="ghost" onClick={() => void signOut()}>
            Sign out
          </Button>
        ) : null}
        <Button variant="ghost" onClick={() => setView('report')}>
          Progress report
        </Button>
        <Button variant="ghost" onClick={() => setView('redeem')}>
          Have a code?
        </Button>
      </div>
      <p className="ww-muted ww-legal-links">
        <LegalLink page="privacy">Privacy</LegalLink>
        <LegalLink page="terms">Terms</LegalLink>
        <LegalLink page="support">Support</LegalLink>
      </p>
      <div className="ww-row">
        <Button variant="ghost" onClick={() => setView('home')}>
          Back to learning
        </Button>
      </div>
    </div>
  );
}
