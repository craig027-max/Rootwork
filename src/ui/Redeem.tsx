import { useState, type FormEvent } from 'react';
import { useWondralStore } from '../app/store';
import { useOnline } from '../app/hooks';
import { getEntitlement } from '../core/entitlement';
import { redeemActivationCode, redeemMessage } from '../core/redeem';
import type { RedeemResult } from '../core/activationCode';
import { Button } from './components/Button';

type Shown = RedeemResult | null;

/**
 * Grown-up page for a prepaid activation code (MyScholarShop / Step Up).
 * Behind the parent gate like the plan, and linked only from the grown-up
 * area. No price, no checkout. A signed-out grown-up can type the code first;
 * it is kept through sign-in and consent.
 */
export function Redeem() {
  const authStatus = useWondralStore((s) => s.authStatus);
  const authUser = useWondralStore((s) => s.authUser);
  const setView = useWondralStore((s) => s.setView);
  const online = useOnline();
  const [code, setCode] = useState(() => useWondralStore.getState().pendingRedeemCode ?? '');
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<Shown>(null);
  const signedIn = authStatus === 'authenticated' && Boolean(authUser && !authUser.isAnonymous);
  const needsSignIn = !signedIn && authStatus !== 'loading';

  function goSignIn(mode: 'sign-in' | 'sign-up') {
    const store = useWondralStore.getState();
    store.clearPendingUpgrade();
    store.clearPendingRestore();
    store.holdRedeem(code);
    store.openAuth(mode);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (needsSignIn) {
      goSignIn('sign-in');
      return;
    }
    if (!code.trim()) return;
    setBusy(true);
    setShown(null);
    try {
      const result = await redeemActivationCode(code);
      const store = useWondralStore.getState();
      if (result.status === 'unauthenticated') {
        store.holdRedeem(code);
        setShown(result);
        return;
      }
      if (result.status === 'consent_required') {
        store.holdRedeem(code);
        store.setView('consent');
        return;
      }
      store.clearPendingRedeem();
      setShown(result);
      if (result.status === 'redeemed' || result.status === 'already_active') {
        const parentId = store.authUser?.id;
        if (parentId) {
          try {
            store.setEntitlement(await getEntitlement(parentId));
          } catch {
            // The license is saved server-side; the next load picks it up.
          }
        }
      }
    } finally {
      setBusy(false);
    }
  }

  const showSignIn = needsSignIn || shown?.status === 'unauthenticated';
  const done = shown?.status === 'redeemed';

  return (
    <div className="ww-stack ww-form ww-redeem" data-screen="redeem" style={{ maxWidth: 560, margin: '0 auto' }}>
      <div>
        <p className="ww-eyebrow">For grown-ups</p>
        <h1 className="text-gradient-hero">Have a code?</h1>
        <p className="ww-muted">
          Enter the activation code from your order email. It unlocks Single Scholar for one year.
        </p>
      </div>

      {done ? null : (
        <form className="ww-stack" onSubmit={(e) => void submit(e)} data-screen="redeem-form">
          <label className="ww-gate-label" htmlFor="ww-redeem-code">
            Activation code
          </label>
          <input
            id="ww-redeem-code"
            className="ww-input"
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
          {showSignIn ? (
            <div className="ww-stack" data-state="sign-in-needed">
              <p className="ww-notice" role="status">
                Sign in or create a grown-up account to use this code. We’ll keep the code you typed.
              </p>
              <div className="ww-row" style={{ flexWrap: 'wrap' }}>
                <Button type="button" onClick={() => goSignIn('sign-in')}>
                  Sign in to use code
                </Button>
                <Button type="button" variant="ghost" onClick={() => goSignIn('sign-up')}>
                  Create account
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="submit"
              disabled={busy || !online || authStatus === 'loading' || !code.trim()}
              aria-busy={busy}
            >
              {busy ? 'Checking code…' : 'Use code'}
            </Button>
          )}
        </form>
      )}

      <RedeemMessage result={shown} />

      <div className="ww-row" style={{ flexWrap: 'wrap' }}>
        {done || shown?.status === 'already_active' ? (
          <Button onClick={() => setView('dashboard')}>Go to dashboard</Button>
        ) : null}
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

function RedeemMessage({ result }: { result: Shown }) {
  if (!result) return null;
  const msg = redeemMessage(result);
  if (!msg) return null;
  return (
    <p
      className={`ww-notice${msg.error ? ' is-error' : ''}`}
      role={msg.error ? 'alert' : 'status'}
      data-redeem-status={result.status}
    >
      {msg.text}
    </p>
  );
}
