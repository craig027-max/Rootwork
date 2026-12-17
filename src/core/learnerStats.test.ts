/** @vitest-environment happy-dom */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_STATS, mergeGameStats, type GameStats } from './stats';

const { getCurrentUser, from } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  from: vi.fn(),
}));

vi.mock('./auth', () => ({ getCurrentUser }));
vi.mock('./supabase', () => ({
  supabase: { from },
  hasSupabaseConfig: true,
}));

import {
  adoptFreePlayStats,
  isMissingStatsSchema,
  reconcileLearnerStats,
  resetLearnerStatsSyncForTests,
} from './learnerStats';

interface Row {
  user_id: string;
  student_id: string | null;
  xp: number;
  total_stars: number;
  questions_answered: number;
  questions_correct: number;
  best_stars: number;
  best_pct: number;
  best_score: number;
  runs: number;
  streak_current: number;
  streak_longest: number;
  last_active_day: string | null;
  last_daily_day: string | null;
}

type Filter = { col: string; val: unknown };
type Mode = 'ok' | 'missing-table' | 'missing-column' | 'no-grant' | 'rls' | 'down';

let rows: Row[] = [];
let mode: Mode = 'ok';

function statsOf(partial: Partial<GameStats>): GameStats {
  return { ...EMPTY_STATS, ...partial };
}

function toStats(row: Row): GameStats {
  return statsOf({
    xp: row.xp,
    totalStars: row.total_stars,
    questionsAnswered: row.questions_answered,
    questionsCorrect: row.questions_correct,
    bestStars: row.best_stars,
    bestPct: row.best_pct,
    bestScore: row.best_score,
    runs: row.runs,
    streakCurrent: row.streak_current,
    streakLongest: row.streak_longest,
    lastActiveDay: row.last_active_day,
    lastDailyDay: row.last_daily_day,
  });
}

function toRow(stats: GameStats, userId: string, studentId: string | null): Row {
  return {
    user_id: userId,
    student_id: studentId,
    xp: stats.xp,
    total_stars: stats.totalStars,
    questions_answered: stats.questionsAnswered,
    questions_correct: stats.questionsCorrect,
    best_stars: stats.bestStars,
    best_pct: stats.bestPct,
    best_score: stats.bestScore,
    runs: stats.runs,
    streak_current: stats.streakCurrent,
    streak_longest: stats.streakLongest,
    last_active_day: stats.lastActiveDay,
    last_daily_day: stats.lastDailyDay,
  };
}

function schemaError(): { code: string; message: string } | null {
  if (mode === 'missing-table') {
    return {
      code: 'PGRST205',
      message: "Could not find the table 'public.learner_stats' in the schema cache",
    };
  }
  if (mode === 'missing-column') {
    return {
      code: 'PGRST204',
      message: "Could not find the 'xp' column of 'learner_stats' in the schema cache",
    };
  }
  if (mode === 'no-grant') {
    return { code: '42501', message: 'permission denied for table learner_stats' };
  }
  if (mode === 'rls') {
    return { code: '42501', message: 'new row violates row-level security policy' };
  }
  if (mode === 'down') return { code: '500', message: 'timeout' };
  return null;
}

function matches(row: Row, filters: Filter[]): boolean {
  return filters.every((filter) => (row as unknown as Record<string, unknown>)[filter.col] === filter.val);
}

function installFake() {
  from.mockImplementation((table: string) => {
    if (table !== 'learner_stats') throw new Error(`unexpected table ${table}`);
    const filters: Filter[] = [];
    let op: 'select' | 'upsert' | 'update' | 'delete' = 'select';
    let payload: Row | null = null;
    const api = {
      select() {
        return api;
      },
      eq(col: string, val: unknown) {
        filters.push({ col, val });
        return api;
      },
      is(col: string, val: unknown) {
        filters.push({ col, val });
        return api;
      },
      upsert(row: Row) {
        op = 'upsert';
        payload = row;
        return api;
      },
      update(row: Partial<Row>) {
        op = 'update';
        payload = row as Row;
        return api;
      },
      delete() {
        op = 'delete';
        return api;
      },
      maybeSingle: async () => {
        const error = schemaError();
        if (error) return { data: null, error };
        const found = rows.filter((row) => matches(row, filters));
        return { data: found[0] ?? null, error: null };
      },
      single: async () => {
        const error = schemaError();
        if (error) return { data: null, error };
        if (op !== 'upsert' || !payload) return { data: null, error: { code: 'PGRST116', message: 'no row' } };
        const incoming = payload;
        const idx = rows.findIndex(
          (row) => row.user_id === incoming.user_id && row.student_id === incoming.student_id,
        );
        if (idx >= 0) {
          const current = rows[idx]!;
          const merged = mergeGameStats(toStats(current), toStats(incoming));
          rows[idx] = toRow(merged, incoming.user_id, incoming.student_id);
          return { data: rows[idx], error: null };
        }
        rows.push(incoming);
        return { data: incoming, error: null };
      },
      then(resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) {
        const error = schemaError();
        if (error) return Promise.resolve({ data: null, error }).then(resolve, reject);
        if (op === 'update' && payload) {
          rows = rows.map((row) => (matches(row, filters) ? { ...row, ...payload } : row));
        } else if (op === 'delete') {
          rows = rows.filter((row) => !matches(row, filters));
        }
        return Promise.resolve({ data: null, error: null }).then(resolve, reject);
      },
    };
    return api;
  });
}

describe('isMissingStatsSchema', () => {
  it('recognises a missing table, column, or grant and ignores an RLS rejection', () => {
    expect(isMissingStatsSchema({ code: 'PGRST205', message: 'schema cache' })).toBe(true);
    expect(isMissingStatsSchema({ code: 'PGRST204', message: 'schema cache' })).toBe(true);
    expect(isMissingStatsSchema({ code: '42P01', message: 'relation learner_stats does not exist' })).toBe(
      true,
    );
    expect(isMissingStatsSchema({ code: '42501', message: 'permission denied for table learner_stats' })).toBe(
      true,
    );
    expect(
      isMissingStatsSchema({ code: '42501', message: 'new row violates row-level security policy' }),
    ).toBe(false);
  });
});

describe('reconcileLearnerStats', () => {
  beforeEach(() => {
    rows = [];
    mode = 'ok';
    from.mockReset();
    getCurrentUser.mockReset();
    getCurrentUser.mockResolvedValue({ id: 'parent-1' });
    resetLearnerStatsSyncForTests();
    installFake();
  });

  it('keeps the higher XP and best score across two devices', async () => {
    const phone = await reconcileLearnerStats(
      'stu-1',
      statsOf({ xp: 40, bestScore: 100, bestStars: 3, runs: 1, streakCurrent: 2, streakLongest: 2, lastActiveDay: '2026-12-16' }),
    );
    expect(phone.xp).toBe(40);
    expect(phone.bestScore).toBe(100);

    const tablet = await reconcileLearnerStats(
      'stu-1',
      statsOf({ xp: 25, bestScore: 400, bestStars: 5, runs: 2, questionsAnswered: 8, questionsCorrect: 6 }),
    );
    expect(tablet.xp).toBe(40);
    expect(tablet.bestScore).toBe(400);
    expect(tablet.bestStars).toBe(5);
    expect(tablet.runs).toBe(2);
    expect(tablet.questionsCorrect).toBe(6);
    expect(tablet.streakLongest).toBe(2);

    const phoneAgain = await reconcileLearnerStats('stu-1', phone);
    expect(phoneAgain.xp).toBe(40);
    expect(phoneAgain.bestScore).toBe(400);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.xp).toBe(40);
    expect(rows[0]?.best_score).toBe(400);
  });

  it('does not double-count when the same stats sync twice', async () => {
    const local = statsOf({ xp: 50, bestScore: 220, runs: 4, streakCurrent: 3, streakLongest: 3, lastActiveDay: '2026-12-17' });
    await reconcileLearnerStats('stu-1', local);
    const again = await reconcileLearnerStats('stu-1', local);
    expect(again.xp).toBe(50);
    expect(again.runs).toBe(4);
    expect(rows).toHaveLength(1);
  });

  it('returns local stats and stays quiet when the table is not migrated yet', async () => {
    mode = 'missing-table';
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const local = statsOf({ xp: 15, bestScore: 90, streakCurrent: 1, lastActiveDay: '2026-12-17' });
    await expect(reconcileLearnerStats('stu-1', local)).resolves.toMatchObject({ xp: 15, bestScore: 90 });
    expect(err).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(rows).toHaveLength(0);

    from.mockClear();
    await expect(reconcileLearnerStats('stu-1', local)).resolves.toMatchObject({ xp: 15 });
    expect(from).not.toHaveBeenCalled();
    err.mockRestore();
    warn.mockRestore();
  });

  it('returns local stats when a stats column is missing from the schema cache', async () => {
    mode = 'missing-column';
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const local = statsOf({ xp: 12, bestScore: 40 });
    await expect(reconcileLearnerStats(null, local)).resolves.toMatchObject({ xp: 12, bestScore: 40 });
    expect(err).not.toHaveBeenCalled();
    from.mockClear();
    await reconcileLearnerStats(null, local);
    expect(from).not.toHaveBeenCalled();
    err.mockRestore();
  });

  it('returns local stats when the table has no grant yet', async () => {
    mode = 'no-grant';
    const local = statsOf({ xp: 8 });
    await expect(reconcileLearnerStats('stu-1', local)).resolves.toMatchObject({ xp: 8 });
    from.mockClear();
    await reconcileLearnerStats('stu-1', local);
    expect(from).not.toHaveBeenCalled();
  });

  it('does not treat an RLS rejection as a missing migration', async () => {
    mode = 'rls';
    await expect(reconcileLearnerStats('stu-1', statsOf({ xp: 5 }))).rejects.toMatchObject({ code: '42501' });
    mode = 'ok';
    await expect(reconcileLearnerStats('stu-1', statsOf({ xp: 5 }))).resolves.toMatchObject({ xp: 5 });
  });

  it('leaves stats local when signed out or offline', async () => {
    getCurrentUser.mockResolvedValue(null);
    await expect(reconcileLearnerStats('stu-1', statsOf({ xp: 7 }))).resolves.toMatchObject({ xp: 7 });
    expect(from).not.toHaveBeenCalled();

    getCurrentUser.mockResolvedValue({ id: 'parent-1' });
    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await expect(reconcileLearnerStats('stu-1', statsOf({ xp: 7 }))).resolves.toMatchObject({ xp: 7 });
    expect(from).not.toHaveBeenCalled();
    onLine.mockRestore();
  });
});

describe('adoptFreePlayStats', () => {
  beforeEach(() => {
    rows = [];
    mode = 'ok';
    from.mockReset();
    getCurrentUser.mockReset();
    getCurrentUser.mockResolvedValue({ id: 'parent-1' });
    resetLearnerStatsSyncForTests();
    installFake();
  });

  it('moves free-play scores onto an empty student once', async () => {
    rows.push(toRow(statsOf({ xp: 30, bestScore: 140, streakCurrent: 2, streakLongest: 2, lastActiveDay: '2026-12-15' }), 'parent-1', null));
    const first = await adoptFreePlayStats('stu-1', statsOf({ xp: 10, bestScore: 200 }));
    expect(first.xp).toBe(30);
    expect(first.bestScore).toBe(200);
    expect(rows.filter((row) => row.student_id === null)).toHaveLength(0);
    expect(rows.filter((row) => row.student_id === 'stu-1')).toHaveLength(1);

    const again = await adoptFreePlayStats('stu-1', first);
    expect(again.xp).toBe(30);
    expect(again.bestScore).toBe(200);
    expect(rows).toHaveLength(1);
  });

  it('does not fold free-play into a student who already has scores', async () => {
    rows.push(toRow(statsOf({ xp: 100, bestScore: 50 }), 'parent-1', 'stu-1'));
    rows.push(toRow(statsOf({ xp: 15, bestScore: 999 }), 'parent-1', null));
    const merged = await adoptFreePlayStats('stu-1', statsOf({ xp: 100, bestScore: 50 }));
    expect(merged.xp).toBe(100);
    expect(merged.bestScore).toBe(50);
    expect(rows.filter((row) => row.student_id === null)).toHaveLength(1);
    expect(rows.find((row) => row.student_id === 'stu-1')?.best_score).toBe(50);
  });

  it('keeps local scores when the stats table is missing', async () => {
    mode = 'missing-table';
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const local = statsOf({ xp: 18, bestScore: 70 });
    await expect(adoptFreePlayStats('stu-1', local)).resolves.toMatchObject({ xp: 18, bestScore: 70 });
    expect(err).not.toHaveBeenCalled();
    err.mockRestore();
  });
});
