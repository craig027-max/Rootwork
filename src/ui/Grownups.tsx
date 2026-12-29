import { useWondralStore } from '../app/store';
import { useShowUpgrade } from '../app/hooks';
import { Button } from './components/Button';
import { LegalLink } from './components/LegalLink';
import { LinkRow } from './components/LinkRow';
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
        <p className="ww-muted ww-test-legend">{TESTED_LEGEND}</p>
      </div>

      {showUpgrade ? (
        <Button block onClick={requestUpgrade}>
          Go Premium
        </Button>
      ) : signedIn ? (
        <Button block onClick={() => setView('dashboard')}>
          Dashboard
        </Button>
      ) : null}

      <div className="ww-grownups-actions" data-screen="grownups-actions">
        {signedIn ? (
          <>
            {showUpgrade ? (
              <LinkRow onClick={() => setView('dashboard')}>Dashboard</LinkRow>
            ) : null}
            <LinkRow onClick={() => setView('report')}>Progress report</LinkRow>
            <LinkRow onClick={() => setView('redeem')}>Have a code?</LinkRow>
            <LinkRow onClick={() => void signOut()}>Sign out</LinkRow>
          </>
        ) : (
          <>
            <LinkRow onClick={() => openAuth('sign-in')}>Sign in</LinkRow>
            <LinkRow onClick={() => openAuth('sign-up')}>Create account</LinkRow>
            <LinkRow onClick={() => setView('report')}>Progress report</LinkRow>
            <LinkRow onClick={() => setView('redeem')}>Have a code?</LinkRow>
          </>
        )}
        <LinkRow onClick={() => setView('home')}>Back to learning</LinkRow>
      </div>

      <p className="ww-muted ww-legal-links">
        <LegalLink page="privacy">Privacy</LegalLink>
        <LegalLink page="terms">Terms</LegalLink>
        <LegalLink page="support">Support</LegalLink>
      </p>
    </div>
  );
}
