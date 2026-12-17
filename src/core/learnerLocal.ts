/**
 * Per-learner localStorage keys. Free-play (no student yet) uses the "anon"
 * suffix; a student profile uses its id. Progress roots live next door in
 * `localProgressKey` so the completed-root map can stay in core/progress.
 */
import { coerceGameStats, EMPTY_STATS, type GameStats } from './stats';

const STATS_KEY_PREFIX = 'wondral:stats:v1:';
const DAILY_RUN_KEY_PREFIX = 'wondral:dailyRun:v1:';
const RUSH_RECAP_KEY_PREFIX = 'wondral:rushRecap:v1:';

export function statsKey(studentId: string | null): string {
  return STATS_KEY_PREFIX + (studentId ?? 'anon');
}

export function dailyRunKey(studentId: string | null): string {
  return DAILY_RUN_KEY_PREFIX + (studentId ?? 'anon');
}

export function rushRecapKey(studentId: string | null): string {
  return RUSH_RECAP_KEY_PREFIX + (studentId ?? 'anon');
}

export function readStoredStats(studentId: string | null): GameStats {
  if (typeof localStorage === 'undefined') return { ...EMPTY_STATS };
  try {
    const raw = localStorage.getItem(statsKey(studentId));
    if (!raw) return { ...EMPTY_STATS };
    const parsed = JSON.parse(raw) as Partial<GameStats> | null;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return coerceGameStats(parsed);
    }
  } catch {
    // ignore quota / privacy / corrupt JSON
  }
  return { ...EMPTY_STATS };
}

export function writeStoredStats(stats: GameStats, studentId: string | null): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(statsKey(studentId), JSON.stringify(coerceGameStats(stats)));
  } catch {
    // ignore quota / privacy errors
  }
}
