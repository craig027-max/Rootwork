import { create } from 'zustand';
import type { User } from '@supabase/supabase-js';
import { initialView } from './routes';
import { isRootOpenable, moduleIdOfRoot, ROOTS } from '../data/roots';
import {
  clearAuthIntent,
  clearAuthIntentPendingCheckout,
  consumeAuthIntent,
  readAuthIntentDetail,
  clearPasswordResetHold,
  readPasswordResetHold,
  saveAuthIntent,
  savePasswordResetHold,
} from '../core/authIntentStorage';
import { signOut as libSignOut } from '../core/auth';
import { resolveEntryView, resumeUpgrade, type EntryState } from '../core/consentGate';
import { canAddStudent, gateEntitled, isEntitlementActive } from '../core/entitlement';
import { isGrownupArea } from '../core/parentGate';
import { adoptFreePlayRemote, carryFreePlayLocal, removeLearnerLocal } from '../core/freePlayCarry';
import { dailyRunKey, readStoredStats, rushRecapKey, statsKey, writeStoredStats } from '../core/learnerLocal';
import {
  bindLearnerStatsWriter,
  cancelLearnerStatsPush,
  scheduleLearnerStatsPush,
} from '../core/learnerStats';
import {
  clearRemoteProgress,
  localProgressKey,
  markPendingPush,
  removeLocalProgress,
  saveProgress as saveRemoteProgress,
} from '../core/progress';
import { addStudentProfile, deleteStudentProfile, renameStudentProfile } from '../core/profile';
import {
  localDayKey,
  normalizeDailyAsked,
  parseDailyPending,
  parseDailyRun,
  sameDailyPending,
  type DailyAskedChip,
  type DailyPending,
  type DailyRun,
} from '../core/daily';
import { parseRushRecap, type RushRecap, type RushRecapLine } from '../core/rushRecap';
import { loadRepeatMissBook, type RepeatMissBook } from '../core/repeatMiss';
import {
  bumpStreak,
  mergeGameStats,
  recordDailyComplete as applyDailyComplete,
  recordDailyHit,
  recordRootLearned,
  recordRun,
  statsEqual,
  type GameStats,
  type RunResult,
} from '../core/stats';
import { growthStageChanged, type GrowthStageId } from '../core/growth';
import { stampReviewedAt } from '../ui/home/progressStamp';
import type { Entitlement, LessonProgressRow, Profile, StudentProfile } from '../core/supabase';
import {
  deckEntryForOpen,
  type AfterCorrectRecall,
  type CorrectAdvance,
  type DeckEntry,
} from '../core/deckFlow';
import type { QueuedStudyRecall } from '../core/studyNextPeek';

/** Overlay shown after learning a root or climbing a sprout growth stage. */
export type CelebrationState =
  | { kind: 'root'; rootId: string }
  | { kind: 'growth'; stage: GrowthStageId }
  | null;

export type AppView =
  | 'home'
  | 'deck'
  | 'quiz'
  | 'daily'
  | 'auth'
  | 'consent'
  | 'dashboard'
  | 'report'
  | 'paywall'
  | 'offer'
  | 'grownups'
  | 'privacy'
  | 'terms'
  | 'support'
  | 'redeem';

// Post-checkout banner state. A parent returning from checkout must ALWAYS see
// what happened: 'unlocking' while we poll for the webhook's grant, then
// 'unlocked' (or 'pending' with a retry if the grant is lagging — never a
// silently still-locked app). 'needs-sign-in' is a paid return on a device
// that is not signed in as that parent. 'cancelled' reassures that no charge
// was made.
export type CheckoutNotice =
  | 'unlocking'
  | 'unlocked'
  | 'pending'
  | 'needs-sign-in'
  | 'cancelled'
  | null;

/** Result of “Already bought?”. No price is stored here. */
export type PurchaseLookup = 'unlocked' | 'none' | null;

// 'loading' until bootstrapProgress (src/core/hydrate.ts) settles the Supabase
// session, then one of: 'anonymous' (try-before-buy), 'authenticated' (a real
// parent/student account), or 'signed-out' (no session / no backend).
export type AuthStatus = 'loading' | 'anonymous' | 'authenticated' | 'signed-out';

/** Lean projection of the Supabase auth user kept in the store. */
export interface AuthUser {
  id: string;
  email: string | null;
  isAnonymous: boolean;
}

const ACTIVE_STUDENT_KEY = 'wondral:activeStudent:v1';

function loadActiveStudentId(): string | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(ACTIVE_STUDENT_KEY) || null;
  } catch {
    return null;
  }
}

function saveActiveStudentId(id: string | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (id) localStorage.setItem(ACTIVE_STUDENT_KEY, id);
    else localStorage.removeItem(ACTIVE_STUDENT_KEY);
  } catch {
    // ignore quota / privacy errors
  }
}

export interface RootProgressRecord {
  completed: true;
  completedAt: number;
  /** Successful recall on an already-owned root (Remember). Local-only. */
  reviewedAt?: number;
}

export type RootProgress = Record<string, RootProgressRecord>;

// Progress is namespaced per active student (a null studentId = anonymous /
// free-play). The shared key scheme lives in core/progress so local and remote
// sync agree.
function loadProgress(studentId: string | null): RootProgress {
  if (typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(localProgressKey(studentId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed as RootProgress;
    return {};
  } catch {
    return {};
  }
}

function saveProgress(p: RootProgress, studentId: string | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(localProgressKey(studentId), JSON.stringify(p));
  } catch {
    // ignore quota / privacy errors
  }
}

function completedIdSet(p: RootProgress): Set<string> {
  return new Set(Object.keys(p));
}

function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/** Survives a refresh on the sign-in screen. Cleared when the request is finished or dropped. */
export const PENDING_UPGRADE_KEY = 'wondral:pendingUpgrade:v1';

function readPendingUpgrade(): boolean {
  try {
    return globalThis.sessionStorage?.getItem(PENDING_UPGRADE_KEY) === '1';
  } catch {
    return false;
  }
}

function writePendingUpgrade(on: boolean): void {
  try {
    if (!globalThis.sessionStorage) return;
    if (on) {
      sessionStorage.setItem(PENDING_UPGRADE_KEY, '1');
      saveAuthIntent('upgrade', { pendingCheckout: readPendingCheckout() });
    } else {
      sessionStorage.removeItem(PENDING_UPGRADE_KEY);
      clearAuthIntent();
    }
  } catch {
    // private mode / blocked storage
  }
}

/**
 * True when the parent tapped Choose Single Scholar and was sent to sign in or
 * consent first. The plan then starts checkout on its own when they come back,
 * so one tap on the plan is enough. Session-only, like the upgrade request.
 */
export const PENDING_CHECKOUT_KEY = 'wondral:pendingCheckout:v1';

/**
 * True when the parent tapped Already bought? and still has to sign in.
 * Session-only. Home, the logo, and sign-out drop it. A plain Sign in does too.
 */
export const PENDING_RESTORE_KEY = 'wondral:pendingRestore:v1';

/**
 * The activation code and order email a grown-up typed on /redeem before signing in. Kept in
 * this tab only (sessionStorage) so the code survives sign-in and consent.
 * Home, the logo, and sign-out drop it.
 */
export const PENDING_REDEEM_KEY = 'wondral:pendingRedeem:v1';

/** Non-PII: the grown-up was redeeming before sign-in (code may be gone after email confirm). */
export const PENDING_REDEEM_INTENT_KEY = 'wondral:pendingRedeemIntent:v1';

function readPendingRedeemIntent(): boolean {
  try {
    return globalThis.sessionStorage?.getItem(PENDING_REDEEM_INTENT_KEY) === '1';
  } catch {
    return false;
  }
}

function writePendingRedeemIntent(on: boolean): void {
  try {
    if (!globalThis.sessionStorage) return;
    if (on) sessionStorage.setItem(PENDING_REDEEM_INTENT_KEY, '1');
    else sessionStorage.removeItem(PENDING_REDEEM_INTENT_KEY);
  } catch {
    // private mode / blocked storage
  }
}

function readPendingRedeem(): { code: string; email: string } | null {
  try {
    const raw = globalThis.sessionStorage?.getItem(PENDING_REDEEM_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { code?: unknown; email?: unknown };
    const code = typeof v.code === 'string' ? v.code.slice(0, 64) : '';
    const email = typeof v.email === 'string' ? v.email.slice(0, 254) : '';
    return code || email ? { code, email } : null;
  } catch {
    return null;
  }
}

function writePendingRedeem(held: { code: string; email: string } | null): void {
  try {
    if (!globalThis.sessionStorage) return;
    if (held && (held.code || held.email)) {
      sessionStorage.setItem(
        PENDING_REDEEM_KEY,
        JSON.stringify({ code: held.code.slice(0, 64), email: held.email.slice(0, 254) }),
      );
    } else sessionStorage.removeItem(PENDING_REDEEM_KEY);
  } catch {
    // private mode / blocked storage
  }
}

function readPendingRestore(): boolean {
  try {
    return globalThis.sessionStorage?.getItem(PENDING_RESTORE_KEY) === '1';
  } catch {
    return false;
  }
}

function writePendingRestore(on: boolean): void {
  try {
    if (!globalThis.sessionStorage) return;
    if (on) {
      sessionStorage.setItem(PENDING_RESTORE_KEY, '1');
      saveAuthIntent('restore');
    } else {
      sessionStorage.removeItem(PENDING_RESTORE_KEY);
      clearAuthIntent();
    }
  } catch {
    // private mode / blocked storage
  }
}

function readPendingCheckout(): boolean {
  try {
    return globalThis.sessionStorage?.getItem(PENDING_CHECKOUT_KEY) === '1';
  } catch {
    return false;
  }
}

function writePendingCheckout(on: boolean): void {
  try {
    if (!globalThis.sessionStorage) return;
    if (on) {
      sessionStorage.setItem(PENDING_CHECKOUT_KEY, '1');
      if (readPendingUpgrade()) {
        saveAuthIntent('upgrade', { pendingCheckout: true });
      }
    } else {
      sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
      clearAuthIntentPendingCheckout();
    }
  } catch {
    // private mode / blocked storage
  }
}

function upgradeEntry(s: {
  authStatus: AuthStatus;
  profile: Profile | null;
  entitlement: Entitlement | null;
}): Omit<EntryState, 'intent'> {
  return {
    authStatus: s.authStatus,
    role: s.profile?.role ?? null,
    consentAt: s.profile?.consent_at ?? null,
    entitled: isEntitlementActive(s.entitlement),
    offline: isOffline(),
  };
}

/** Same display rule as useEntitledForDisplay, so a locked tap matches the UI. */
function displayEntitled(s: {
  entitlement: Entitlement | null;
  authStatus: AuthStatus;
  entitlementLoaded: boolean;
}): boolean {
  return gateEntitled({
    active: isEntitlementActive(s.entitlement),
    authStatus: s.authStatus,
    entitlementLoaded: s.entitlementLoaded,
  });
}

// Gamification stats are namespaced per active student, same scheme as progress.
// Local storage is the live copy. Signed-in play also merges with Supabase
// (core/learnerStats) so a second device keeps the higher XP and best scores.
function loadStats(studentId: string | null): GameStats {
  return readStoredStats(studentId);
}

function saveStats(stats: GameStats, studentId: string | null, syncRemote = true): void {
  writeStoredStats(stats, studentId);
  if (syncRemote) scheduleLearnerStatsPush(studentId, stats);
}

// Mid-run Daily is namespaced per student, same scheme as stats. A kid who
// banks two of five and taps Home must resume on question 3 after a reload.

function loadDailyRun(studentId: string | null): DailyRun | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(dailyRunKey(studentId));
    if (!raw) return null;
    return parseDailyRun(JSON.parse(raw));
  } catch {
    return null;
  }
}

function persistDailyRun(run: DailyRun | null, studentId: string | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (run) localStorage.setItem(dailyRunKey(studentId), JSON.stringify(run));
    else localStorage.removeItem(dailyRunKey(studentId));
  } catch {
    // ignore quota / privacy errors
  }
}

// Last Rush recap is namespaced per student, same scheme as Daily mid-run.
// Home / result Remember chips must be the real last run — not a Starter dump.

function loadRushRecap(studentId: string | null): RushRecap | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(rushRecapKey(studentId));
    if (!raw) return null;
    return parseRushRecap(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** localStorage key for one learner's saved stats. */
export function storedLearnerStatsKey(studentId: string | null): string {
  return statsKey(studentId);
}

/**
 * Learning already saved for one student (or free-play when studentId is null).
 * Reads this device only — the progress report must not start a new request.
 */
export function readStoredLearner(studentId: string | null): {
  progress: RootProgress;
  stats: GameStats;
  dailyRun: DailyRun | null;
  rushRecap: RushRecap | null;
  repeatMiss: RepeatMissBook;
} {
  return {
    progress: loadProgress(studentId),
    stats: loadStats(studentId),
    dailyRun: loadDailyRun(studentId),
    rushRecap: loadRushRecap(studentId),
    repeatMiss: loadRepeatMissBook(studentId),
  };
}

function persistRushRecap(recap: RushRecap | null, studentId: string | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (recap) localStorage.setItem(rushRecapKey(studentId), JSON.stringify(recap));
    else localStorage.removeItem(rushRecapKey(studentId));
  } catch {
    // ignore quota / privacy errors
  }
}

/**
 * First correct Daily tap: bank play-today (no Daily XP). If they already
 * own that root, the hold is today's Remember — stamp review, no second XP.
 */
function applyDailyHit(
  stats: GameStats,
  progress: RootProgress,
  studentId: string | null,
  hitRootId?: string,
): { stats: GameStats; progress: RootProgress } {
  const nextStats = recordDailyHit(stats, { day: localDayKey() });
  saveStats(nextStats, studentId);
  if (!hitRootId) return { stats: nextStats, progress };
  const stamped = stampReviewedAt(progress, hitRootId, Date.now());
  if (!stamped) return { stats: nextStats, progress };
  saveProgress(stamped, studentId);
  return { stats: nextStats, progress: stamped };
}

/**
 * Correct Rush tap on an owned root: today's Remember. Unowned stays
 * unlearned. Same-day repeat is a no-op via stampReviewedAt.
 */
function applyRushHit(
  progress: RootProgress,
  studentId: string | null,
  hitRootId?: string,
): RootProgress {
  if (!hitRootId) return progress;
  const stamped = stampReviewedAt(progress, hitRootId, Date.now());
  if (!stamped) return progress;
  saveProgress(stamped, studentId);
  return stamped;
}

interface WondralStore {
  // Top-level view.
  view: AppView;
  setView: (v: AppView) => void;
  /** Preferred mode when the parent account form opens. Reset when leaving auth. */
  authIntent: 'sign-in' | 'sign-up';
  openAuth: (mode?: 'sign-in' | 'sign-up') => void;

  // Auth & account (parent-rooted model). `authStatus` resolves from 'loading'
  // once bootstrapProgress settles the session. Driven by the onAuthStateChange
  // subscription in src/core/hydrate.ts; components read it but shouldn't set it.
  authStatus: AuthStatus;
  authUser: AuthUser | null;
  profile: Profile | null;
  applyAuthUser: (user: User | null) => void;
  setProfile: (profile: Profile | null) => void;

  // Parent's purchase state (loaded by hydrate after a parent profile resolves).
  entitlement: Entitlement | null;
  entitlementLoaded: boolean;
  setEntitlement: (e: Entitlement | null) => void;
  /**
   * The single, safe entry to the upgrade flow. Routes through the COPPA entry
   * gate (resolveEntryView) so "Go Premium" can never dead-end: it lands on
   * auth / consent / paywall (or stays put) depending on state — never an error.
   */
  requestUpgrade: () => void;
  /**
   * True while Go Premium is waiting on sign-in or consent. Session-only.
   * Home, the logo, and sign-out drop it. The plan itself ends it.
   */
  pendingUpgrade: boolean;
  /** Continue a pending upgrade once the profile is known. True when it chose the next screen. */
  resumePendingUpgrade: () => boolean;
  clearPendingUpgrade: () => void;
  /**
   * True when the parent already tapped Choose Single Scholar and was sent to sign in
   * or consent first. The plan starts checkout itself when they return. Session-only.
   */
  pendingCheckout: boolean;
  /** Remember the Choose tap across sign-in and consent. */
  holdCheckout: () => void;
  /** Drop the remembered Choose tap (the plan consumed it, or the parent left). */
  clearPendingCheckout: () => void;
  /**
   * True when Already bought? is waiting on sign-in. Session-only.
   * Home, the logo, sign-out, and a plain Sign in drop it.
   */
  pendingRestore: boolean;
  holdRestore: () => void;
  /** The code and order email typed on /redeem while signed out. Survive sign-in and consent. */
  pendingRedeemCode: string | null;
  pendingRedeemEmail: string | null;
  /** Non-PII: return to /redeem after account email confirm when code/email were lost. */
  pendingRedeemIntent: boolean;
  holdRedeem: (code: string, email?: string) => void;
  /** The token from an emailed /redeem?confirm= link. In memory only; the page uses it once. */
  confirmToken: string | null;
  setConfirmToken: (token: string | null) => void;
  clearPendingRedeem: () => void;
  /** Back to /redeem (or consent first) after sign-in. True when it chose the next screen. */
  resumePendingRedeem: () => boolean;
  clearPendingRestore: () => void;
  /** What the last Already bought? lookup found. No price. */
  purchaseLookup: PurchaseLookup;
  setPurchaseLookup: (result: PurchaseLookup) => void;
  /** Keep the request when checkout has to send the parent to sign in first. */
  holdUpgrade: () => void;
  /**
   * True when checkout rejected the session (expired/revoked) and the parent
   * must sign in again before resumePendingUpgrade may continue.
   */
  sessionExpiredReauth: boolean;
  beginSessionExpiredReauth: () => void;
  clearSessionExpiredReauth: () => void;
  /**
   * When the parent gate was passed, in epoch ms. Null when locked.
   * In-memory only: a reload locks it, leaving the grown-up area locks it,
   * and a few minutes locks it even if they stay.
   */
  parentGateAt: number | null;
  passParentGate: () => void;
  clearParentGate: () => void;
  /** Kid tapped locked content. An overlay — never a purchase screen. */
  askOpen: boolean;
  openAsk: () => void;
  closeAsk: () => void;
  signOut: () => Promise<void>;

  // Post-checkout banner (driven by consumeCheckoutReturn / pollEntitlementUnlock).
  checkoutNotice: CheckoutNotice;
  setCheckoutNotice: (n: CheckoutNotice) => void;

  // Students (parent-rooted). `students` is the parent's roster; `activeStudentId`
  // is the child currently learning — it namespaces local progress and stamps
  // every progress row. null = anonymous / free-play.
  students: StudentProfile[];
  activeStudentId: string | null;
  setStudents: (students: StudentProfile[]) => void;
  setActiveStudent: (id: string | null) => void;
  addStudent: (nickname: string, avatar: string) => Promise<StudentProfile | null>;
  renameStudent: (id: string, nickname: string) => Promise<void>;
  removeStudent: (id: string) => Promise<void>;

  // Password-recovery (set-new-password) flow.
  passwordRecovery: boolean;
  /** True after a reset email is sent, until the new password is saved or they leave. */
  passwordResetHold: boolean;
  beginPasswordRecovery: () => void;
  endPasswordRecovery: () => void;
  holdPasswordReset: () => void;
  clearPasswordReset: () => void;

  // Which tier the home menu / deck is focused on (1..5), or null for "all".
  selectedTier: number | null;
  setSelectedTier: (t: number | null) => void;

  // Root (flashcard) tracking.
  currentRootId: string | null;
  /** How the current card opened. `recall` skips examples after Yes; `remember` is Home's one-beat visit; `find` opens the school word. */
  deckEntry: DeckEntry;
  /** School word a Browse find tap should open (Biology on Bio). */
  deckFocusWord: string | null;
  /** Live Browse find query — ← Find must not dump Home and lose biology. */
  browseQuery: string;
  setBrowseQuery: (q: string) => void;
  /** In-flight Yes beat — survives a Deck remount so examples cannot flash back. */
  correctAdvance: CorrectAdvance | null;
  /**
   * Recall beat the Study Next line already named. Survives a Deck remount
   * so Next opens that question — not a new coin-flip. Not persisted.
   */
  queuedStudyRecall: QueuedStudyRecall | null;
  setQueuedStudyRecall: (queued: QueuedStudyRecall | null) => void;
  openRoot: (id: string, opts?: { entry?: DeckEntry; focusWord?: string | null }) => void;
  closeRoot: () => void;
  beginCorrectAdvance: (fromId: string, dest: AfterCorrectRecall) => void;
  clearCorrectAdvance: () => void;
  progress: RootProgress;
  completedRoots: Set<string>;
  completeRoot: (id: string, opts?: { celebrate?: boolean }) => void;
  celebration: CelebrationState;
  dismissCelebration: () => void;
  resetProgress: () => void;
  hydrateFromServer: (rows: LessonProgressRow[], studentId: string | null) => void;
  /**
   * Fold stats reconciled from another device into this learner. Does not
   * schedule a push unless the on-device blob is still ahead of `incoming`.
   */
  applySyncedStats: (incoming: GameStats, studentId: string | null) => void;

  // Gamification — derived from learning + quiz activity, persisted per student.
  stats: GameStats;
  /** Record a finished Root Rush run; returns the run summary for the UI. */
  recordQuizRun: (correct: number, total: number, score?: number, recap?: RushRecapLine[]) => RunResult;
  /** Correct owned Rush tap — today's Remember, no second XP. */
  rememberRushHit: (rootId: string) => void;
  /** Last finished Rush recap — Home / result Remember chips. */
  rushRecap: RushRecap | null;
  /** Bank a finished Daily Challenge (XP + streak; no-op if already done today). */
  recordDailyComplete: (hitRootId?: string, asked?: readonly (DailyAskedChip | null)[]) => void;
  /** In-progress Daily — next unanswered index. A finished day keeps the asked chips. */
  dailyRun: DailyRun | null;
  saveDailyRun: (
    qi: number,
    hitRootId?: string,
    asked?: readonly (DailyAskedChip | null)[],
    pending?: DailyPending | null,
  ) => void;
  /** Remember the question Continue will open. Does not bank a hit. */
  saveDailyPending: (pending: DailyPending | null) => void;
  clearDailyRun: () => void;
}

const INITIAL_ACTIVE_STUDENT = loadActiveStudentId();
const INITIAL_PROGRESS = loadProgress(INITIAL_ACTIVE_STUDENT);
const INITIAL_STATS = loadStats(INITIAL_ACTIVE_STUDENT);
const INITIAL_DAILY_RUN = loadDailyRun(INITIAL_ACTIVE_STUDENT);
const INITIAL_RUSH_RECAP = loadRushRecap(INITIAL_ACTIVE_STUDENT);

export const useWondralStore = create<WondralStore>((set, get) => ({
  // Boot on /privacy, /terms, or /support when deep-linked; App.tsx keeps the
  // URL in sync as the view changes afterwards.
  view: initialView(),
  setView: (v) => {
    const s = get();
    const keepGate = isGrownupArea(s.view) && isGrownupArea(v);
    const pendingUpgrade = v === 'home' ? false : s.pendingUpgrade;
    if (v === 'home') {
      writePendingUpgrade(false);
      writePendingCheckout(false);
      writePendingRestore(false);
      writePendingRedeem(null);
      writePendingRedeemIntent(false);
      clearAuthIntent();
      clearPasswordResetHold();
    }
    const passwordResetHold = v === 'home' ? false : s.passwordResetHold;
    set({
      view: v,
      askOpen: false,
      parentGateAt: keepGate ? s.parentGateAt : null,
      pendingUpgrade,
      pendingCheckout: v === 'home' ? false : s.pendingCheckout,
      pendingRestore: v === 'home' ? false : s.pendingRestore,
      pendingRedeemCode: v === 'home' ? null : s.pendingRedeemCode,
      pendingRedeemEmail: v === 'home' ? null : s.pendingRedeemEmail,
      pendingRedeemIntent: v === 'home' ? false : s.pendingRedeemIntent,
      purchaseLookup: v === 'home' ? null : s.purchaseLookup,
      authIntent: v === 'auth' ? s.authIntent : 'sign-in',
      sessionExpiredReauth: v === 'home' ? false : s.sessionExpiredReauth,
      passwordResetHold,
    });
  },
  authIntent: 'sign-in',
  openAuth: (mode = 'sign-in') => {
    set({ authIntent: mode });
    get().setView('auth');
  },

  authStatus: 'loading',
  authUser: null,
  profile: null,
  applyAuthUser: (user) =>
    set((s) => {
      if (!user)
        return {
          authStatus: 'signed-out',
          authUser: null,
          profile: null,
          entitlement: null,
          entitlementLoaded: true,
        };
      const isAnonymous = user.is_anonymous ?? false;
      const changedUser = s.authUser?.id !== user.id;
      return {
        authUser: { id: user.id, email: user.email ?? null, isAnonymous },
        authStatus: isAnonymous ? 'anonymous' : 'authenticated',
        profile: changedUser ? null : s.profile,
        entitlement: changedUser ? null : s.entitlement,
        entitlementLoaded: changedUser ? false : s.entitlementLoaded,
      };
    }),
  setProfile: (profile) => set({ profile }),

  entitlement: null,
  entitlementLoaded: false,
  setEntitlement: (e) => set({ entitlement: e, entitlementLoaded: true }),
  parentGateAt: null,
  passParentGate: () => set({ parentGateAt: Date.now() }),
  clearParentGate: () => set({ parentGateAt: null }),
  askOpen: false,
  openAsk: () => set({ askOpen: true }),
  closeAsk: () => set({ askOpen: false }),
  checkoutNotice: null,
  setCheckoutNotice: (n) => set({ checkoutNotice: n }),
  pendingRestore: readPendingRestore(),
  holdRestore: () => {
    writePendingRestore(true);
    writePendingCheckout(false);
    set({ pendingRestore: true, pendingCheckout: false });
  },
  clearPendingRestore: () => {
    writePendingRestore(false);
    clearAuthIntent();
    set({ pendingRestore: false });
  },
  purchaseLookup: null,
  setPurchaseLookup: (result) => set({ purchaseLookup: result }),
  pendingRedeemCode: readPendingRedeem()?.code || null,
  pendingRedeemEmail: readPendingRedeem()?.email || null,
  pendingRedeemIntent: readPendingRedeemIntent(),
  confirmToken: null,
  setConfirmToken: (token) => set({ confirmToken: token }),
  holdRedeem: (code, email = '') => {
    const held = { code: code.trim().slice(0, 64), email: email.trim().slice(0, 254) };
    writePendingRedeem(held);
    writePendingRedeemIntent(true);
    saveAuthIntent('redeem', { pendingPlan: get().pendingUpgrade });
    set({
      pendingRedeemCode: held.code || null,
      pendingRedeemEmail: held.email || null,
      pendingRedeemIntent: true,
    });
  },
  clearPendingRedeem: () => {
    writePendingRedeem(null);
    writePendingRedeemIntent(false);
    clearAuthIntent();
    const s = get();
    if (s.pendingUpgrade) saveAuthIntent('upgrade', { pendingCheckout: s.pendingCheckout });
    set({ pendingRedeemCode: null, pendingRedeemEmail: null, pendingRedeemIntent: false });
  },
  resumePendingRedeem: () => {
    const s = get();
    if (
      !(s.pendingRedeemCode || s.pendingRedeemEmail || s.pendingRedeemIntent) ||
      s.authStatus !== 'authenticated'
    )
      return false;
    // Finish the new password before opening the code screen.
    if (s.passwordRecovery || s.passwordResetHold) return false;
    if (s.view === 'privacy' || s.view === 'terms' || s.view === 'support') return false;
    // A code is redeemed by a consented parent account. Consent comes first.
    get().setView(s.profile?.role === 'parent' ? 'redeem' : 'consent');
    clearAuthIntent();
    return true;
  },
  pendingUpgrade: readPendingUpgrade(),
  requestUpgrade: () => {
    const s = get();
    const entry = upgradeEntry(s);
    const view = resolveEntryView({ ...entry, intent: 'upgrade' });
    if (view === 'loading') return;
    const pending = resumeUpgrade(true, entry).kind === 'hold';
    writePendingUpgrade(pending);
    // Go Premium still opens create-account. Sign in on the plan sets
    // authIntent to sign-in itself, so a returning parent is not forced
    // onto the create form.
    if (view === 'auth') set({ pendingUpgrade: pending, authIntent: 'sign-up' });
    else set({ pendingUpgrade: pending });
    get().setView(view);
  },
  resumePendingUpgrade: () => {
    const s = get();
    if (!s.pendingUpgrade || s.authStatus !== 'authenticated') return false;
    if (s.sessionExpiredReauth) return false;
    // Finish the new password before returning to the plan or the learners.
    if (s.passwordRecovery || s.passwordResetHold) return false;
    // Legal pages stay put. The request is still there when they come back.
    if (s.view === 'privacy' || s.view === 'terms' || s.view === 'support') return false;
    const step = resumeUpgrade(true, upgradeEntry(s));
    if (step.kind === 'idle' || step.kind === 'wait') return false;
    if (step.kind === 'done') {
      writePendingUpgrade(false);
      clearAuthIntent();
      set({ pendingUpgrade: false });
      const view = get().view;
      // Sign in on the plan is the filled next tap. A parent who already
      // holds the year opens the learners, where the receipt lives, instead
      // of Home. Already bought? stays its own path.
      if (view === 'auth' || view === 'consent') get().setView('dashboard');
      return false;
    }
    if (step.kind === 'plan') {
      writePendingUpgrade(false);
      clearAuthIntent();
      set({ pendingUpgrade: false });
      get().setView('paywall');
      return true;
    }
    get().setView(step.view);
    return true;
  },
  clearPendingUpgrade: () => {
    writePendingUpgrade(false);
    writePendingCheckout(false);
    clearAuthIntent();
    set({ pendingUpgrade: false, pendingCheckout: false, sessionExpiredReauth: false });
  },
  pendingCheckout: readPendingCheckout(),
  holdCheckout: () => {
    writePendingCheckout(true);
    set({ pendingCheckout: true });
  },
  clearPendingCheckout: () => {
    writePendingCheckout(false);
    set({ pendingCheckout: false });
  },
  holdUpgrade: () => {
    writePendingUpgrade(true);
    set({ pendingUpgrade: true });
  },
  sessionExpiredReauth: false,
  beginSessionExpiredReauth: () => set({ sessionExpiredReauth: true }),
  clearSessionExpiredReauth: () => set({ sessionExpiredReauth: false }),
  signOut: async () => {
    await libSignOut();
    saveActiveStudentId(null);
    const freePlay = loadProgress(null);
    set({
      authStatus: 'signed-out',
      authUser: null,
      profile: null,
      entitlement: null,
      entitlementLoaded: true,
      students: [],
      activeStudentId: null,
      progress: freePlay,
      completedRoots: completedIdSet(freePlay),
      stats: loadStats(null),
      dailyRun: loadDailyRun(null),
      rushRecap: loadRushRecap(null),
      view: 'home',
      authIntent: 'sign-in',
      currentRootId: null,
      deckEntry: 'teach',
      deckFocusWord: null,
      browseQuery: '',
      correctAdvance: null,
      queuedStudyRecall: null,
      askOpen: false,
      parentGateAt: null,
      pendingUpgrade: false,
      pendingCheckout: false,
      pendingRestore: false,
      pendingRedeemCode: null,
      pendingRedeemEmail: null,
      pendingRedeemIntent: false,
      purchaseLookup: null,
      sessionExpiredReauth: false,
      passwordRecovery: false,
      passwordResetHold: false,
    });
    writePendingUpgrade(false);
    writePendingCheckout(false);
    writePendingRestore(false);
    writePendingRedeem(null);
    writePendingRedeemIntent(false);
    clearAuthIntent();
    clearPasswordResetHold();
  },

  students: [],
  activeStudentId: INITIAL_ACTIVE_STUDENT,
  setStudents: (students) => set({ students }),
  setActiveStudent: (id) => {
    saveActiveStudentId(id);
    const next = loadProgress(id);
    set({
      activeStudentId: id,
      progress: next,
      completedRoots: completedIdSet(next),
      stats: loadStats(id),
      dailyRun: loadDailyRun(id),
      rushRecap: loadRushRecap(id),
    });
  },
  addStudent: async (nickname, avatar) => {
    const s = get();
    const parentId = s.authUser?.id;
    if (!parentId) return null;
    // Seat-cap backstop (single=1, family=10, free=1). The dashboard swaps the
    // add form for an upgrade card before this is reachable; returning null (not
    // throwing) keeps any other path a no-op rather than an error dead-end.
    if (!canAddStudent(s.students.length, s.entitlement)) return null;
    const isFirst = s.students.length === 0;
    const student = await addStudentProfile(parentId, { nickname, avatar });
    if (isFirst) {
      // Inherit this browser's free-play before the roster updates, so the
      // dashboard's first refresh already counts the carried roots.
      carryFreePlayLocal(student.id);
      await adoptFreePlayRemote(student.id);
    }
    set((s) => ({ students: [...s.students, student] }));
    return student;
  },
  renameStudent: async (id, nickname) => {
    const updated = await renameStudentProfile(id, nickname);
    set((s) => ({ students: s.students.map((stu) => (stu.id === id ? updated : stu)) }));
  },
  removeStudent: async (id) => {
    await deleteStudentProfile(id);
    removeLocalProgress(id);
    removeLearnerLocal(id);
    cancelLearnerStatsPush(id);
    set((s) => ({ students: s.students.filter((stu) => stu.id !== id) }));
    if (get().activeStudentId === id) get().setActiveStudent(null);
  },

  passwordRecovery: false,
  passwordResetHold: readPasswordResetHold(),
  beginPasswordRecovery: () => {
    const s = get();
    const keepGate = isGrownupArea(s.view);
    set({
      passwordRecovery: true,
      passwordResetHold: true,
      view: 'auth',
      askOpen: false,
      parentGateAt: keepGate ? s.parentGateAt : null,
    });
    savePasswordResetHold();
  },
  endPasswordRecovery: () => set({ passwordRecovery: false }),
  holdPasswordReset: () => {
    savePasswordResetHold();
    set({ passwordResetHold: true });
  },
  clearPasswordReset: () => {
    clearPasswordResetHold();
    set({ passwordResetHold: false });
  },

  selectedTier: null,
  setSelectedTier: (t) => set({ selectedTier: t }),

  currentRootId: null,
  deckEntry: 'teach',
  deckFocusWord: null,
  browseQuery: '',
  setBrowseQuery: (q) => set({ browseQuery: q }),
  correctAdvance: null,
  queuedStudyRecall: null,
  setQueuedStudyRecall: (queued) => set({ queuedStudyRecall: queued }),
  openRoot: (id, opts) =>
    set((s) => {
      if (!isRootOpenable(id, displayEntitled(s), s.completedRoots)) return { askOpen: true };
      const entry = deckEntryForOpen(opts);
      return {
        currentRootId: id,
        view: 'deck',
        deckEntry: entry,
        deckFocusWord: opts?.focusWord?.replace(/\s+/g, ' ').trim() || null,
        browseQuery: entry === 'find' ? s.browseQuery : '',
        correctAdvance: null,
        askOpen: false,
      };
    }),
  closeRoot: () => {
    writePendingUpgrade(false);
    writePendingCheckout(false);
    writePendingRestore(false);
    writePendingRedeem(null);
    writePendingRedeemIntent(false);
    clearAuthIntent();
    clearPasswordResetHold();
    set({
      currentRootId: null,
      view: 'home',
      deckEntry: 'teach',
      deckFocusWord: null,
      browseQuery: '',
      correctAdvance: null,
      queuedStudyRecall: null,
      askOpen: false,
      parentGateAt: null,
      pendingUpgrade: false,
      pendingCheckout: false,
      pendingRestore: false,
      pendingRedeemCode: null,
      pendingRedeemEmail: null,
      pendingRedeemIntent: false,
      purchaseLookup: null,
      passwordRecovery: false,
      passwordResetHold: false,
    });
  },
  beginCorrectAdvance: (fromId, dest) => set({ correctAdvance: { fromId, dest } }),
  clearCorrectAdvance: () => set({ correctAdvance: null }),
  progress: INITIAL_PROGRESS,
  completedRoots: completedIdSet(INITIAL_PROGRESS),
  stats: INITIAL_STATS,
  dailyRun: INITIAL_DAILY_RUN,
  rushRecap: INITIAL_RUSH_RECAP,
  saveDailyRun: (qi, hitRootId, asked, pending) => {
    const studentId = get().activeStudentId;
    const day = localDayKey();
    if (get().stats.lastDailyDay === day) return;
    const chips = normalizeDailyAsked(asked);
    const prev = get().dailyRun;
    const prevPending =
      prev && prev.day === day && (prev.studentId ?? null) === (studentId ?? null)
        ? prev.pending
        : undefined;
    const nextPending = pending === undefined ? prevPending : parseDailyPending(pending);
    const run: DailyRun = { day, studentId, qi };
    if (chips) run.asked = chips;
    if (nextPending) run.pending = nextPending;
    persistDailyRun(run, studentId);
    const hit = applyDailyHit(get().stats, get().progress, studentId, hitRootId);
    set({ dailyRun: run, stats: hit.stats, progress: hit.progress });
  },
  saveDailyPending: (pending) => {
    const studentId = get().activeStudentId;
    const day = localDayKey();
    if (get().stats.lastDailyDay === day) return;
    const cur = get().dailyRun;
    if (!cur || cur.day !== day || (cur.studentId ?? null) !== (studentId ?? null)) return;
    const next = parseDailyPending(pending);
    if (!next || sameDailyPending(cur.pending, next)) return;
    const run: DailyRun = { ...cur, pending: next };
    persistDailyRun(run, studentId);
    set({ dailyRun: run });
  },
  clearDailyRun: () => {
    const studentId = get().activeStudentId;
    persistDailyRun(null, studentId);
    set({ dailyRun: null });
  },
  rememberRushHit: (rootId) => {
    const studentId = get().activeStudentId;
    const progress = applyRushHit(get().progress, studentId, rootId);
    if (progress === get().progress) return;
    set({ progress });
  },
  recordQuizRun: (correct, total, score, recapLines) => {
    const studentId = get().activeStudentId;
    const day = localDayKey();
    const { stats, run } = recordRun(get().stats, { correct, total, day, score });
    saveStats(stats, studentId);
    const recap =
      recapLines && recapLines.length > 0
        ? parseRushRecap({ day, studentId, roots: recapLines })
        : get().rushRecap;
    if (recap) persistRushRecap(recap, studentId);
    set({ stats, ...(recap ? { rushRecap: recap } : {}) });
    return run;
  },
  recordDailyComplete: (hitRootId, asked) => {
    const studentId = get().activeStudentId;
    const day = localDayKey();
    const already = get().stats.lastDailyDay === day;
    const hit = applyDailyHit(get().stats, get().progress, studentId, hitRootId);
    const stats = applyDailyComplete(hit.stats, { day });
    saveStats(stats, studentId);
    if (already) {
      set({ stats, progress: hit.progress });
      return;
    }
    const chips = normalizeDailyAsked(asked);
    const run: DailyRun | null = chips ? { day, studentId, qi: chips.length, asked: chips } : null;
    persistDailyRun(run, studentId);
    set({ stats, dailyRun: run, progress: hit.progress });
  },
  completeRoot: (id, opts) => {
    const cur = get().progress;
    const studentId = get().activeStudentId;
    if (cur[id]) {
      // Already owned — Remember / catalog recall. Stamp review, bank the
      // streak, no second XP. Same-day repeat is a no-op.
      const stamped = stampReviewedAt(cur, id, Date.now());
      if (!stamped) return;
      saveProgress(stamped, studentId);
      const nextStats = { ...get().stats, ...bumpStreak(get().stats, localDayKey()) };
      saveStats(nextStats, studentId);
      set({ progress: stamped, stats: nextStats });
      return;
    }
    const completedAt = Date.now();
    const beforeOwned = Object.keys(cur).length;
    const next: RootProgress = { ...cur, [id]: { completed: true, completedAt } };
    const afterOwned = Object.keys(next).length;
    saveProgress(next, studentId);
    const nextStats = recordRootLearned(get().stats, { day: localDayKey() });
    saveStats(nextStats, studentId);
    // Stage-up wins over the root-learned overlay — same Celebration shell,
    // no new sounds. Recall auto-advance still skips a plain root celebrate.
    const grown = growthStageChanged(beforeOwned, afterOwned, ROOTS.length);
    let celebration = get().celebration;
    if (grown) {
      celebration = { kind: 'growth', stage: grown.id };
    } else if (opts?.celebrate !== false) {
      celebration = { kind: 'root', rootId: id };
    }
    set({
      progress: next,
      completedRoots: completedIdSet(next),
      stats: nextStats,
      celebration,
    });

    const moduleId = moduleIdOfRoot(id);
    void saveRemoteProgress(id, { moduleId, completed: true, studentId }).catch((err) => {
      markPendingPush({
        lessonId: id,
        moduleId,
        completedAt: new Date(completedAt).toISOString(),
        studentId,
      });
       
      console.warn('[progress] remote save failed for', id, '— queued for retry', err);
    });
  },
  celebration: null,
  dismissCelebration: () => set({ celebration: null }),
  resetProgress: () => {
    const studentId = get().activeStudentId;
    saveProgress({}, studentId);
    persistDailyRun(null, studentId);
    persistRushRecap(null, studentId);
    set({ progress: {}, completedRoots: new Set(), dailyRun: null, rushRecap: null });
    void clearRemoteProgress(studentId).catch((err) => {
       
      console.warn('[progress] remote clear failed', err);
    });
  },
  hydrateFromServer: (rows, studentId) => {
    // If the active student changed while the fetch was in flight, drop the stale
    // write — merging now would write one child's progress into another's map.
    if (get().activeStudentId !== studentId) return;
    const cur = get().progress;
    const merged: RootProgress = { ...cur };
    for (const row of rows) {
      if (!row.completed) continue;
      const sourceIso = row.completed_at ?? row.created_at;
      const ts = sourceIso ? new Date(sourceIso).getTime() : Date.now();
      const existing = merged[row.lesson_id];
      const reviewedAt =
        typeof existing?.reviewedAt === 'number' && Number.isFinite(existing.reviewedAt)
          ? existing.reviewedAt
          : undefined;
      merged[row.lesson_id] = {
        completed: true,
        completedAt: ts,
        ...(reviewedAt != null ? { reviewedAt } : {}),
      };
    }
    saveProgress(merged, studentId);
    set({ progress: merged, completedRoots: completedIdSet(merged) });
  },
  applySyncedStats: (incoming, studentId) => {
    const merged = mergeGameStats(loadStats(studentId), incoming);
    const aheadOfRemote = !statsEqual(merged, incoming);
    saveStats(merged, studentId, false);
    if (get().activeStudentId === studentId) set({ stats: merged });
    if (aheadOfRemote) scheduleLearnerStatsPush(studentId, merged);
  },
}));

// A remote merge that beats this device updates local stats without scheduling
// another push from inside saveStats (that would loop). If this device moved
// ahead during the round-trip, applySyncedStats schedules one follow-up.
bindLearnerStatsWriter((studentId, incoming) => {
  useWondralStore.getState().applySyncedStats(incoming, studentId);
});

/**
 * After email confirmation (fresh page load), sessionStorage intents are gone.
 * Fold a saved localStorage intent back into the session-scoped store flags.
 */
export function restorePersistedAuthIntent(): void {
  const s = useWondralStore.getState();
  if (s.authStatus !== 'authenticated' || s.authUser?.isAnonymous) return;
  const detail = readAuthIntentDetail();
  if (!detail) return;
  const { kind, pendingCheckout, pendingPlan } = detail;
  if (kind === 'upgrade' && !s.pendingUpgrade) {
    if (pendingCheckout) writePendingCheckout(true);
    writePendingUpgrade(true);
    useWondralStore.setState({
      pendingUpgrade: true,
      pendingCheckout: pendingCheckout || s.pendingCheckout,
    });
  } else if (kind === 'restore' && !s.pendingRestore) {
    writePendingRestore(true);
    useWondralStore.setState({ pendingRestore: true });
  } else if (
    kind === 'redeem' &&
    !s.pendingRedeemIntent &&
    !(s.pendingRedeemCode || s.pendingRedeemEmail)
  ) {
    writePendingRedeemIntent(true);
    useWondralStore.setState({ pendingRedeemIntent: true });
    // Have a code? from the plan keeps Single Scholar waiting behind the code.
    if (pendingPlan && !s.pendingUpgrade) {
      writePendingUpgrade(true);
      useWondralStore.setState({ pendingUpgrade: true });
    }
  }
  consumeAuthIntent();
}

// Dev-only handle so the preview harness + console debugging can drive the store.
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__wondralStore = useWondralStore;
}
