/**
 * Carry this browser's free-play into the first student profile.
 *
 * A kid can learn before a grown-up creates a profile. That play lives under
 * the anonymous localStorage keys (and, once signed in, under student_id null
 * on the server). The first profile should inherit it. A later profile, or a
 * profile that already has roots or scores, is left untouched so we never
 * clobber saved work or add the same XP twice.
 */
import { parseDailyRun, type DailyRun } from './daily';
import { adoptFreePlayStats } from './learnerStats';
import {
  dailyRunKey,
  readStoredStats,
  rushRecapKey,
  statsKey,
  writeStoredStats,
} from './learnerLocal';
import { hasSupabaseConfig } from './supabase';
import { adoptFreePlayProgress, localProgressKey, retargetFreePlayPending } from './progress';
import {
  loadRepeatMissBook,
  repeatMissStorageKey,
  saveRepeatMissBook,
  type RepeatMissBook,
} from './repeatMiss';
import { parseRushRecap, type RushRecap } from './rushRecap';
import { isStatsEmpty, statsEqual } from './stats';

export interface StoredRootProgress {
  completed?: boolean;
  completedAt?: number;
  reviewedAt?: number;
}

export type StoredProgress = Record<string, StoredRootProgress>;

export interface CarryFlags {
  progress: boolean;
  stats: boolean;
  dailyRun: boolean;
  rushRecap: boolean;
  repeatMiss: boolean;
}

export interface CarryOutcome {
  carried: CarryFlags;
  /** True when the student had no completed roots, so retries may follow them. */
  progressSlotEmpty: boolean;
}

function readJson(key: string): unknown {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota / privacy errors
  }
}

export function readStoredProgress(studentId: string | null): StoredProgress {
  const parsed = readJson(localProgressKey(studentId));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
  return parsed as StoredProgress;
}

export function isProgressEmpty(progress: StoredProgress): boolean {
  return !Object.values(progress).some((row) => row && row.completed === true);
}

function cloneProgress(progress: StoredProgress): StoredProgress {
  return JSON.parse(JSON.stringify(progress)) as StoredProgress;
}

/**
 * Copy each free-play slice into the student only when that slice is empty.
 * A second call sees the copied data and copies nothing.
 */
export function carryFreePlayLocal(studentId: string): CarryOutcome {
  const carried: CarryFlags = {
    progress: false,
    stats: false,
    dailyRun: false,
    rushRecap: false,
    repeatMiss: false,
  };
  if (!studentId) return { carried, progressSlotEmpty: false };

  const destProgress = readStoredProgress(studentId);
  const progressSlotEmpty = isProgressEmpty(destProgress);
  if (progressSlotEmpty) {
    const source = readStoredProgress(null);
    if (!isProgressEmpty(source)) {
      writeJson(localProgressKey(studentId), cloneProgress(source));
      carried.progress = true;
    }
    retargetFreePlayPending(studentId);
  }

  const destStats = readStoredStats(studentId);
  if (isStatsEmpty(destStats)) {
    const sourceStats = readStoredStats(null);
    if (!isStatsEmpty(sourceStats)) {
      writeStoredStats(sourceStats, studentId);
      carried.stats = true;
    }
  }

  const destRun = parseDailyRun(readJson(dailyRunKey(studentId)));
  if (!destRun) {
    const sourceRun = parseDailyRun(readJson(dailyRunKey(null)));
    if (sourceRun) {
      const run: DailyRun = { ...sourceRun, studentId };
      writeJson(dailyRunKey(studentId), run);
      carried.dailyRun = true;
    }
  }

  const destRecap = parseRushRecap(readJson(rushRecapKey(studentId)));
  if (!destRecap) {
    const sourceRecap = parseRushRecap(readJson(rushRecapKey(null)));
    if (sourceRecap) {
      const recap: RushRecap = { ...sourceRecap, studentId };
      writeJson(rushRecapKey(studentId), recap);
      carried.rushRecap = true;
    }
  }

  const destMiss = loadRepeatMissBook(studentId);
  if (Object.keys(destMiss.counts).length === 0) {
    const sourceMiss = loadRepeatMissBook(null);
    if (Object.keys(sourceMiss.counts).length > 0) {
      const book: RepeatMissBook = { counts: { ...sourceMiss.counts } };
      saveRepeatMissBook(book, studentId);
      carried.repeatMiss = true;
    }
  }

  return { carried, progressSlotEmpty };
}

/** Drop a removed student's local stats and in-progress runs. Roots are separate. */
export function removeLearnerLocal(studentId: string): void {
  if (!studentId || typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(statsKey(studentId));
    localStorage.removeItem(dailyRunKey(studentId));
    localStorage.removeItem(rushRecapKey(studentId));
    localStorage.removeItem(repeatMissStorageKey(studentId));
  } catch {
    // ignore quota / privacy errors
  }
}

/**
 * Move server-side free-play (student_id null) onto this student when they
 * have no remote rows yet. Local scores are merged with greatest-wins.
 * Failures are logged and swallowed — the local carry has already landed.
 */
export async function adoptFreePlayRemote(studentId: string): Promise<void> {
  if (!hasSupabaseConfig || !studentId) return;
  try {
    await adoptFreePlayProgress(studentId);
  } catch (err) {
    console.warn('[progress] free-play adopt failed', err);
  }
  try {
    const local = readStoredStats(studentId);
    const merged = await adoptFreePlayStats(studentId, local);
    if (!statsEqual(local, merged)) writeStoredStats(merged, studentId);
  } catch (err) {
    console.warn('[stats] free-play adopt failed', err);
  }
}
