/** @vitest-environment happy-dom */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EMPTY_STATS, type GameStats } from '../core/stats';

const { addStudentProfile } = vi.hoisted(() => {
  let n = 0;
  return {
    addStudentProfile: vi.fn(async (parentId: string, data: { nickname: string; avatar: string }) => {
      n += 1;
      return {
        id: `stu-${n}`,
        parent_id: parentId,
        nickname: data.nickname,
        avatar: data.avatar,
        created_at: '2026-12-17T00:00:00.000Z',
        updated_at: '2026-12-17T00:00:00.000Z',
      };
    }),
  };
});

vi.mock('../core/profile', () => ({
  addStudentProfile,
  deleteStudentProfile: vi.fn(async () => {}),
  renameStudentProfile: vi.fn(),
}));

import { statsKey } from '../core/learnerLocal';
import { localProgressKey } from '../core/progress';
import { readStoredProgress } from '../core/freePlayCarry';
import { useWondralStore } from './store';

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

describe('addStudent free-play carry', () => {
  beforeEach(() => {
    localStorage.clear();
    useWondralStore.setState({
      authUser: { id: 'parent-1', email: 'parent@example.com', isAnonymous: false },
      authStatus: 'authenticated',
      students: [],
      activeStudentId: null,
      progress: {},
      completedRoots: new Set(),
      stats: { ...EMPTY_STATS },
      entitlement: {
        id: 'ent',
        parent_id: 'parent-1',
        tier: 'multi',
        seats: 4,
        status: 'active',
        source: 'manual',
        stripe_customer_id: null,
        stripe_payment_intent_id: null,
        granted_at: '2026-12-01T00:00:00.000Z',
        expires_at: '2027-12-01T00:00:00.000Z',
        created_at: '2026-12-01T00:00:00.000Z',
        updated_at: '2026-12-01T00:00:00.000Z',
      },
      entitlementLoaded: true,
    });
  });

  it('gives the first profile the free-play and leaves the next profile empty', async () => {
    writeJson(localProgressKey(null), { bio: { completed: true, completedAt: 10 } });
    writeJson(
      statsKey(null),
      stats({ xp: 20, bestScore: 80, streakCurrent: 2, streakLongest: 2, lastActiveDay: '2026-12-16' }),
    );

    const first = await useWondralStore.getState().addStudent('Ada', 'atom');
    expect(first?.id).toBe('stu-1');
    expect(readStoredProgress('stu-1')).toMatchObject({ bio: { completed: true } });
    expect(readJson(statsKey('stu-1'))).toMatchObject({ xp: 20, bestScore: 80, streakCurrent: 2 });

    writeJson(statsKey(null), stats({ xp: 999, bestScore: 9999 }));
    writeJson(localProgressKey(null), {
      bio: { completed: true, completedAt: 10 },
      pyro: { completed: true, completedAt: 30 },
    });
    const second = await useWondralStore.getState().addStudent('Bea', 'star');
    expect(second?.id).toBe('stu-2');
    expect(localStorage.getItem(localProgressKey('stu-2'))).toBeNull();
    expect(localStorage.getItem(statsKey('stu-2'))).toBeNull();
    expect(readJson(statsKey('stu-1'))).toMatchObject({ xp: 20, bestScore: 80 });
    expect(Object.keys(readStoredProgress('stu-1'))).toEqual(['bio']);
    expect(useWondralStore.getState().students.map((student) => student.id)).toEqual(['stu-1', 'stu-2']);
  });
});
