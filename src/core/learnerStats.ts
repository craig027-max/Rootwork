/**
 * Cross-device sync for streaks, XP, and quiz/rush scores.
 *
 * Completed roots already round-trip through lesson_progress. This module does
 * the same for GameStats: localStorage stays the live copy (offline and
 * anonymous play never wait on the network), and a signed-in session merges
 * with public.learner_stats. The merge keeps the higher XP and best scores.
 *
 * If the migration has not been applied, PostgREST reports a missing table or
 * grant. That is not a failure of play — we remember it for this page load and
 * keep the local blob, with no thrown error and no console error.
 */
import { getCurrentUser } from './auth';
import { hasSupabaseConfig, supabase } from './supabase';
import {
  coerceGameStats,
  EMPTY_STATS,
  isStatsEmpty,
  mergeGameStats,
  statsEqual,
  type GameStats,
} from './stats';

const TABLE = 'learner_stats';

interface StatsError {
  code?: string;
  message?: string;
}

type RemoteStats = GameStats | null | 'unavailable';

let remoteUnavailable = false;
const pushTimers = new Map<string, ReturnType<typeof setTimeout>>();
const retryCounts = new Map<string, number>();
let onMerged: ((studentId: string | null, stats: GameStats) => void) | null = null;

const PUSH_DELAY_MS = 250;
const MAX_STATS_RETRIES = 3;

function timerKey(studentId: string | null): string {
  return studentId ?? '';
}

function offline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/** Missing table, column, or grant — the migration is not on this project yet. */
export function isMissingStatsSchema(error: StatsError | null | undefined): boolean {
  if (!error) return false;
  const code = error.code ?? '';
  const message = (error.message ?? '').toLowerCase();
  if (
    code === 'PGRST205' ||
    code === 'PGRST204' ||
    code === 'PGRST202' ||
    code === '42P01' ||
    code === '42703' ||
    code === '42883'
  ) {
    return true;
  }
  if (message.includes('schema cache') || message.includes('could not find the table')) return true;
  if (message.includes('could not find the function')) return true;
  if (message.includes('learner_stats') && message.includes('does not exist')) return true;
  // Grant not present yet. Distinct from an RLS rejection ("row-level security").
  if (code === '42501' && message.includes('permission denied for table')) return true;
  return false;
}

function markUnavailable(): void {
  remoteUnavailable = true;
  for (const timer of pushTimers.values()) clearTimeout(timer);
  pushTimers.clear();
}

export function learnerStatsSyncEnabled(): boolean {
  return hasSupabaseConfig && !remoteUnavailable;
}

/** Store hook: fold a merged blob back into localStorage without scheduling another push. */
export function bindLearnerStatsWriter(
  writer: (studentId: string | null, stats: GameStats) => void,
): void {
  onMerged = writer;
}

export function resetLearnerStatsSyncForTests(): void {
  remoteUnavailable = false;
  for (const timer of pushTimers.values()) clearTimeout(timer);
  pushTimers.clear();
  retryCounts.clear();
  onMerged = null;
}

export function cancelLearnerStatsPush(studentId: string | null): void {
  const key = timerKey(studentId);
  const pending = pushTimers.get(key);
  if (!pending) return;
  clearTimeout(pending);
  pushTimers.delete(key);
}

function statsToRow(userId: string, studentId: string | null, stats: GameStats) {
  const s = coerceGameStats(stats);
  return {
    user_id: userId,
    student_id: studentId,
    xp: s.xp,
    total_stars: s.totalStars,
    questions_answered: s.questionsAnswered,
    questions_correct: s.questionsCorrect,
    best_stars: s.bestStars,
    best_pct: s.bestPct,
    best_score: s.bestScore,
    runs: s.runs,
    streak_current: s.streakCurrent,
    streak_longest: s.streakLongest,
    last_active_day: s.lastActiveDay,
    last_daily_day: s.lastDailyDay,
  };
}

function rowToStats(row: Record<string, unknown>): GameStats {
  return coerceGameStats({
    xp: row.xp as number,
    totalStars: row.total_stars as number,
    questionsAnswered: row.questions_answered as number,
    questionsCorrect: row.questions_correct as number,
    bestStars: row.best_stars as number,
    bestPct: row.best_pct as number,
    bestScore: row.best_score as number,
    runs: row.runs as number,
    streakCurrent: row.streak_current as number,
    streakLongest: row.streak_longest as number,
    lastActiveDay: (row.last_active_day as string | null) ?? null,
    lastDailyDay: (row.last_daily_day as string | null) ?? null,
  });
}

async function fetchLearnerStats(userId: string, studentId: string | null): Promise<RemoteStats> {
  let query = supabase.from(TABLE).select('*').eq('user_id', userId);
  query = studentId === null ? query.is('student_id', null) : query.eq('student_id', studentId);
  const { data, error } = await query.maybeSingle();
  if (error) {
    if (isMissingStatsSchema(error)) {
      markUnavailable();
      return 'unavailable';
    }
    throw error;
  }
  if (!data) return null;
  return rowToStats(data as Record<string, unknown>);
}

async function pushLearnerStats(
  userId: string,
  studentId: string | null,
  stats: GameStats,
): Promise<GameStats | 'unavailable'> {
  const { data, error } = await supabase
    .from(TABLE)
    .upsert(statsToRow(userId, studentId, stats), { onConflict: 'user_id,student_id' })
    .select('*')
    .single();
  if (error) {
    if (isMissingStatsSchema(error)) {
      markUnavailable();
      return 'unavailable';
    }
    throw error;
  }
  const stored = rowToStats((data ?? {}) as Record<string, unknown>);
  return mergeGameStats(stats, stored);
}

async function deleteFreePlayStats(userId: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('user_id', userId).is('student_id', null);
  if (error) {
    if (isMissingStatsSchema(error)) {
      markUnavailable();
      return;
    }
    throw error;
  }
}

/**
 * Pull this learner's remote stats, keep whichever side is ahead, and push the
 * merged blob when the server is behind. Returns the stats the device should
 * show. Never throws when the stats table is absent.
 */
export async function reconcileLearnerStats(
  studentId: string | null,
  local: GameStats,
): Promise<GameStats> {
  const here = coerceGameStats(local);
  if (!hasSupabaseConfig || remoteUnavailable || offline()) return here;
  const user = await getCurrentUser();
  if (!user) return here;

  const remote = await fetchLearnerStats(user.id, studentId);
  if (remote === 'unavailable') return here;

  const merged = mergeGameStats(here, remote ?? EMPTY_STATS);
  if (remote && statsEqual(merged, remote)) return merged;
  if (!remote && isStatsEmpty(merged)) return merged;

  const written = await pushLearnerStats(user.id, studentId, merged);
  if (written === 'unavailable') return merged;
  return written;
}

/**
 * Debounced push after a local stats change. Offline and pre-migration play
 * stay on localStorage; the next hydrate retries.
 */
export function scheduleLearnerStatsPush(studentId: string | null, stats: GameStats): void {
  if (!learnerStatsSyncEnabled()) return;
  const key = timerKey(studentId);
  const pending = pushTimers.get(key);
  if (pending) clearTimeout(pending);
  const timer = setTimeout(() => {
    pushTimers.delete(key);
    void (async () => {
      try {
        const merged = await reconcileLearnerStats(studentId, stats);
        retryCounts.delete(key);
        if (!statsEqual(stats, merged)) onMerged?.(studentId, merged);
      } catch (err) {
        console.warn('[stats] sync failed', err);
        const n = (retryCounts.get(key) ?? 0) + 1;
        if (n <= MAX_STATS_RETRIES) {
          retryCounts.set(key, n);
          const retry = setTimeout(() => {
            pushTimers.delete(key);
            scheduleLearnerStatsPush(studentId, stats);
          }, 400 * 2 ** (n - 1));
          pushTimers.set(key, retry);
        } else {
          retryCounts.delete(key);
        }
      }
    })();
  }, PUSH_DELAY_MS);
  pushTimers.set(key, timer);
}

/**
 * Move free-play stats (student_id null) onto a new student when that student
 * has no saved scores yet. A student who already has XP or a best score is
 * left alone so a later profile cannot absorb, or double-count, free-play.
 */
export async function adoptFreePlayStats(studentId: string, local: GameStats): Promise<GameStats> {
  const here = coerceGameStats(local);
  if (!hasSupabaseConfig || remoteUnavailable || offline()) return here;
  const user = await getCurrentUser();
  if (!user) return here;

  const existing = await fetchLearnerStats(user.id, studentId);
  if (existing === 'unavailable') return here;
  if (existing && !isStatsEmpty(existing)) {
    const merged = mergeGameStats(here, existing);
    if (statsEqual(merged, existing)) return merged;
    const written = await pushLearnerStats(user.id, studentId, merged);
    return written === 'unavailable' ? merged : written;
  }

  const free = await fetchLearnerStats(user.id, null);
  if (free === 'unavailable') return existing ? mergeGameStats(here, existing) : here;

  const merged = mergeGameStats(here, mergeGameStats(existing ?? EMPTY_STATS, free ?? EMPTY_STATS));
  const freeHasProgress = free != null && !isStatsEmpty(free);

  if (!existing && freeHasProgress) {
    const { error } = await supabase
      .from(TABLE)
      .update({ student_id: studentId })
      .eq('user_id', user.id)
      .is('student_id', null);
    if (error) {
      if (isMissingStatsSchema(error)) {
        markUnavailable();
        return here;
      }
      if (error.code !== '23505') throw error;
    }
  }

  if (isStatsEmpty(merged)) return merged;
  const written = await pushLearnerStats(user.id, studentId, merged);
  if (written === 'unavailable') return merged;
  // Drop the free-play row once its scores live on the student. A successful
  // student_id update already moved it, so this delete matches nothing then.
  if (freeHasProgress) await deleteFreePlayStats(user.id);
  return written;
}
