import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useWondralStore } from '../app/store';
import { useOnline } from '../app/hooks';
import { getEntitlement } from '../core/entitlement';
import { confirmActivation, redeemMessage, startActivation } from '../core/redeem';
import type { RedeemResult } from '../core/activationCode';
import { Button } from './components/Button';
import { LinkRow } from './components/LinkRow';
import '../styles/report.css';

/**
 * Grown-up page for a prepaid activation code (MyScholarShop / Step Up).
 * Behind the parent gate like the plan, and linked only from the grown-up
 * area. No price, no checkout. Two steps (email-plus consent):
 *   1. type the code and the order's email  -> "Check your email"
 *   2. open the emailed link (/redeem?confirm=...) -> the seat is granted
 * A signed-out grown-up can type both first; they are kept through sign-in and
 * consent. Opening the link needs no sign-in: the seat goes to the account
 * that did step 1.
 */
export function Redeem() {
  const authStatus = useWondralStore((s) => s.authStatus);
  const authUser = useWondralStore((s) => s.authUser);
  const setView = useWondralStore((s) => s.setView);
  const confirmToken = useWondralStore((s) => s.confirmToken);
  const pendingUpgrade = useWondralStore((s) => s.pendingUpgrade);
  const online = useOnline();
  const [code, setCode] = useState(() => useWondralStore.getState().pendingRedeemCode ?? '');
  const [email, setEmail] = useState(() => useWondralStore.getState().pendingRedeemEmail ?? '');
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<RedeemResult | null>(null);
  const [sentTo, setSentTo] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [codeShake, setCodeShake] = useState(false);
  const signedIn = authStatus === 'authenticated' && Boolean(authUser && !authUser.isAnonymous);
  const needsSignIn = !signedIn && authStatus !== 'loading';

  function pulseCodeShake() {
    setCodeShake(true);
    window.setTimeout(() => setCodeShake(false), 280);
  }

  // An emailed link was opened: use it once, right away, signed in or not.
  const usedToken = useRef<string | null>(null);
  useEffect(() => {
    if (!confirmToken || usedToken.current === confirmToken) return;
    usedToken.current = confirmToken;
    const token = confirmToken;
    useWondralStore.getState().setConfirmToken(null);
    setConfirming(true);
    void confirmActivation(token).then(async (result) => {
      setShown(result);
      setConfirming(false);
      if (redeemMessage(result, '')?.error) pulseCodeShake();
      if (result.status === 'redeemed' || result.status === 'already_active') {
        const store = useWondralStore.getState();
        store.clearPendingUpgrade();
        const parentId = store.authUser && !store.authUser.isAnonymous ? store.authUser.id : null;
        if (parentId) {
          try {
            store.setEntitlement(await getEntitlement(parentId));
          } catch {
            // The license is saved server-side; the next load picks it up.
          }
        }
      }
    });
  }, [confirmToken]);

  function goSignIn(mode: 'sign-in' | 'sign-up') {
    const store = useWondralStore.getState();
    store.clearPendingRestore();
    store.holdRedeem(code, email);
    store.openAuth(mode);
  }

  function backToPlan() {
    const store = useWondralStore.getState();
    store.clearPendingRedeem();
    if (store.resumePendingUpgrade()) return;
    // Signed out, the plan is on screen again. Sign in holds the plan itself.
    store.clearPendingUpgrade();
    store.setView('paywall');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (needsSignIn) {
      goSignIn('sign-in');
      return;
    }
    if (!code.trim() || !email.trim()) return;
    setBusy(true);
    setShown(null);
    try {
      const result = await startActivation(code, email);
      const store = useWondralStore.getState();
      if (result.status === 'unauthenticated') {
        store.holdRedeem(code, email);
        setShown(result);
        return;
      }
      if (result.status === 'consent_required') {
        store.holdRedeem(code, email);
        store.setView('consent');
        return;
      }
      store.clearPendingRedeem();
      if (result.status === 'pending') setSentTo(email.trim().toLowerCase());
      setShown(result);
      const feedback = redeemMessage(result, result.status === 'pending' ? email.trim().toLowerCase() : sentTo);
      if (feedback?.error) pulseCodeShake();
    } finally {
      setBusy(false);
    }
  }

  const showSignIn = needsSignIn || shown?.status === 'unauthenticated';
  const pending = shown?.status === 'pending';
  const done = shown?.status === 'redeemed';
  const message = shown ? redeemMessage(shown, sentTo) : null;

  return (
    <div className="ww-stack ww-form ww-redeem" data-screen="redeem" style={{ maxWidth: 560, margin: '0 auto' }}>
      <div>
        <p className="ww-eyebrow">For grown-ups</p>
        <h1 className="text-gradient-hero">Have a code?</h1>
        <p className="ww-muted">
          Type the activation code from your order email and the email on that order. We email a link to
          confirm it’s you. Unlocks Single Scholar for one year.
        </p>
      </div>

      {confirming ? (
        <p className="ww-notice" role="status" data-state="confirming">
          Confirming your code…
        </p>
      ) : null}

      {!online && !showSignIn && !confirming && !done && !pending ? (
        <div className="ww-notice" role="status" data-state="offline">
          You’re offline. Reconnect to use your code.
        </div>
      ) : null}

      {done || pending ? null : (
        <form className="ww-stack" onSubmit={(e) => void submit(e)} data-screen="redeem-form">
          <label className="ww-gate-label" htmlFor="ww-redeem-code">
            Activation code
          </label>
          <input
            id="ww-redeem-code"
            className={`ww-input ww-redeem-code ww-tabular${codeShake ? ' ww-tactile-shake' : ''}`}
            value={code}
            onChange={(e) => setCode(e.target.value.slice(0, 64))}
            placeholder="WW-XXXX-XXXX-XXXX"
            autoComplete="one-time-code"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            maxLength={64}
            disabled={busy}
          />
          <label className="ww-gate-label" htmlFor="ww-redeem-email">
            Email on the order
          </label>
          <input
            id="ww-redeem-email"
            className="ww-input"
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value.slice(0, 254))}
            placeholder="you@example.com"
            autoComplete="email"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={254}
            disabled={busy}
          />
          {showSignIn ? (
            <div className="ww-stack" data-state="sign-in-needed">
              <p className="ww-notice" role="status">
                Sign in or create a grown-up account to use this code. We’ll keep what you typed.
              </p>
              <div className="ww-stack">
                <Button type="button" block onClick={() => goSignIn('sign-in')}>
                  Sign in to use code
                </Button>
                <LinkRow onClick={() => goSignIn('sign-up')}>Create account</LinkRow>
              </div>
            </div>
          ) : (
            <Button
              type="submit"
              disabled={busy || !online || authStatus === 'loading' || !code.trim() || !email.trim()}
              aria-busy={busy}
            >
              {busy ? 'Checking…' : 'Email me a link'}
            </Button>
          )}
        </form>
      )}

      <RedeemMessage result={shown} text={message} />

      {done ? (
        <p className="ww-muted" data-state="confirmed-note">
          The seat is on the account that entered the code. Sign in to that account on this device to start
          learning.
        </p>
      ) : null}

      {pending ? (
        <div className="ww-row" style={{ flexWrap: 'wrap' }} data-state="check-email">
          <Button
            variant="ghost"
            onClick={() => {
              setShown(null);
            }}
          >
            Use a different email or send again
          </Button>
        </div>
      ) : null}

      <div className="ww-grownups-actions" data-screen="redeem-exits">
        {done || shown?.status === 'already_active' ? (
          <Button block onClick={() => setView(signedIn ? 'dashboard' : 'grownups')}>
            {signedIn ? 'Go to dashboard' : 'Parent account'}
          </Button>
        ) : (
          <>
            {pendingUpgrade ? (
              <LinkRow onClick={backToPlan}>Back to the plan</LinkRow>
            ) : null}
            <LinkRow onClick={() => setView('grownups')}>Parent account</LinkRow>
          </>
        )}
        <LinkRow onClick={() => setView('home')}>Back to learning</LinkRow>
      </div>
    </div>
  );
}

function RedeemMessage({ result, text }: { result: RedeemResult | null; text: { text: string; error: boolean } | null }) {
  if (!result || !text) return null;
  return (
    <p
      className={`ww-notice${text.error ? ' is-error' : ''}`}
      role={text.error ? 'alert' : 'status'}
      data-redeem-status={result.status}
    >
      {text.text}
    </p>
  );
}
