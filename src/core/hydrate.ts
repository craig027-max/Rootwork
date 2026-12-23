import type { Session } from '@supabase/supabase-js';
import { restorePersistedAuthIntent, useWondralStore } from '../app/store';
import { ROOTS, isRootOpenable, moduleIdOfRoot, resumeRootId, rootId } from '../data/roots';
import { getCurrentUser, getSession, onAuthStateChange, signInAnonymously } from './auth';
import {
  dailySeed,
  latestCompletedRootIdOnDay,
  liveDailyResumeQi,
  localDayKey,
  pickDailyRoots,
  resolveBootResume,
} from './daily';
import { listOwnedRushMissIds, todayRushRecap } from './rushRecap';
import { readStoredStats } from './learnerLocal';
import { cancelLearnerStatsPush, reconcileLearnerStats } from './learnerStats';
import { flushPendingPushes, getProgress, syncLocalToRemote } from './progress';
import { getProfile, getStudentProfiles } from './profile';
import { gateEntitled, getEntitlement, isEntitlementActive } from './entitlement';
import { resolveParentLanding } from './parentLanding';
import { hasSupabaseConfig, type StudentProfile } from './supabase';

/** Resolve the module (tier) id a root belongs to — for the progress unique key. */
export function resolveModuleId(rootId: string): string {
  return moduleIdOfRoot(rootId);
}

let bootstrapped = false;

/** Sync step on SIGNED_IN for a durable parent session (exported for tests). */
export function handleParentSignedIn(session: Session | null): void {
  if (!session?.user || session.user.is_anonymous) return;
  useWondralStore.getState().clearSessionExpiredReauth();
}

/**
 * Boot server-backed progress. Ensures a Supabase session (anonymous if none),
 * pushes local-only completions up, then pulls the merged row set down and folds
 * it into the store. Server timestamps win on conflict. Streaks, XP, and scores
 * merge the same way (higher XP and best scores win) when the stats table exists.
 *
 * Safe to call from any environment — if Supabase is misconfigured or the network
 * is down, this logs and bails; localStorage continues working as the offline
 * fallback.
 */
export async function bootstrapProgress(): Promise<void> {
  if (bootstrapped) return;
  bootstrapped = true;

  if (!hasSupabaseConfig) {
    // No backend — resolve the auth slice to 'signed-out' so gating UI doesn't
    // hang on 'loading'. Free play continues against localStorage.
    useWondralStore.getState().applyAuthUser(null);
    routeResume();
    return;
  }

  try {
    await ensureSession();
    await syncAuthState();
    await hydrateOnce();
    routeResume();
  } catch (err) {
     
    console.warn('[progress] initial sync failed', err);
  }

  onAuthStateChange((event, session) => {
    useWondralStore.getState().applyAuthUser(session?.user ?? null);
    if (session?.user && !session.user.is_anonymous) {
      restorePersistedAuthIntent();
      // Before loadProfileIntoStore resumes upgrade/checkout (SIGNED_IN can beat
      // AuthScreen's signIn promise).
      if (event === 'SIGNED_IN') handleParentSignedIn(session);
    }

    if (event === 'PASSWORD_RECOVERY') {
      useWondralStore.getState().beginPasswordRecovery();
    }

    if (event === 'USER_UPDATED' || event === 'INITIAL_SESSION') {
      void loadProfileIntoStore();
    }

    if (event === 'SIGNED_IN') {
      void loadProfileIntoStore()
        .then(() => hydrateOnce())
        .catch((err) => {
           
          console.warn('[progress] resync after sign-in failed', err);
        });
    }
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      flushPendingPushes().catch((err) => {
         
        console.warn('[progress] online flush failed', err);
      });
      const state = useWondralStore.getState();
      void syncLearnerStats(state.activeStudentId).catch((err) => {
        console.warn('[stats] online sync failed', err);
      });
    });
  }
}

async function ensureSession(): Promise<void> {
  const session = await getSession();
  if (session) return;
  await signInAnonymously();
}

/** Push the current Supabase user + profile into the store's auth slice. */
async function syncAuthState(): Promise<void> {
  const user = await getCurrentUser();
  useWondralStore.getState().applyAuthUser(user);
  if (user) await loadProfileIntoStore(user.id);
}

/** Load the profile row (and, for parents, the student roster) into the store. */
async function loadProfileIntoStore(userId?: string): Promise<void> {
  try {
    const id = userId ?? (await getCurrentUser())?.id;
    if (!id) return;
    restorePersistedAuthIntent();
    const profile = await getProfile(id);
    const store = useWondralStore.getState();
    store.setProfile(profile);

    if (profile?.role === 'parent') {
      const students = await getStudentProfiles(id);
      store.setStudents(students);
      try {
        store.setEntitlement(await getEntitlement(id));
      } catch (err) {
        // Must mark the entitlement as loaded (as none) — leaving entitlementLoaded
        // false keeps gateEntitled's anti-flash rule open, i.e. fails open to premium.
        store.setEntitlement(null);
        console.warn('[entitlement] load failed (treating as none)', err);
      }
      // A code typed before sign-in goes back to /redeem.
      if (store.resumePendingRedeem()) return;
      // Go Premium continues to consent or the plan instead of the dashboard.
      if (store.resumePendingUpgrade()) return;
      routeParentLanding(students);
      return;
    }

    store.setEntitlement(null);
    if (useWondralStore.getState().resumePendingRedeem()) return;
    if (useWondralStore.getState().resumePendingUpgrade()) return;

    // A real (non-anonymous) account that hasn't completed onboarding needs to be
    // routed to consent. We surface the screen; the consent flow assigns the role.
    // Legal pages are exempt: reading the privacy policy BEFORE consenting is
    // exactly what the consent screen invites the parent to do.
    const authUser = store.authUser;
    const currentView = store.view;
    if (
      authUser &&
      !authUser.isAnonymous &&
      profile &&
      !profile.role &&
      currentView !== 'auth' &&
      currentView !== 'consent' &&
      currentView !== 'privacy' &&
      currentView !== 'terms' &&
      currentView !== 'support'
    ) {
      store.setView('consent');
    }
  } catch (err) {
     
    console.warn('[profile] load failed', err);
  }
}

/** Load the account already on the client, then continue a pending Go Premium request. */
export async function loadAccountAfterSignIn(): Promise<void> {
  const id = useWondralStore.getState().authUser?.id;
  if (!id) return;
  await loadProfileIntoStore(id);
}

/**
 * Decide where a parent lands once their roster is known. The routing decision is
 * the pure, unit-tested `resolveParentLanding` — including the ghost case where
 * the persisted active id is no longer in the roster.
 */
function routeParentLanding(students: StudentProfile[]): void {
  const store = useWondralStore.getState();
  if (
    store.view === 'auth' ||
    store.view === 'consent' ||
    store.view === 'paywall' || // a later profile load must not pull them off the plan
    store.view === 'deck' ||
    store.view === 'quiz' ||
    store.view === 'privacy' ||
    store.view === 'terms' ||
    store.view === 'support' ||
    store.view === 'redeem' ||
    store.view === 'report' // a later profile load must not close the report
  )
    return;

  const landing = resolveParentLanding(
    store.activeStudentId,
    students.map((s) => s.id),
  );
  if (landing.action === 'keep') return;
  if (landing.action === 'select') {
    store.setActiveStudent(landing.studentId);
    return;
  }
  if (landing.clearGhost) store.setActiveStudent(null);
  store.setView('dashboard');
}

/**
 * Boot-time resume: drop a returning learner straight back into the Continue
 * they already named. A live Daily mid-run wins — Chron, not Geo — using
 * the same entitled + deal rules Home / Rush use. After Daily + a learn,
 * an owned Rush miss is Remember — Continue {learn} must not dump over
 * Geo. Only fires on home.
 */
function routeResume(): void {
  const store = useWondralStore.getState();
  if (store.view !== 'home') return;
  const entitled = gateEntitled({
    active: isEntitlementActive(store.entitlement),
    authStatus: store.authStatus,
    entitlementLoaded: store.entitlementLoaded,
  });
  const day = localDayKey();
  const deal = pickDailyRoots(
    ROOTS.filter((r) => isRootOpenable(rootId(r), entitled, store.completedRoots)),
    dailySeed(day, store.activeStudentId),
  );
  const nextRootId = resumeRootId(store.completedRoots, entitled);
  const learnedId = latestCompletedRootIdOnDay(store.progress, day);
  const rememberMissId =
    listOwnedRushMissIds(
      todayRushRecap(store.rushRecap, store.activeStudentId, day),
      store.progress,
      day,
      { exclude: [learnedId, nextRootId, ...deal.map((r) => rootId(r))] },
    )[0] ?? null;
  const boot = resolveBootResume({
    dailyResumeQi: liveDailyResumeQi(
      store.dailyRun,
      day,
      store.activeStudentId,
      deal.length,
      store.stats.lastDailyDay,
    ),
    dailyTotal: deal.length,
    nextRootId,
    rememberMissId,
    dailyDone: store.stats.lastDailyDay === day,
    learnedToday: learnedId != null,
  });
  if (boot.kind === 'daily') store.setView('daily');
  else if (boot.kind === 'remember') store.openRoot(boot.rootId, { entry: 'remember' });
  else if (boot.kind === 'learn') store.openRoot(boot.rootId);
}

async function syncLearnerStats(studentId: string | null): Promise<void> {
  cancelLearnerStatsPush(studentId);
  // Read the saved blob, not the in-memory copy: the active student may have
  // changed while a fetch for this id was the one we meant to merge.
  const local = readStoredStats(studentId);
  const merged = await reconcileLearnerStats(studentId, local);
  useWondralStore.getState().applySyncedStats(merged, studentId);
}

async function hydrateOnce(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;

  const studentId = useWondralStore.getState().activeStudentId;

  try {
    await syncLocalToRemote(studentId, { resolveModuleId });
    await flushPendingPushes();

    const rows = await getProgress(studentId, user.id);
    useWondralStore.getState().hydrateFromServer(rows, studentId);
  } catch (err) {
    console.warn('[progress] hydrate failed', err);
  }

  try {
    await syncLearnerStats(studentId);
  } catch (err) {
    console.warn('[stats] hydrate failed', err);
  }
}

/**
 * Re-run sync + pull for whichever student is now active. Called after the parent
 * switches students from the dashboard so the new child's progress folds in.
 */
export async function hydrateActiveStudent(): Promise<void> {
  try {
    await hydrateOnce();
  } catch (err) {
     
    console.warn('[progress] active-student hydrate failed', err);
  }
}
