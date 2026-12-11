import { useEffect, useState } from 'react';
import { useWondralStore } from '../app/store';
import { useShowUpgrade } from '../app/hooks';
import { accessTerm, openNotice } from '../core/accessTerm';
import { isEntitlementActive, seatLimit } from '../core/entitlement';
import { hydrateActiveStudent } from '../core/hydrate';
import { getAllStudentProgress } from '../core/progress';
import { getLatestReceipt, type StoredReceipt } from '../core/receipts';
import { pollLatestReceipt } from '../core/receiptWatch';
import { AVATARS, DEFAULT_AVATAR } from '../data/avatars';
import { Card } from './components/Card';
import { Button } from './components/Button';
import { Badge } from './components/Badge';
import { Chip } from './components/Chip';
import { ReceiptPanel } from './ReceiptPanel';
import { LegalLink } from './components/LegalLink';

/**
 * Parent dashboard — the roster of student profiles. Add / rename / remove
 * students and pick who is "learning as" right now (which namespaces progress).
 * Per-student completion counts are grouped from the parent's own progress rows.
 */
export function ParentDashboard() {
  const students = useWondralStore((s) => s.students);
  const activeStudentId = useWondralStore((s) => s.activeStudentId);
  const setActiveStudent = useWondralStore((s) => s.setActiveStudent);
  const addStudent = useWondralStore((s) => s.addStudent);
  const renameStudent = useWondralStore((s) => s.renameStudent);
  const removeStudent = useWondralStore((s) => s.removeStudent);
  const setView = useWondralStore((s) => s.setView);
  const signOut = useWondralStore((s) => s.signOut);
  const entitlement = useWondralStore((s) => s.entitlement);
  const authUser = useWondralStore((s) => s.authUser);
  const signedIn = Boolean(authUser && !authUser.isAnonymous);
  const checkoutNotice = useWondralStore((s) => s.checkoutNotice);
  const purchaseLookup = useWondralStore((s) => s.purchaseLookup);
  const openAuth = useWondralStore((s) => s.openAuth);
  const showUpgrade = useShowUpgrade();
  const unlocked = isEntitlementActive(entitlement) || checkoutNotice === 'unlocked';
  const term = accessTerm(entitlement);
  const [receipt, setReceipt] = useState<StoredReceipt | null>(null);
  const [receiptError, setReceiptError] = useState(false);
  const [receiptAttempt, setReceiptAttempt] = useState(0);
  const purchaseReturn =
    checkoutNotice === 'unlocking' ||
    checkoutNotice === 'unlocked' ||
    checkoutNotice === 'pending' ||
    checkoutNotice === 'needs-sign-in';
  // A checkout return can still be holding last year's row while the new
  // payment records. Don't call that year over. An already-open row still
  // names its end date.
  const closedText = purchaseReturn ? null : term.closedText;

  // New purchases are one student. A stored row can still carry more seats
  // (an older multi grant). At the cap the add form is replaced by a notice.
  const seats = seatLimit(entitlement);
  const atSeatCap = students.length >= seats;

  const [counts, setCounts] = useState<Record<string, number>>({});
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState<string>(DEFAULT_AVATAR);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authUser || authUser.isAnonymous) return;
    let cancelled = false;
    void (async () => {
      try {
        const row = await pollLatestReceipt(() => getLatestReceipt(authUser.id), {
          attempts: purchaseReturn ? 6 : 1,
        });
        if (cancelled) return;
        if (row) {
          setReceipt(row);
          setReceiptError(false);
          return;
        }
        setReceiptError(false);
      } catch (err) {
        console.warn('[receipt] load failed', err);
        if (!cancelled && purchaseReturn) setReceiptError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authUser, purchaseReturn, receiptAttempt]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const rows = await getAllStudentProgress();
        if (cancelled) return;
        const c: Record<string, number> = {};
        for (const r of rows) {
          if (r.completed && r.student_id) c[r.student_id] = (c[r.student_id] ?? 0) + 1;
        }
        setCounts(c);
      } catch {
        // best-effort — dashboard still works without counts
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [students.length]);

  async function add() {
    const name = nickname.trim();
    if (!name) return;
    setBusy(true);
    setError(null);
    try {
      const stu = await addStudent(name, avatar);
      if (stu) {
        setNickname('');
        setAvatar(DEFAULT_AVATAR);
      }
    } catch (err) {
      setError((err as Error).message || 'Could not add student.');
    } finally {
      setBusy(false);
    }
  }

  function startLearning(id: string) {
    setActiveStudent(id);
    void hydrateActiveStudent();
    setView('home');
  }

  async function rename(id: string, current: string) {
    const next = window.prompt('Rename student', current);
    if (next && next.trim() && next.trim() !== current) {
      try {
        await renameStudent(id, next.trim());
      } catch {
        /* ignore */
      }
    }
  }

  async function remove(id: string, name: string) {
    if (window.confirm(`Remove ${name}? Their progress will be deleted.`)) {
      try {
        await removeStudent(id);
      } catch {
        /* ignore */
      }
    }
  }

  return (
    <div className="ww-stack" style={{ maxWidth: 760, margin: '0 auto' }}>
      <div>
        <p className="ww-eyebrow">Parent dashboard</p>
        <h1 className="text-gradient-hero">Your learners</h1>
      </div>

      {showUpgrade && !purchaseReturn ? (
        <div className="ww-row">
          <Button onClick={() => setView('paywall')}>See the plan</Button>
        </div>
      ) : null}

      {checkoutNotice === 'needs-sign-in' && !signedIn ? (
        <Card className="ww-stack" data-screen="checkout-signin">
          <div>
            <p className="ww-eyebrow">Payment received</p>
            <h2 className="text-gradient">Open the parent account</h2>
          </div>
          <p className="ww-muted">
            Sign in as the parent who paid, and this device will unlock.
          </p>
          <Button type="button" onClick={() => openAuth('sign-in')}>
            Sign in
          </Button>
        </Card>
      ) : null}

      {closedText ? (
        <div className="ww-notice" data-screen="access-term" role="status">
          {closedText}
        </div>
      ) : null}

      {students.length === 0 ? (
        <div className="ww-notice" data-screen={unlocked ? 'unlocked' : 'learners-empty'} role="status">
          {unlocked
            ? openNotice(
                purchaseLookup === 'unlocked'
                  ? 'This account is already unlocked. Add the one student on this plan, then start learning.'
                  : 'You’re unlocked. Add the one student on this plan, then start learning.',
                term,
              )
            : 'No students yet. Add your first learner below to start tracking their progress.'}
        </div>
      ) : unlocked ? (
        <div className="ww-notice" data-screen="unlocked" role="status">
          {openNotice('You’re unlocked. Tap Start to open every root for this student.', term)}
        </div>
      ) : null}

      {receipt ? (
        <ReceiptPanel row={receipt} onSaved={setReceipt} />
      ) : purchaseReturn || receiptError ? (
        <Card className="ww-stack" data-screen="receipt-pending">
          <div>
            <p className="ww-eyebrow">Receipt</p>
            <h2 className="text-gradient">Your purchase</h2>
          </div>
          <div className="ww-notice" role="status">
            {receiptError
              ? 'Could not load the receipt yet. It will show here when the payment finishes recording.'
              : 'Payment received. Your receipt will show here when it finishes recording.'}
          </div>
          <Button type="button" onClick={() => setReceiptAttempt((n) => n + 1)}>
            Check again
          </Button>
        </Card>
      ) : null}

      {students.length > 0 ? (
        <div className="ww-stack">
          {students.map((stu) => (
            <Card key={stu.id} className="ww-row" style={{ justifyContent: 'space-between' }}>
              <div className="ww-row">
                <span aria-hidden="true" style={{ fontSize: 28 }}>
                  {stu.avatar}
                </span>
                <div>
                  <strong style={{ fontFamily: 'var(--font-display)' }}>{stu.nickname}</strong>
                  <div className="ww-lock">{counts[stu.id] ?? 0} roots learned</div>
                </div>
                {activeStudentId === stu.id ? (
                  <Badge variant="solid" jewel="jade">
                    Learning as
                  </Badge>
                ) : null}
              </div>
              <div className="ww-row">
                <Button size="sm" onClick={() => startLearning(stu.id)}>
                  Start
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void rename(stu.id, stu.nickname)}
                >
                  Rename
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void remove(stu.id, stu.nickname)}
                >
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : null}

      {atSeatCap ? (
        <Card className="ww-stack">
          <p className="ww-eyebrow">Add a student</p>
          <div className="ww-notice" role="status">
            {seats === 1
              ? 'This plan includes one student profile, and it is in use. Remove a profile to add a different learner.'
              : `This plan includes ${seats} student profiles, and all of them are in use. Remove a profile to make room for a new learner.`}
          </div>
        </Card>
      ) : (
        <Card className="ww-stack">
          <p className="ww-eyebrow">Add a student</p>
          {error ? (
            <div className="ww-notice is-error" role="alert">
              {error}
            </div>
          ) : null}
          <label className="ww-sr" htmlFor="ww-student-nick">
            Nickname
          </label>
          <input
            id="ww-student-nick"
            className="ww-input"
            placeholder="Nickname"
            value={nickname}
            maxLength={30}
            onChange={(e) => setNickname(e.target.value)}
          />
          <div className="ww-row">
            {AVATARS.map((a) => (
              <Chip key={a} selected={avatar === a} onClick={() => setAvatar(a)}>
                {a}
              </Chip>
            ))}
          </div>
          <Button disabled={busy || !nickname.trim()} onClick={() => void add()}>
            {busy ? 'Adding…' : 'Add student'}
          </Button>
        </Card>
      )}

      <p className="ww-muted ww-legal-links">
        <LegalLink page="privacy">Privacy</LegalLink>
        <LegalLink page="terms">Terms</LegalLink>
        <LegalLink page="support">Support</LegalLink>
      </p>
      <div className="ww-row">
        <Button variant="ghost" onClick={() => setView('report')}>
          Progress report
        </Button>
        <Button variant="ghost" onClick={() => void signOut()}>
          Sign out
        </Button>
        <Button variant="ghost" onClick={() => setView('home')}>
          Back to learning
        </Button>
      </div>
    </div>
  );
}
