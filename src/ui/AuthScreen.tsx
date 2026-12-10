import { useState } from 'react';
import { useWondralStore } from '../app/store';
import {
  signIn,
  signUp,
  resetPasswordForEmail,
  updateUserPassword,
} from '../core/auth';
import { hasSupabaseConfig } from '../app/hooks';
import { Button } from './components/Button';
import { LegalLink } from './components/LegalLink';

type Mode = 'sign-in' | 'sign-up' | 'forgot';

/**
 * Sign-in / sign-up / password-recovery. The parent is the account root (COPPA):
 * accounts are created by a parent. After a successful auth the onAuthStateChange
 * subscription in hydrate.ts loads the profile and routes to consent or the
 * dashboard, so this screen just settles the session and steps out of the way.
 */
export function AuthScreen() {
  const setView = useWondralStore((s) => s.setView);
  const passwordRecovery = useWondralStore((s) => s.passwordRecovery);
  const pendingUpgrade = useWondralStore((s) => s.pendingUpgrade);
  const pendingRestore = useWondralStore((s) => s.pendingRestore);
  const checkoutNotice = useWondralStore((s) => s.checkoutNotice);
  const authIntent = useWondralStore((s) => s.authIntent);
  const endPasswordRecovery = useWondralStore((s) => s.endPasswordRecovery);

  const [mode, setMode] = useState<Mode>(
    pendingUpgrade && !passwordRecovery ? 'sign-up' : authIntent,
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  function leaveAuth() {
    const s = useWondralStore.getState();
    // Home would drop a Go Premium or Already bought? request. The profile
    // load continues it. A paid return stays put until the grant is read.
    if (s.pendingUpgrade || s.pendingRestore || s.pendingRedeemCode || s.pendingRedeemEmail) return;
    if (
      s.checkoutNotice === 'needs-sign-in' ||
      s.checkoutNotice === 'unlocking' ||
      s.checkoutNotice === 'pending'
    ) {
      return;
    }
    setView('home');
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (passwordRecovery) {
        await updateUserPassword(password);
        endPasswordRecovery();
        setView('home');
        return;
      }
      if (mode === 'forgot') {
        await resetPasswordForEmail(email);
        setInfo('Check your email for a password-reset link.');
        return;
      }
      if (mode === 'sign-up') {
        const { session } = await signUp({ email, password });
        if (!session) {
          setInfo('Account created — check your email to confirm, then sign in.');
          return;
        }
        // Session present (e.g. confirmations off): hydrate routes to consent,
        // or back to the plan when this sign-up started from Go Premium.
        leaveAuth();
        return;
      }
      await signIn({ email, password });
      leaveAuth();
    } catch (err) {
      setError((err as Error).message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!hasSupabaseConfig) {
    return (
      <div className="ww-center ww-stack">
        <h1 className="text-gradient-hero">Accounts coming soon</h1>
        <p className="ww-muted" style={{ maxWidth: 420 }}>
          This preview build has no auth backend configured. The free Tier 1 roots work without an
          account. Connect Supabase to enable parent accounts and progress saving.
        </p>
        <Button variant="ghost" onClick={() => setView('home')}>
          Back to learning
        </Button>
      </div>
    );
  }

  const title = passwordRecovery
    ? 'Set a new password'
    : mode === 'sign-up'
      ? 'Create a parent account'
      : mode === 'forgot'
        ? 'Reset your password'
        : 'Sign in or create account';

  return (
    <form className="ww-form" onSubmit={(e) => void submit(e)}>
      <p className="ww-eyebrow">Parent account</p>
      <h1 className="text-gradient-hero">{title}</h1>
      {pendingUpgrade && !passwordRecovery && mode !== 'forgot' ? (
        <p className="ww-muted" data-screen="upgrade-return">
          {mode === 'sign-up'
            ? 'After you create the account, we’ll bring you back to the plan.'
            : 'After you sign in, we’ll bring you back to the plan.'}
        </p>
      ) : null}
      {pendingRestore && !pendingUpgrade && !passwordRecovery ? (
        <p className="ww-muted" data-screen="restore-return">
          After you sign in, we’ll look up a purchase on this account.
        </p>
      ) : null}
      {checkoutNotice === 'needs-sign-in' && !pendingUpgrade && !passwordRecovery ? (
        <p className="ww-muted" data-screen="checkout-signin">
          Payment received. Sign in as the parent who paid, and this device will unlock.
        </p>
      ) : null}

      {!passwordRecovery && mode !== 'forgot' ? (
        <p className="ww-muted">
          Wondral Words is a kids’ product. A parent creates the account and gives consent; children
          learn under student profiles. By {mode === 'sign-up' ? 'creating an account' : 'signing in'}{' '}
          you agree to the <LegalLink page="terms" /> and <LegalLink page="privacy" />.
        </p>
      ) : null}

      {!passwordRecovery && mode !== 'forgot' ? (
        <div className="ww-row" style={{ flexWrap: 'wrap' }}>
          <Button
            type="button"
            variant={mode === 'sign-in' ? 'spark' : 'ghost'}
            onClick={() => setMode('sign-in')}
          >
            Sign in
          </Button>
          <Button
            type="button"
            variant={mode === 'sign-up' ? 'spark' : 'ghost'}
            onClick={() => setMode('sign-up')}
          >
            Create account
          </Button>
        </div>
      ) : null}

      {error ? (
        <div className="ww-notice is-error" role="alert">
          {error}
        </div>
      ) : null}
      {info ? (
        <div className="ww-notice" role="status">
          {info}
        </div>
      ) : null}

      {!passwordRecovery && (
        <>
          <label className="ww-sr" htmlFor="ww-auth-email">
            Parent email
          </label>
          <input
            id="ww-auth-email"
            className="ww-input"
            type="email"
            placeholder="Parent email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </>
      )}

      {mode !== 'forgot' && (
        <>
          <label className="ww-sr" htmlFor="ww-auth-password">
            {passwordRecovery ? 'New password' : 'Password'}
          </label>
          <input
            id="ww-auth-password"
            className="ww-input"
            type="password"
            placeholder={passwordRecovery ? 'New password' : 'Password'}
            autoComplete={mode === 'sign-up' || passwordRecovery ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
        </>
      )}

      <Button type="submit" block disabled={busy}>
        {busy
          ? 'Working…'
          : passwordRecovery
            ? 'Save password'
            : mode === 'sign-up'
              ? 'Create account'
              : mode === 'forgot'
                ? 'Send reset link'
                : 'Sign in'}
      </Button>

      {!passwordRecovery && mode === 'sign-in' ? (
        <Button variant="ghost" type="button" onClick={() => setMode('forgot')}>
          Forgot password?
        </Button>
      ) : null}
      {!passwordRecovery && mode === 'forgot' ? (
        <Button variant="ghost" type="button" onClick={() => setMode('sign-in')}>
          Back to sign in
        </Button>
      ) : null}

      <Button variant="ghost" size="sm" type="button" onClick={() => setView('home')}>
        Back to learning
      </Button>
    </form>
  );
}
