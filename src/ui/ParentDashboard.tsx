import { useEffect, useId, useRef, useState } from 'react';
import { useWondralStore } from '../app/store';
import { useShowUpgrade } from '../app/hooks';
import { accessTerm, dashboardNotice } from '../core/accessTerm';
import { isEntitlementActive, seatLimit } from '../core/entitlement';
import { hydrateActiveStudent } from '../core/hydrate';
import { getAllStudentProgress } from '../core/progress';
import { readDashboardCounts, writeDashboardCounts } from '../core/dashboardCounts';
import { paywallCarryOverLine } from '../core/paywallSummary';
import { getLatestReceipt, type StoredReceipt } from '../core/receipts';
import { pollLatestReceipt } from '../core/receiptWatch';
import { AVATARS, DEFAULT_AVATAR } from '../data/avatars';
import { Card } from './components/Card';
import { Button } from './components/Button';
import { Chip } from './components/Chip';
import { ReceiptPanel } from './ReceiptPanel';
import { ReceiptSkeleton } from './ReceiptSkeleton';
import { ParentDashboardSkeleton } from './ParentDashboardSkeleton';
import { Skeleton } from './components/Skeleton';
import { LegalLink } from './components/LegalLink';

type InlineAction = { studentId: string; mode: 'rename' | 'remove' };

/**
 * Parent dashboard — the roster of student profiles. Add / rename / remove
 * students and pick who is "learning as" right now (which namespaces progress).
 * Per-student completion counts are grouped from the parent's own progress rows.
 */
export function ParentDashboard() {
  const students = useWondralStore((s) => s.students);
  const activeStudentId = useWondralStore((s) => s.activeStudentId);
  const completedRootCount = useWondralStore((s) => s.completedRoots.size);
  const stats = useWondralStore((s) => s.stats);
  const setActiveStudent = useWondralStore((s) => s.setActiveStudent);
  const addStudent = useWondralStore((s) => s.addStudent);
  const renameStudent = useWondralStore((s) => s.renameStudent);
  const removeStudent = useWondralStore((s) => s.removeStudent);
  const setView = useWondralStore((s) => s.setView);
  const signOut = useWondralStore((s) => s.signOut);
  const entitlement = useWondralStore((s) => s.entitlement);
  const authUser = useWondralStore((s) => s.authUser);
  const authStatus = useWondralStore((s) => s.authStatus);
  const entitlementLoaded = useWondralStore((s) => s.entitlementLoaded);
  const signedIn = Boolean(authUser && !authUser.isAnonymous);
  const gateLoading =
    authStatus === 'loading' || (authStatus === 'authenticated' && !entitlementLoaded);
  const checkoutNotice = useWondralStore((s) => s.checkoutNotice);
  const purchaseLookup = useWondralStore((s) => s.purchaseLookup);
  const openAuth = useWondralStore((s) => s.openAuth);
  const showUpgrade = useShowUpgrade();
  const unlocked = isEntitlementActive(entitlement) || checkoutNotice === 'unlocked';
  const purchaseReturn =
    checkoutNotice === 'unlocking' ||
    checkoutNotice === 'unlocked' ||
    checkoutNotice === 'pending' ||
    checkoutNotice === 'needs-sign-in';
  const notice = dashboardNotice({
    unlocked,
    purchaseReturn,
    hasStudents: students.length > 0,
    alreadyUnlocked: purchaseLookup === 'unlocked',
    term: accessTerm(entitlement),
  });
  const carryOver =
    students.length === 0
      ? paywallCarryOverLine({
          completedRootCount,
          xp: stats.xp,
          streakCurrent: stats.streakCurrent,
        })
      : null;
  const [receipt, setReceipt] = useState<StoredReceipt | null>(null);
  const [receiptError, setReceiptError] = useState(false);
  const [receiptAttempt, setReceiptAttempt] = useState(0);

  // New purchases are one student. A stored row can still carry more seats
  // (an older multi grant). At the cap the add form is replaced by a notice.
  const seats = seatLimit(entitlement);
  const atSeatCap = students.length >= seats;

  const parentId = authUser && !authUser.isAnonymous ? authUser.id : null;
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    parentId ? (readDashboardCounts(parentId) ?? {}) : {},
  );
  const [countsReady, setCountsReady] = useState(() =>
    !parentId || Boolean(readDashboardCounts(parentId)),
  );
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState<string>(DEFAULT_AVATAR);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [inline, setInline] = useState<InlineAction | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [inlineBusy, setInlineBusy] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const addStudentId = useId();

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
    if (!parentId) return;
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
        setCountsReady(true);
        writeDashboardCounts(parentId, c);
      } catch {
        // best-effort — dashboard still works without counts
        if (!cancelled) setCountsReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [students.length, parentId]);

  useEffect(() => {
    if (inline?.mode !== 'rename') return;
    const input = renameInputRef.current;
    input?.focus();
    input?.select();
  }, [inline?.studentId, inline?.mode]);

  function closeInline() {
    setInline(null);
    setInlineError(null);
    setRenameDraft('');
  }

  function beginRename(id: string, current: string) {
    setInline({ studentId: id, mode: 'rename' });
    setRenameDraft(current);
    setInlineError(null);
  }

  function beginRemove(id: string) {
    setInline({ studentId: id, mode: 'remove' });
    setInlineError(null);
  }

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

  async function saveRename(id: string, original: string) {
    const next = renameDraft.trim();
    if (!next) {
      setInlineError('Enter a nickname.');
      return;
    }
    if (next === original) {
      closeInline();
      return;
    }
    setInlineBusy(true);
    setInlineError(null);
    try {
      await renameStudent(id, next);
      closeInline();
    } catch (err) {
      setInlineError((err as Error).message || 'Could not rename student.');
    } finally {
      setInlineBusy(false);
    }
  }

  async function confirmRemoveStudent(id: string) {
    setInlineBusy(true);
    setInlineError(null);
    try {
      await removeStudent(id);
      closeInline();
    } catch (err) {
      setInlineError((err as Error).message || 'Could not remove student.');
    } finally {
      setInlineBusy(false);
    }
  }

  const receiptLoading = purchaseReturn && !receipt && !receiptError;

  if (gateLoading) {
    return <ParentDashboardSkeleton />;
  }

  return (
    <div className="ww-stack ww-parent-dashboard">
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

      {notice ? (
        <div className="ww-notice" data-screen={notice.screen} role="status">
          {notice.text}
        </div>
      ) : null}

      {receipt ? (
        <ReceiptPanel
          row={receipt}
          onSaved={setReceipt}
          learners={students.map((stu) => ({ id: stu.id, name: stu.nickname }))}
        />
      ) : receiptLoading ? (
        <ReceiptSkeleton onRetry={() => setReceiptAttempt((n) => n + 1)} />
      ) : receiptError ? (
        <Card className="ww-stack" data-screen="receipt-pending">
          <div>
            <p className="ww-eyebrow">Receipt</p>
            <h2 className="text-gradient">Your purchase</h2>
          </div>
          <div className="ww-notice" role="status">
            Receipt not ready yet — it will appear when payment finishes recording.
          </div>
          <Button type="button" onClick={() => setReceiptAttempt((n) => n + 1)}>
            Check again
          </Button>
        </Card>
      ) : null}

      {students.length > 0 ? (
        <div className="ww-stack">
          {students.map((stu) => {
            const renameFieldId = `${addStudentId}-rename-${stu.id}`;
            const removeTitleId = `${addStudentId}-remove-title-${stu.id}`;
            const isInline = inline?.studentId === stu.id;
            return (
              <Card key={stu.id} className="ww-student-card ww-stack" data-student-card={stu.id}>
                <button
                  type="button"
                  className={`ww-student-start${activeStudentId === stu.id ? ' is-active' : ''}`}
                  data-start-student={stu.id}
                  onClick={() => startLearning(stu.id)}
                >
                  <span className="ww-student-avatar" aria-hidden="true">
                    {stu.avatar}
                  </span>
                  <span className="ww-student-copy">
                    <strong className="ww-student-name">{stu.nickname}</strong>
                    <span className="ww-lock">
                      {countsReady ? (
                        <>
                          {counts[stu.id] ?? 0} roots learned
                          {activeStudentId === stu.id ? ' · Now learning' : ''}
                        </>
                      ) : (
                        <Skeleton className="ww-skel-line xs ww-count-skel" />
                      )}
                    </span>
                  </span>
                  <span className="ww-student-start-go">
                    Start
                    <span className="ww-student-start-chev" aria-hidden="true">
                      ›
                    </span>
                  </span>
                </button>

                {isInline && inline.mode === 'rename' ? (
                  <form
                    className="ww-student-inline ww-stack"
                    data-inline="rename"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void saveRename(stu.id, stu.nickname);
                    }}
                  >
                    <label className="ww-field-label" htmlFor={renameFieldId}>
                      New nickname
                    </label>
                    <input
                      ref={renameInputRef}
                      id={renameFieldId}
                      className="ww-input"
                      value={renameDraft}
                      maxLength={30}
                      disabled={inlineBusy}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          e.preventDefault();
                          closeInline();
                        }
                      }}
                    />
                    {inlineError ? (
                      <div className="ww-notice is-error" role="alert">
                        {inlineError}
                      </div>
                    ) : null}
                    <div className="ww-student-card__actions">
                      <Button type="submit" disabled={inlineBusy || !renameDraft.trim()}>
                        {inlineBusy ? 'Saving…' : 'Save'}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={inlineBusy}
                        onClick={closeInline}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : isInline && inline.mode === 'remove' ? (
                  <div
                    className="ww-student-inline ww-stack"
                    data-inline="remove"
                    role="alertdialog"
                    aria-labelledby={removeTitleId}
                  >
                    <p id={removeTitleId}>
                      Remove {stu.nickname}? Their progress will be deleted.
                    </p>
                    {inlineError ? (
                      <div className="ww-notice is-error" role="alert">
                        {inlineError}
                      </div>
                    ) : null}
                    <div className="ww-student-card__actions">
                      <Button
                        type="button"
                        disabled={inlineBusy}
                        onClick={() => void confirmRemoveStudent(stu.id)}
                      >
                        {inlineBusy ? 'Removing…' : 'Confirm remove'}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={inlineBusy}
                        onClick={closeInline}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="ww-student-card__actions">
                    <Button
                      variant="ghost"
                      onClick={() => beginRename(stu.id, stu.nickname)}
                    >
                      Rename
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => beginRemove(stu.id)}
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : null}

      {atSeatCap ? (
        <Card className="ww-stack">
          <div className="ww-notice" role="status">
            {seats === 1
              ? 'This plan includes one student profile, and it is in use. Remove a profile to add a different learner.'
              : `This plan includes ${seats} student profiles, and all of them are in use. Remove a profile to make room for a new learner.`}
          </div>
        </Card>
      ) : (
        <Card className="ww-stack ww-parent-add" data-screen="parent-add-student">
          <p className="ww-eyebrow">Add a student</p>
          {carryOver ? (
            <div className="ww-notice" role="status" data-callout="free-play-carry">
              {carryOver}
            </div>
          ) : null}
          {error ? (
            <div className="ww-notice is-error" role="alert">
              {error}
            </div>
          ) : null}
          <form
            className="ww-stack"
            onSubmit={(e) => {
              e.preventDefault();
              void add();
            }}
          >
            <label className="ww-field-label" htmlFor="ww-student-nick">
              Nickname
            </label>
            <input
              id="ww-student-nick"
              className="ww-input"
              value={nickname}
              maxLength={30}
              disabled={busy}
              onChange={(e) => setNickname(e.target.value)}
            />
            <p className="ww-field-label" id={`${addStudentId}-avatar`}>
              Avatar
            </p>
            <div
              className="ww-row ww-parent-add__avatars"
              role="group"
              aria-labelledby={`${addStudentId}-avatar`}
            >
              {AVATARS.map((a) => (
                <Chip key={a} selected={avatar === a} onClick={() => setAvatar(a)}>
                  {a}
                </Chip>
              ))}
            </div>
            <Button type="submit" disabled={busy || !nickname.trim()}>
              {busy ? 'Adding…' : 'Add student'}
            </Button>
          </form>
        </Card>
      )}

      <p className="ww-muted ww-legal-links">
        <LegalLink page="privacy">Privacy</LegalLink>
        <LegalLink page="terms">Terms</LegalLink>
        <LegalLink page="support">Support</LegalLink>
      </p>
      <div className="ww-dash-links">
        <button type="button" className="ww-dash-link" onClick={() => setView('report')}>
          Progress report
        </button>
        <button type="button" className="ww-dash-link" onClick={() => void signOut()}>
          Sign out
        </button>
        <button type="button" className="ww-dash-link" onClick={() => setView('home')}>
          Back to learning
        </button>
      </div>
    </div>
  );
}