/** @vitest-environment happy-dom */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_STATS, type GameStats } from './stats';

const { getCurrentUser, reconcileLearnerStats } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  reconcileLearnerStats: vi.fn(),
}));

vi.mock('./auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./auth')>();
  return { ...actual, getCurrentUser };
});

vi.mock('./learnerStats', () => ({
  bindLearnerStatsWriter: vi.fn(),
  scheduleLearnerStatsPush: vi.fn(),
  cancelLearnerStatsPush: vi.fn(),
  reconcileLearnerStats,
  adoptFreePlayStats: vi.fn(async (_studentId: string, local: GameStats) => local),
}));

import { useWondralStore } from '../app/store';
import { statsKey } from './learnerLocal';
import { hydrateActiveStudent } from './hydrate';

function stats(partial: Partial<GameStats>): GameStats {
  return { ...EMPTY_STATS, ...partial };
}

describe('hydrate learner stats', () => {
  beforeEach(() => {
    localStorage.clear();
    getCurrentUser.mockReset();
    reconcileLearnerStats.mockReset();
    getCurrentUser.mockResolvedValue({ id: 'parent-1' });
    useWondralStore.setState({
      activeStudentId: 'stu-1',
      stats: stats({ xp: 10, bestScore: 40 }),
      progress: {},
      completedRoots: new Set(),
      authStatus: 'authenticated',
      authUser: { id: 'parent-1', email: 'parent@example.com', isAnonymous: false },
    });
  });

  it('folds a higher remote XP and best score into the signed-in student', async () => {
    localStorage.setItem(
      statsKey('stu-1'),
      JSON.stringify(stats({ xp: 10, bestScore: 40, streakCurrent: 1, lastActiveDay: '2026-12-16' })),
    );
    reconcileLearnerStats.mockImplementation(async () =>
      stats({
        xp: 80,
        bestScore: 400,
        bestStars: 5,
        streakCurrent: 4,
        streakLongest: 6,
        lastActiveDay: '2026-12-17',
      }),
    );

    await hydrateActiveStudent();

    expect(reconcileLearnerStats).toHaveBeenCalledWith(
      'stu-1',
      expect.objectContaining({ xp: 10, bestScore: 40 }),
    );
    expect(useWondralStore.getState().stats).toMatchObject({
      xp: 80,
      bestScore: 400,
      streakCurrent: 4,
      streakLongest: 6,
    });
    expect(JSON.parse(localStorage.getItem(statsKey('stu-1')) ?? '{}')).toMatchObject({
      xp: 80,
      bestScore: 400,
    });
  });

  it('keeps local stats when remote sync fails or reports nothing new', async () => {
    const local = stats({ xp: 10, bestScore: 40, streakCurrent: 2, lastActiveDay: '2026-12-17' });
    localStorage.setItem(statsKey('stu-1'), JSON.stringify(local));
    useWondralStore.setState({ stats: local });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    reconcileLearnerStats.mockRejectedValueOnce(new Error('offline'));
    await expect(hydrateActiveStudent()).resolves.toBeUndefined();
    expect(useWondralStore.getState().stats.xp).toBe(10);
    expect(useWondralStore.getState().stats.bestScore).toBe(40);

    reconcileLearnerStats.mockResolvedValueOnce(local);
    await hydrateActiveStudent();
    expect(useWondralStore.getState().stats.xp).toBe(10);
    expect(useWondralStore.getState().stats.bestScore).toBe(40);
    warn.mockRestore();
  });
});
