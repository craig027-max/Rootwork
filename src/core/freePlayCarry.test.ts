/** @vitest-environment happy-dom */
import { beforeEach, describe, expect, it } from 'vitest';
import { EMPTY_STATS, type GameStats } from './stats';
import { dailyRunKey, rushRecapKey, statsKey } from './learnerLocal';
import { localProgressKey } from './progress';
import { repeatMissStorageKey } from './repeatMiss';
import { carryFreePlayLocal, readStoredProgress } from './freePlayCarry';

const PENDING_KEY = 'wondral:progress:pending:v1';

function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function readJson(key: string): unknown {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
}

function stats(partial: Partial<GameStats>): GameStats {
  return { ...EMPTY_STATS, ...partial };
}

describe('carryFreePlayLocal', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('copies roots, XP, streaks, scores, and the other local slices into an empty student', () => {
    writeJson(localProgressKey(null), {
      bio: { completed: true, completedAt: 1_700_000_000_000, reviewedAt: 1_700_000_100_000 },
      geo: { completed: true, completedAt: 1_700_000_200_000 },
    });
    writeJson(
      statsKey(null),
      stats({
        xp: 20,
        bestScore: 180,
        bestStars: 4,
        bestPct: 80,
        totalStars: 4,
        runs: 1,
        questionsAnswered: 5,
        questionsCorrect: 4,
        streakCurrent: 3,
        streakLongest: 3,
        lastActiveDay: '2026-12-16',
        lastDailyDay: '2026-12-16',
      }),
    );
    writeJson(dailyRunKey(null), { day: '2026-12-17', studentId: null, qi: 2 });
    writeJson(rushRecapKey(null), {
      day: '2026-12-17',
      studentId: null,
      roots: [{ id: 'bio', root: 'Bio', mean: 'life', ok: true }],
    });
    writeJson(repeatMissStorageKey(null), { counts: { 'bio\u001fmean\u001flife': 2 } });
    writeJson(PENDING_KEY, [
      {
        lessonId: 'bio',
        moduleId: 'tier-1',
        completedAt: '2026-12-17T00:00:00.000Z',
        studentId: null,
      },
    ]);

    const outcome = carryFreePlayLocal('stu-1');
    expect(outcome.carried).toEqual({
      progress: true,
      stats: true,
      dailyRun: true,
      rushRecap: true,
      repeatMiss: true,
    });
    expect(readStoredProgress('stu-1')).toEqual({
      bio: { completed: true, completedAt: 1_700_000_000_000, reviewedAt: 1_700_000_100_000 },
      geo: { completed: true, completedAt: 1_700_000_200_000 },
    });
    expect(readJson(statsKey('stu-1'))).toMatchObject({ xp: 20, bestScore: 180, streakCurrent: 3 });
    expect(readJson(dailyRunKey('stu-1'))).toMatchObject({ day: '2026-12-17', studentId: 'stu-1', qi: 2 });
    expect(readJson(rushRecapKey('stu-1'))).toMatchObject({ studentId: 'stu-1' });
    expect(readJson(repeatMissStorageKey('stu-1'))).toEqual({ counts: { 'bio\u001fmean\u001flife': 2 } });
    expect(readJson(PENDING_KEY)).toEqual([
      {
        lessonId: 'bio',
        moduleId: 'tier-1',
        completedAt: '2026-12-17T00:00:00.000Z',
        studentId: 'stu-1',
      },
    ]);
  });

  it('does not double-count when carry runs again after free-play grows', () => {
    writeJson(localProgressKey(null), {
      bio: { completed: true, completedAt: 10 },
    });
    writeJson(statsKey(null), stats({ xp: 20, bestScore: 50, streakCurrent: 1, lastActiveDay: '2026-12-17' }));
    carryFreePlayLocal('stu-1');

    writeJson(localProgressKey(null), {
      bio: { completed: true, completedAt: 10 },
      aqua: { completed: true, completedAt: 20 },
    });
    writeJson(statsKey(null), stats({ xp: 999, bestScore: 5000, streakCurrent: 9, lastActiveDay: '2026-12-17' }));
    const again = carryFreePlayLocal('stu-1');

    expect(again.carried.progress).toBe(false);
    expect(again.carried.stats).toBe(false);
    expect(Object.keys(readStoredProgress('stu-1'))).toEqual(['bio']);
    expect(readJson(statsKey('stu-1'))).toMatchObject({ xp: 20, bestScore: 50 });
  });

  it('does not clobber a student who already has roots or scores', () => {
    writeJson(localProgressKey(null), { bio: { completed: true, completedAt: 10 } });
    writeJson(statsKey(null), stats({ xp: 80, bestScore: 400 }));
    writeJson(localProgressKey('stu-2'), { geo: { completed: true, completedAt: 5 } });
    writeJson(statsKey('stu-2'), stats({ xp: 10, bestScore: 15, runs: 1 }));
    writeJson(dailyRunKey('stu-2'), { day: '2026-12-17', studentId: 'stu-2', qi: 4 });
    writeJson(PENDING_KEY, [
      { lessonId: 'bio', moduleId: 'tier-1', completedAt: '2026-12-17T00:00:00.000Z', studentId: null },
    ]);

    const outcome = carryFreePlayLocal('stu-2');
    expect(outcome.carried.progress).toBe(false);
    expect(outcome.carried.stats).toBe(false);
    expect(outcome.carried.dailyRun).toBe(false);
    expect(outcome.progressSlotEmpty).toBe(false);
    expect(Object.keys(readStoredProgress('stu-2'))).toEqual(['geo']);
    expect(readJson(statsKey('stu-2'))).toMatchObject({ xp: 10, bestScore: 15 });
    expect(readJson(PENDING_KEY)).toEqual([
      { lessonId: 'bio', moduleId: 'tier-1', completedAt: '2026-12-17T00:00:00.000Z', studentId: null },
    ]);
  });

  it('drops a duplicate free-play retry when the student already has that lesson queued', () => {
    writeJson(PENDING_KEY, [
      { lessonId: 'bio', moduleId: 'tier-1', completedAt: '2026-12-17T00:00:00.000Z', studentId: null },
      { lessonId: 'bio', moduleId: 'tier-1', completedAt: '2026-12-16T00:00:00.000Z', studentId: 'stu-1' },
    ]);
    carryFreePlayLocal('stu-1');
    expect(readJson(PENDING_KEY)).toEqual([
      { lessonId: 'bio', moduleId: 'tier-1', completedAt: '2026-12-16T00:00:00.000Z', studentId: 'stu-1' },
    ]);
  });
});
