import { useState } from 'react';
import { useWondralStore } from '../app/store';
import {
  resendConfirmationEmail,
  signIn,
  signUp,
  resetPasswordForEmail,
  updateUserPassword,
} from '../core/auth';
import { saveAuthIntent } from '../core/authIntentStorage';
import { loadAccountAfterSignIn } from '../core/hydrate';
import { hasSupabaseConfig } from '../app/hooks';
import { Button } from './components/Button';
import { LegalLink } from './components/LegalLink';
import { LinkRow } from './components/LinkRow';

type Mode = 'sign-in' | 'sign-up' | 'forgot';

function isEmailNotConfirmed(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  if (err.message.toLowerCase().includes('email not confirmed')) return true;
  const code = (err as { code?: string }).code;
  return code === 'email_not_confirmed';
}

function persistAuthIntentFromStore(): void {
  const s = useWondralStore.getState();
  if (s.pendingRedeemCode || s.pendingRedeemEmail || s.pendingRedeemIntent)
    saveAuthIntent('redeem', { pendingPlan: s.pendingUpgrade });
  else if (s.pendingUpgrade)
    saveAuthIntent('upgrade', { pendingCheckout: s.pendingCheckout });
  else if (s.pendingRestore) saveAuthIntent('restore');
}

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
  const pendingRedeemIntent = useWondralStore((s) => s.pendingRedeemIntent);
  const pendingRedeemCode = useWondralStore((s) => s.pendingRedeemCode);
  const pendingRedeemEmail = useWondralStore((s) => s.pendingRedeemEmail);
  const pendingRedeem = Boolean(pendingRedeemIntent || pendingRedeemCode || pendingRedeemEmail);
  const checkoutNotice = useWondralStore((s) => s.checkoutNotice);
  const authIntent = useWondralStore((s) => s.authIntent);
  const sessionExpiredReauth = useWondralStore((s) => s.sessionExpiredReauth);
  const endPasswordRecovery = useWondralStore((s) => s.endPasswordRecovery);
  const holdPasswordReset = useWondralStore((s) => s.holdPasswordReset);
  const clearPasswordReset = useWondralStore((s) => s.clearPasswordReset);

  const [mode, setMode] = useState<Mode>(
    pendingUpgrade && !passwordRecovery && !sessionExpiredReauth
      ? authIntent === 'sign-in'
        ? 'sign-in'
        : 'sign-up'
      : authIntent,
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [awaitingEmailConfirm, setAwaitingEmailConfirm] = useState(false);
  const [showResendForSignInError, setShowResendForSignInError] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [resendInfo, setResendInfo] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);

  function clearResendState() {
    setResendInfo(null);
    setResendError(null);
    setShowResendForSignInError(false);
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setInfo(null);
    setAwaitingEmailConfirm(false);
    clearResendState();
  }

  function leaveAuth() {
    const s = useWondralStore.getState();
    // Home would drop a Go Premium or Already bought? request. The profile
    // load continues it. A paid return stays put until the grant is read.
    if (
      s.pendingUpgrade ||
      s.pendingCheckout ||
      s.pendingRestore ||
      s.pendingRedeemCode ||
      s.pendingRedeemEmail ||
      s.pendingRedeemIntent
    )
      return;
    if (
      s.checkoutNotice === 'needs-sign-in' ||
      s.checkoutNotice === 'unlocking' ||
      s.checkoutNotice === 'pending'
    ) {
      return;
    }
    setView('home');
  }

  function backToPlan() {
    const store = useWondralStore.getState();
    // Have a code? stays on the code path. The plan is waiting behind it.
    if (store.pendingRedeemCode || store.pendingRedeemEmail || store.pendingRedeemIntent) return;
    store.clearPendingRestore();
    store.clearPendingUpgrade();
    store.setView('paywall');
  }

  async function resendConfirmation() {
    const address = email.trim();
    if (!address) {
      setResendError('Enter your parent email above, then try again.');
      return;
    }
    setResendBusy(true);
    setResendInfo(null);
    setResendError(null);
    try {
      await resendConfirmationEmail(address);
      setResendInfo('Confirmation email resent — check your inbox.');
    } catch (err) {
      setResendError((err as Error).message || 'Could not resend the confirmation email.');
    } finally {
      setResendBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    clearResendState();
    setBusy(true);
    try {
      if (passwordRecovery) {
        await updateUserPassword(password);
        endPasswordRecovery();
        clearPasswordReset();
        await loadAccountAfterSignIn();
        const store = useWondralStore.getState();
        if (store.resumePendingRedeem()) return;
        if (store.pendingRestore) return;
        if (store.resumePendingUpgrade()) return;
        if (store.view === 'auth') setView('home');
        return;
      }
      if (mode === 'forgot') {
        persistAuthIntentFromStore();
        await resetPasswordForEmail(email);
        holdPasswordReset();
        setInfo('Check your email for a password-reset link.');
        return;
      }
      if (mode === 'sign-up') {
        persistAuthIntentFromStore();
        const { session } = await signUp({ email, password });
        if (!session) {
          setAwaitingEmailConfirm(true);
          setInfo('Account created — check your email to confirm, then sign in.');
          return;
        }
        // Session present (e.g. confirmations off): hydrate routes to consent,
        // or back to the plan when this sign-up started from Go Premium.
        leaveAuth();
        return;
      }
      persistAuthIntentFromStore();
      await signIn({ email, password });
      clearPasswordReset();
      leaveAuth();
    } catch (err) {
      const unconfirmed = isEmailNotConfirmed(err);
      setShowResendForSignInError(unconfirmed);
      setError((err as Error).message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const canReturnToPlan =
    (pendingUpgrade || pendingRestore) && !pendingRedeem && !passwordRecovery;

  if (!hasSupabaseConfig) {
    return (
      <div className="ww-form ww-auth" data-screen="auth-unavailable">
        <p className="ww-eyebrow">Parent account</p>
        <h1 className="text-gradient-hero">Accounts coming soon</h1>
        <p className="ww-muted">
          Parent accounts aren’t available in this preview. The free starter roots still work.
        </p>
        <div className="ww-auth-exits">
          {canReturnToPlan ? <LinkRow onClick={backToPlan}>Back to the plan</LinkRow> : null}
          <LinkRow onClick={() => setView('home')}>Back to learning</LinkRow>
        </div>
      </div>
    );
  }

  const title = passwordRecovery
    ? 'Set a new password'
    : mode === 'sign-up'
      ? 'Create a parent account'
      : mode === 'forgot'
        ? 'Reset your password'
        : 'Sign in';

  const showPostSignupResend = awaitingEmailConfirm && mode === 'sign-up' && !passwordRecovery;
  const passwordLabel = passwordRecovery ? 'New password' : 'Password';

  return (
    <form className="ww-form ww-auth" data-screen="auth" onSubmit={(e) => void submit(e)}>
      <p className="ww-eyebrow">Parent account</p>
      <h1 className="text-gradient-hero">{title}</h1>
      {sessionExpiredReauth && !passwordRecovery && mode !== 'forgot' ? (
        <p className="ww-muted" data-screen="session-expired-return">
          Sign-in expired. Sign in again to return to the plan.
        </p>
      ) : pendingUpgrade && !pendingRedeem && passwordRecovery ? (
        <p className="ww-muted" data-screen="upgrade-return">
          Set a new password, then back to the plan.
        </p>
      ) : pendingUpgrade && !pendingRedeem && mode === 'forgot' ? (
        <p className="ww-muted" data-screen="upgrade-return">
          Reset the password, then back to the plan.
        </p>
      ) : pendingUpgrade && !pendingRedeem && !passwordRecovery && mode !== 'forgot' ? (
        <p className="ww-muted" data-screen="upgrade-return">
          {mode === 'sign-up' ? 'Create the account, then back to the plan.' : 'Sign in, then back to the plan.'}
        </p>
      ) : null}
      {pendingRestore && !pendingUpgrade && passwordRecovery ? (
        <p className="ww-muted" data-screen="restore-return">
          Set a new password, then look up the purchase.
        </p>
      ) : pendingRestore && !pendingUpgrade && mode === 'forgot' ? (
        <p className="ww-muted" data-screen="restore-return">
          Reset the password, then look up the purchase.
        </p>
      ) : pendingRestore && !pendingUpgrade && !passwordRecovery ? (
        <p className="ww-muted" data-screen="restore-return">
          Sign in to look up a purchase on this account.
        </p>
      ) : null}
      {checkoutNotice === 'needs-sign-in' && !pendingUpgrade && !passwordRecovery ? (
        <p className="ww-muted" data-screen="checkout-signin">
          Payment received. Sign in as the parent who paid to unlock this device.
        </p>
      ) : null}

      {!passwordRecovery && mode !== 'forgot' ? (
        <>
          <p className="ww-muted">
            Wondral Words is a kids’ product. A parent creates the account and gives consent; children
            learn under student profiles. By {mode === 'sign-up' ? 'creating an account' : 'signing in'}{' '}
            you agree to the Terms of Service and Privacy Policy.
          </p>
          <p className="ww-legal-links">
            <LegalLink page="terms" />
            <LegalLink page="privacy" />
          </p>
        </>
      ) : null}

      {!passwordRecovery && mode !== 'forgot' ? (
        <div className="ww-auth-modes" role="group" aria-label="Account action">
          <Button
            type="button"
            variant={mode === 'sign-in' ? 'spark' : 'ghost'}
            aria-pressed={mode === 'sign-in'}
            onClick={() => switchMode('sign-in')}
          >
            Sign in
          </Button>
          <Button
            type="button"
            variant={mode === 'sign-up' ? 'spark' : 'ghost'}
            aria-pressed={mode === 'sign-up'}
            onClick={() => switchMode('sign-up')}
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
      {showResendForSignInError && mode === 'sign-in' ? (
        <Button type="button" block disabled={resendBusy} onClick={() => void resendConfirmation()}>
          {resendBusy ? 'Sending…' : 'Resend confirmation email'}
        </Button>
      ) : null}
      {info ? (
        <div className="ww-notice" role="status">
          {info}
        </div>
      ) : null}
      {showPostSignupResend ? (
        <Button type="button" block disabled={resendBusy} onClick={() => void resendConfirmation()}>
          {resendBusy ? 'Sending…' : 'Resend confirmation email'}
        </Button>
      ) : null}
      {resendInfo ? (
        <div className="ww-notice" role="status">
          {resendInfo}
        </div>
      ) : null}
      {resendError ? (
        <div className="ww-notice is-error" role="alert">
          {resendError}
        </div>
      ) : null}

      {!passwordRecovery && (
        <div className="ww-auth-field">
          <label className="ww-gate-label" htmlFor="ww-auth-email">
            Parent email
          </label>
          <input
            id="ww-auth-email"
            className="ww-input"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
      )}

      {(passwordRecovery || mode !== 'forgot') && (
        <div className="ww-auth-field">
          <label className="ww-gate-label" htmlFor="ww-auth-password">
            {passwordLabel}
          </label>
          <input
            id="ww-auth-password"
            className="ww-input"
            type="password"
            autoComplete={mode === 'sign-up' || passwordRecovery ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
        </div>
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

      <div className="ww-auth-exits">
        {!passwordRecovery && mode === 'sign-in' ? (
          <LinkRow onClick={() => switchMode('forgot')}>Forgot password?</LinkRow>
        ) : null}
        {!passwordRecovery && mode === 'forgot' ? (
          <LinkRow onClick={() => switchMode('sign-in')}>Back to sign in</LinkRow>
        ) : null}
        {canReturnToPlan ? <LinkRow onClick={backToPlan}>Back to the plan</LinkRow> : null}
        <LinkRow onClick={() => setView('home')}>Back to learning</LinkRow>
      </div>
    </form>
  );
}