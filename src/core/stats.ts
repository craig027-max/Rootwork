/**
 * Gamification stats — pure, testable scoring + streak logic for Wondral Words.
 *
 * Kept free of I/O and `Date` so the rules are locked by unit tests
 * (`stats.test.ts`); the store injects the calendar day and persists the result.
 * Signed-in play also syncs the same blob (`learnerStats.ts`). Merging two
 * devices keeps the higher XP and best scores and the newer streak day — it
 * never adds the two histories together. This is what lights up the profile
 * band (streak / stars / accuracy / level) with real numbers instead of the
 * design's placeholders.
 */

export interface GameStats {
  /** Experience points — drives the level badge. */
  xp: number;
  /** Stars banked across every quiz run (cumulative — replay-friendly). */
  totalStars: number;
  /** Lifetime quiz questions seen / answered correctly → accuracy. */
  questionsAnswered: number;
  questionsCorrect: number;
  /** Best single-run stars / accuracy, for the "new best" celebration. */
  bestStars: number;
  bestPct: number;
  /** Best single-run Root Rush combo score (points, not stars). */
  bestScore: number;
  /** Completed quiz runs. */
  runs: number;
  /** Daily streak: consecutive calendar days with ≥1 learning action. */
  streakCurrent: number;
  streakLongest: number;
  /** Last active calendar day (YYYY-MM-DD, local), or null if never active. */
  lastActiveDay: string | null;
  /** Last calendar day the Daily Challenge was finished (local YYYY-MM-DD). */
  lastDailyDay: string | null;
}

export const EMPTY_STATS: GameStats = {
  xp: 0,
  totalStars: 0,
  questionsAnswered: 0,
  questionsCorrect: 0,
  bestStars: 0,
  bestPct: 0,
  bestScore: 0,
  runs: 0,
  streakCurrent: 0,
  streakLongest: 0,
  lastActiveDay: null,
  lastDailyDay: null,
};

export const XP_PER_ROOT = 10;
export const XP_PER_DAILY = 15;
export const XP_PER_LEVEL = 100;

export type Grade = 'S' | 'A' | 'B' | 'C' | 'D';

/** Stars (0–5) for a run's accuracy percentage. */
export function starsForPct(pct: number): number {
  if (pct >= 100) return 5;
  if (pct >= 80) return 4;
  if (pct >= 60) return 3;
  if (pct >= 40) return 2;
  if (pct >= 20) return 1;
  return 0;
}

/** Letter grade for a run's accuracy percentage. */
export function gradeForPct(pct: number): Grade {
  if (pct >= 100) return 'S';
  if (pct >= 80) return 'A';
  if (pct >= 60) return 'B';
  if (pct >= 40) return 'C';
  return 'D';
}

/** Level from total XP (1-based; every XP_PER_LEVEL points is a level). */
export function levelForXp(xp: number): number {
  return 1 + Math.floor(Math.max(0, xp) / XP_PER_LEVEL);
}

/** XP awarded for a finished quiz run. */
export function xpForRun(correct: number, stars: number): number {
  return correct * 5 + stars * 10;
}

/** Lifetime quiz accuracy %, or null when no questions have been answered. */
export function accuracyPct(stats: GameStats): number | null {
  if (stats.questionsAnswered <= 0) return null;
  return Math.round((stats.questionsCorrect / stats.questionsAnswered) * 100);
}

/** Days since the Unix epoch for a YYYY-MM-DD day key (UTC-safe integer). */
function dayNumber(day: string): number {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/**
 * Whether today's play can still extend the stored streak.
 * Same calendar day → banked. Yesterday → at risk (the next play adds one).
 * A longer gap, a future last day, or a count with no day → already over.
 * The stored count stays until the next play; screens that say "your streak"
 * must use this, not `streakCurrent` alone.
 */
export type StreakHold = 'none' | 'risk' | 'banked' | 'lapsed';

export function streakHold(
  stats: Pick<GameStats, 'streakCurrent' | 'lastActiveDay'>,
  day: string,
): StreakHold {
  if (!Number.isFinite(stats.streakCurrent) || stats.streakCurrent <= 0) return 'none';
  const last = stats.lastActiveDay;
  if (!last) return 'lapsed';
  if (last === day) return 'banked';
  const gap = dayNumber(day) - dayNumber(last);
  if (gap === 1) return 'risk';
  return 'lapsed';
}

/** Days the UI may still call the current streak. Zero once the run has lapsed. */
export function liveStreakCount(
  stats: Pick<GameStats, 'streakCurrent' | 'lastActiveDay'>,
  day: string,
): number {
  const hold = streakHold(stats, day);
  if (hold === 'risk' || hold === 'banked') return Math.max(0, Math.round(stats.streakCurrent));
  return 0;
}

/** "Your 7-day streak ended" — empty when there is no ended count to name. */
export function endedStreakPhrase(days: number): string {
  const n = Number.isFinite(days) ? Math.max(0, Math.round(days)) : 0;
  if (n <= 0) return '';
  const label = n === 1 ? '1-day streak' : `${n}-day streak`;
  return `Your ${label} ended`;
}

/**
 * Apply a day's activity to the streak. Same day → unchanged; the next calendar
 * day → +1; any larger gap (or first ever) → reset to 1.
 */
export function bumpStreak(
  stats: GameStats,
  day: string,
): Pick<GameStats, 'streakCurrent' | 'streakLongest' | 'lastActiveDay'> {
  if (stats.lastActiveDay === day) {
    return {
      streakCurrent: stats.streakCurrent,
      streakLongest: stats.streakLongest,
      lastActiveDay: stats.lastActiveDay,
    };
  }
  const consecutive =
    stats.lastActiveDay != null && dayNumber(day) - dayNumber(stats.lastActiveDay) === 1;
  const streakCurrent = consecutive ? stats.streakCurrent + 1 : 1;
  return {
    streakCurrent,
    streakLongest: Math.max(stats.streakLongest, streakCurrent),
    lastActiveDay: day,
  };
}

export interface RunResult {
  pct: number;
  stars: number;
  grade: Grade;
  isNewBest: boolean;
  /** Only present when the run reported a combo `score`: it beat `bestScore`. */
  isNewBestScore?: boolean;
}

/** Record a finished quiz run; returns the new stats + a summary for the UI. */
export function recordRun(
  stats: GameStats,
  input: { correct: number; total: number; day: string; score?: number },
): { stats: GameStats; run: RunResult } {
  const total = Math.max(0, input.total);
  const correct = Math.max(0, Math.min(input.correct, total));
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const stars = starsForPct(pct);
  const isNewBest = stars > stats.bestStars || (stars === stats.bestStars && pct > stats.bestPct);
  // Older persisted blobs may predate bestScore; treat a missing field as 0.
  const prevBestScore = stats.bestScore ?? 0;

  const next: GameStats = {
    ...stats,
    xp: stats.xp + xpForRun(correct, stars),
    totalStars: stats.totalStars + stars,
    questionsAnswered: stats.questionsAnswered + total,
    questionsCorrect: stats.questionsCorrect + correct,
    bestStars: Math.max(stats.bestStars, stars),
    bestPct: Math.max(stats.bestPct, pct),
    bestScore: Math.max(prevBestScore, input.score ?? 0),
    runs: stats.runs + 1,
    ...bumpStreak(stats, input.day),
  };

  return {
    stats: next,
    run: {
      pct,
      stars,
      grade: gradeForPct(pct),
      isNewBest,
      ...(input.score != null ? { isNewBestScore: input.score > prevBestScore } : {}),
    },
  };
}

/** Record that a root was marked learned (XP + streak). */
export function recordRootLearned(stats: GameStats, input: { day: string }): GameStats {
  return {
    ...stats,
    xp: stats.xp + XP_PER_ROOT,
    ...bumpStreak(stats, input.day),
  };
}

/**
 * First correct Daily tap — play-today streak only. No Daily XP until the
 * five are banked. Same day is a no-op via bumpStreak, so leaving at 2 of 5
 * still counts as having played.
 */
export function recordDailyHit(stats: GameStats, input: { day: string }): GameStats {
  return {
    ...stats,
    ...bumpStreak(stats, input.day),
  };
}

/**
 * Bank a finished Daily Challenge. Same day is a no-op (replay is free, no
 * double XP). A new day awards XP and counts as the day's learning action.
 */
export function recordDailyComplete(stats: GameStats, input: { day: string }): GameStats {
  if (stats.lastDailyDay === input.day) return stats;
  return {
    ...stats,
    xp: stats.xp + XP_PER_DAILY,
    lastDailyDay: input.day,
    ...bumpStreak(stats, input.day),
  };
}

const STAT_INT_MAX = 2_000_000_000;

function clampCount(value: unknown): number {
  const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(Math.round(n), STAT_INT_MAX);
}

/** YYYY-MM-DD, or null. Lexicographic order matches calendar order. */
export function isStatsDay(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/**
 * Fill missing fields and drop junk so an older local blob or a remote row
 * can be merged without inventing progress.
 */
export function coerceGameStats(raw: Partial<GameStats> | null | undefined): GameStats {
  const src = raw ?? {};
  const questionsAnswered = clampCount(src.questionsAnswered);
  const questionsCorrect = Math.min(questionsAnswered, clampCount(src.questionsCorrect));
  const streakCurrent = clampCount(src.streakCurrent);
  const lastActiveDay = isStatsDay(src.lastActiveDay) ? src.lastActiveDay : null;
  const lastDailyDay = isStatsDay(src.lastDailyDay) ? src.lastDailyDay : null;
  return {
    xp: clampCount(src.xp),
    totalStars: clampCount(src.totalStars),
    questionsAnswered,
    questionsCorrect,
    bestStars: Math.min(5, clampCount(src.bestStars)),
    bestPct: Math.min(100, clampCount(src.bestPct)),
    bestScore: clampCount(src.bestScore),
    runs: clampCount(src.runs),
    streakCurrent,
    streakLongest: Math.max(clampCount(src.streakLongest), streakCurrent),
    lastActiveDay,
    lastDailyDay,
  };
}

/** No XP, scores, runs, or streak day. Safe to overwrite with free-play. */
export function isStatsEmpty(stats: GameStats): boolean {
  return statsEqual(stats, EMPTY_STATS);
}

export function statsEqual(a: GameStats, b: GameStats): boolean {
  const left = coerceGameStats(a);
  const right = coerceGameStats(b);
  return (Object.keys(EMPTY_STATS) as (keyof GameStats)[]).every((key) => left[key] === right[key]);
}

function laterDay(a: string | null, b: string | null): string | null {
  if (!a) return b;
  if (!b) return a;
  return a >= b ? a : b;
}

/**
 * Reconcile two devices. Counters and bests keep the higher value (never the
 * sum — a shared history must not be scored twice). The current streak follows
 * the newer active day; the longest streak is kept either way.
 */
export function mergeGameStats(a: GameStats, b: GameStats): GameStats {
  const left = coerceGameStats(a);
  const right = coerceGameStats(b);
  const questionsAnswered = Math.max(left.questionsAnswered, right.questionsAnswered);
  const questionsCorrect = Math.min(
    questionsAnswered,
    Math.max(left.questionsCorrect, right.questionsCorrect),
  );

  let lastActiveDay: string | null;
  let streakCurrent: number;
  if (!left.lastActiveDay && !right.lastActiveDay) {
    lastActiveDay = null;
    streakCurrent = 0;
  } else if (!right.lastActiveDay) {
    lastActiveDay = left.lastActiveDay;
    streakCurrent = left.streakCurrent;
  } else if (!left.lastActiveDay) {
    lastActiveDay = right.lastActiveDay;
    streakCurrent = right.streakCurrent;
  } else if (left.lastActiveDay === right.lastActiveDay) {
    lastActiveDay = left.lastActiveDay;
    streakCurrent = Math.max(left.streakCurrent, right.streakCurrent);
  } else if (left.lastActiveDay > right.lastActiveDay) {
    lastActiveDay = left.lastActiveDay;
    streakCurrent = left.streakCurrent;
  } else {
    lastActiveDay = right.lastActiveDay;
    streakCurrent = right.streakCurrent;
  }

  return {
    xp: Math.max(left.xp, right.xp),
    totalStars: Math.max(left.totalStars, right.totalStars),
    questionsAnswered,
    questionsCorrect,
    bestStars: Math.max(left.bestStars, right.bestStars),
    bestPct: Math.max(left.bestPct, right.bestPct),
    bestScore: Math.max(left.bestScore, right.bestScore),
    runs: Math.max(left.runs, right.runs),
    streakCurrent,
    streakLongest: Math.max(left.streakLongest, right.streakLongest, streakCurrent),
    lastActiveDay,
    lastDailyDay: laterDay(left.lastDailyDay, right.lastDailyDay),
  };
}
