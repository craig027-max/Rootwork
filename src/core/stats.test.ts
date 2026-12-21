import { describe, it, expect } from 'vitest';
import {
  EMPTY_STATS,
  accuracyPct,
  bumpStreak,
  endedStreakPhrase,
  gradeForPct,
  isStatsEmpty,
  levelForXp,
  liveStreakCount,
  mergeGameStats,
  recordDailyComplete,
  recordDailyHit,
  recordRootLearned,
  recordRun,
  starsForPct,
  streakHold,
  xpForRun,
  XP_PER_DAILY,
  XP_PER_ROOT,
  type GameStats,
} from './stats';

describe('starsForPct / gradeForPct', () => {
  it('maps accuracy bands to stars', () => {
    expect(starsForPct(100)).toBe(5);
    expect(starsForPct(80)).toBe(4);
    expect(starsForPct(79)).toBe(3);
    expect(starsForPct(60)).toBe(3);
    expect(starsForPct(40)).toBe(2);
    expect(starsForPct(20)).toBe(1);
    expect(starsForPct(19)).toBe(0);
    expect(starsForPct(0)).toBe(0);
  });

  it('maps accuracy bands to letter grades', () => {
    expect(gradeForPct(100)).toBe('S');
    expect(gradeForPct(80)).toBe('A');
    expect(gradeForPct(60)).toBe('B');
    expect(gradeForPct(40)).toBe('C');
    expect(gradeForPct(39)).toBe('D');
  });
});

describe('levelForXp', () => {
  it('is 1-based and steps every 100 xp', () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(99)).toBe(1);
    expect(levelForXp(100)).toBe(2);
    expect(levelForXp(250)).toBe(3);
    expect(levelForXp(-5)).toBe(1);
  });
});

describe('accuracyPct', () => {
  it('is null with no answers, else rounded lifetime accuracy', () => {
    expect(accuracyPct(EMPTY_STATS)).toBeNull();
    expect(accuracyPct({ ...EMPTY_STATS, questionsAnswered: 8, questionsCorrect: 7 })).toBe(88);
  });
});

describe('bumpStreak', () => {
  it('starts at 1 on first activity', () => {
    expect(bumpStreak(EMPTY_STATS, '2026-06-29')).toEqual({
      streakCurrent: 1,
      streakLongest: 1,
      lastActiveDay: '2026-06-29',
    });
  });

  it('does not double-count the same day', () => {
    const s = { ...EMPTY_STATS, streakCurrent: 3, streakLongest: 5, lastActiveDay: '2026-06-29' };
    expect(bumpStreak(s, '2026-06-29')).toEqual({
      streakCurrent: 3,
      streakLongest: 5,
      lastActiveDay: '2026-06-29',
    });
  });

  it('increments on the next calendar day (across a month boundary)', () => {
    const s = { ...EMPTY_STATS, streakCurrent: 2, streakLongest: 2, lastActiveDay: '2026-06-30' };
    expect(bumpStreak(s, '2026-07-01')).toEqual({
      streakCurrent: 3,
      streakLongest: 3,
      lastActiveDay: '2026-07-01',
    });
  });

  it('resets after a gap but keeps the longest', () => {
    const s = { ...EMPTY_STATS, streakCurrent: 6, streakLongest: 6, lastActiveDay: '2026-06-25' };
    expect(bumpStreak(s, '2026-06-29')).toEqual({
      streakCurrent: 1,
      streakLongest: 6,
      lastActiveDay: '2026-06-29',
    });
  });
});

describe('streakHold', () => {
  const counted = { streakCurrent: 7, lastActiveDay: '2026-09-04' };

  it('keeps yesterday at risk and today banked', () => {
    expect(streakHold(counted, '2026-09-04')).toBe('banked');
    expect(streakHold(counted, '2026-09-05')).toBe('risk');
    expect(liveStreakCount(counted, '2026-09-05')).toBe(7);
    expect(streakHold({ streakCurrent: 2, lastActiveDay: '2026-06-30' }, '2026-07-01')).toBe('risk');
  });

  it('treats a missed day as already over — the stored count is not live', () => {
    expect(streakHold(counted, '2026-09-06')).toBe('lapsed');
    expect(liveStreakCount(counted, '2026-09-06')).toBe(0);
    expect(streakHold({ streakCurrent: 7, lastActiveDay: null }, '2026-09-06')).toBe('lapsed');
    expect(streakHold({ streakCurrent: 7, lastActiveDay: '2026-09-08' }, '2026-09-06')).toBe('lapsed');
    expect(streakHold(EMPTY_STATS, '2026-09-06')).toBe('none');
    expect(endedStreakPhrase(7)).toBe('Your 7-day streak ended');
    expect(endedStreakPhrase(1)).toBe('Your 1-day streak ended');
    expect(endedStreakPhrase(0)).toBe('');
  });

  it('the next play after a gap starts at 1 and does not restore the old count', () => {
    const lapsed = { ...EMPTY_STATS, streakCurrent: 7, streakLongest: 7, lastActiveDay: '2026-09-04' };
    const next = recordRootLearned(lapsed, { day: '2026-09-06' });
    expect(next.streakCurrent).toBe(1);
    expect(next.streakLongest).toBe(7);
    expect(streakHold(next, '2026-09-06')).toBe('banked');
    expect(liveStreakCount(next, '2026-09-06')).toBe(1);
  });
});

describe('recordRun', () => {
  it('banks stars, accuracy, xp and a run summary', () => {
    const { stats, run } = recordRun(EMPTY_STATS, { correct: 8, total: 8, day: '2026-06-29' });
    expect(run).toEqual({ pct: 100, stars: 5, grade: 'S', isNewBest: true });
    expect(stats.totalStars).toBe(5);
    expect(stats.questionsAnswered).toBe(8);
    expect(stats.questionsCorrect).toBe(8);
    expect(stats.runs).toBe(1);
    expect(stats.xp).toBe(xpForRun(8, 5));
    expect(stats.streakCurrent).toBe(1);
  });

  it('accumulates across runs and flags only a genuine new best', () => {
    const first = recordRun(EMPTY_STATS, { correct: 4, total: 8, day: '2026-06-29' });
    expect(first.run.stars).toBe(2);
    expect(first.run.isNewBest).toBe(true);

    const second = recordRun(first.stats, { correct: 2, total: 8, day: '2026-06-29' });
    expect(second.run.isNewBest).toBe(false);
    expect(second.stats.totalStars).toBe(first.stats.totalStars + 1);
    // same day → streak unchanged
    expect(second.stats.streakCurrent).toBe(1);
  });

  it('clamps nonsense input', () => {
    const { run } = recordRun(EMPTY_STATS, { correct: 99, total: 8, day: '2026-06-29' });
    expect(run.pct).toBe(100);
  });

  it('banks a combo score and flags only a genuine new best score', () => {
    const first = recordRun(EMPTY_STATS, { correct: 5, total: 10, day: '2026-06-29', score: 900 });
    expect(first.stats.bestScore).toBe(900);
    expect(first.run.isNewBestScore).toBe(true);

    const lower = recordRun(first.stats, { correct: 5, total: 10, day: '2026-06-29', score: 400 });
    expect(lower.stats.bestScore).toBe(900);
    expect(lower.run.isNewBestScore).toBe(false);

    const higher = recordRun(lower.stats, { correct: 9, total: 10, day: '2026-06-29', score: 2400 });
    expect(higher.stats.bestScore).toBe(2400);
    expect(higher.run.isNewBestScore).toBe(true);
  });

  it('leaves bestScore alone (and unreported) when no score is given', () => {
    const seeded = { ...EMPTY_STATS, bestScore: 700 };
    const { stats, run } = recordRun(seeded, { correct: 1, total: 2, day: '2026-06-29' });
    expect(stats.bestScore).toBe(700);
    expect(run.isNewBestScore).toBeUndefined();
  });

  it('treats a missing bestScore field (older saved blobs) as 0', () => {
    const legacy = { ...EMPTY_STATS } as Partial<typeof EMPTY_STATS>;
    delete legacy.bestScore;
    const { stats, run } = recordRun(legacy as typeof EMPTY_STATS, {
      correct: 3,
      total: 10,
      day: '2026-06-29',
      score: 300,
    });
    expect(stats.bestScore).toBe(300);
    expect(run.isNewBestScore).toBe(true);
  });
});

describe('recordRootLearned', () => {
  it('awards XP and bumps the streak', () => {
    const next = recordRootLearned(EMPTY_STATS, { day: '2026-06-29' });
    expect(next.xp).toBe(XP_PER_ROOT);
    expect(next.streakCurrent).toBe(1);
  });
});

describe('recordDailyHit', () => {
  it('banks play-today without Daily XP or lastDailyDay', () => {
    const atRisk = {
      ...EMPTY_STATS,
      streakCurrent: 7,
      streakLongest: 7,
      lastActiveDay: '2026-08-12',
    };
    const next = recordDailyHit(atRisk, { day: '2026-08-13' });
    expect(next.streakCurrent).toBe(8);
    expect(next.lastActiveDay).toBe('2026-08-13');
    expect(next.xp).toBe(0);
    expect(next.lastDailyDay).toBeNull();
  });

  it('is a no-op on the same day — finish Daily still awards XP once', () => {
    const hit = recordDailyHit(EMPTY_STATS, { day: '2026-08-13' });
    const again = recordDailyHit(hit, { day: '2026-08-13' });
    expect(again.streakCurrent).toBe(1);
    expect(again.lastActiveDay).toBe('2026-08-13');
    const done = recordDailyComplete(again, { day: '2026-08-13' });
    expect(done.xp).toBe(XP_PER_DAILY);
    expect(done.lastDailyDay).toBe('2026-08-13');
    expect(done.streakCurrent).toBe(1);
  });
});

describe('recordDailyComplete', () => {
  it('awards XP, stamps lastDailyDay, and starts a streak', () => {
    const next = recordDailyComplete(EMPTY_STATS, { day: '2026-08-13' });
    expect(next.xp).toBe(XP_PER_DAILY);
    expect(next.lastDailyDay).toBe('2026-08-13');
    expect(next.streakCurrent).toBe(1);
    expect(next.lastActiveDay).toBe('2026-08-13');
  });

  it('is a no-op when the daily was already banked that day', () => {
    const first = recordDailyComplete(EMPTY_STATS, { day: '2026-08-13' });
    const again = recordDailyComplete(first, { day: '2026-08-13' });
    expect(again).toEqual(first);
  });

  it('increments the streak on the next calendar day', () => {
    const first = recordDailyComplete(EMPTY_STATS, { day: '2026-08-13' });
    const next = recordDailyComplete(first, { day: '2026-08-14' });
    expect(next.streakCurrent).toBe(2);
    expect(next.lastDailyDay).toBe('2026-08-14');
    expect(next.xp).toBe(XP_PER_DAILY * 2);
  });
});

function played(partial: Partial<GameStats>): GameStats {
  return { ...EMPTY_STATS, ...partial };
}

describe('mergeGameStats', () => {
  it('keeps the higher XP and best scores without adding the two devices together', () => {
    const phone = played({
      xp: 40,
      totalStars: 6,
      questionsAnswered: 10,
      questionsCorrect: 9,
      bestStars: 4,
      bestPct: 90,
      bestScore: 100,
      runs: 2,
    });
    const tablet = played({
      xp: 25,
      totalStars: 9,
      questionsAnswered: 4,
      questionsCorrect: 4,
      bestStars: 5,
      bestPct: 100,
      bestScore: 400,
      runs: 3,
    });
    const merged = mergeGameStats(phone, tablet);
    expect(merged.xp).toBe(40);
    expect(merged.totalStars).toBe(9);
    expect(merged.questionsAnswered).toBe(10);
    expect(merged.questionsCorrect).toBe(9);
    expect(merged.bestStars).toBe(5);
    expect(merged.bestPct).toBe(100);
    expect(merged.bestScore).toBe(400);
    expect(merged.runs).toBe(3);
    expect(mergeGameStats(tablet, phone)).toEqual(merged);
  });

  it('does not let a higher correct-count exceed the higher question-count', () => {
    const merged = mergeGameStats(
      played({ questionsAnswered: 4, questionsCorrect: 4 }),
      played({ questionsAnswered: 10, questionsCorrect: 2 }),
    );
    expect(merged.questionsAnswered).toBe(10);
    expect(merged.questionsCorrect).toBe(4);
  });

  it('follows the newer streak day and keeps the longest run', () => {
    const older = played({
      streakCurrent: 8,
      streakLongest: 8,
      lastActiveDay: '2026-12-10',
      lastDailyDay: '2026-12-10',
      xp: 80,
    });
    const newer = played({
      streakCurrent: 2,
      streakLongest: 2,
      lastActiveDay: '2026-12-17',
      lastDailyDay: '2026-12-16',
      xp: 20,
    });
    const merged = mergeGameStats(older, newer);
    expect(merged.streakCurrent).toBe(2);
    expect(merged.streakLongest).toBe(8);
    expect(merged.lastActiveDay).toBe('2026-12-17');
    expect(merged.lastDailyDay).toBe('2026-12-16');
    expect(merged.xp).toBe(80);
    expect(mergeGameStats(newer, older)).toEqual(merged);
  });

  it('takes the longer same-day streak and does not double XP', () => {
    const merged = mergeGameStats(
      played({ xp: 30, streakCurrent: 4, streakLongest: 4, lastActiveDay: '2026-12-17' }),
      played({ xp: 30, streakCurrent: 4, streakLongest: 9, lastActiveDay: '2026-12-17' }),
    );
    expect(merged.xp).toBe(30);
    expect(merged.streakCurrent).toBe(4);
    expect(merged.streakLongest).toBe(9);
  });

  it('treats an empty device as the other device’s stats', () => {
    const full = played({ xp: 15, bestScore: 80, streakCurrent: 1, lastActiveDay: '2026-12-01' });
    expect(mergeGameStats(EMPTY_STATS, full)).toEqual(mergeGameStats(full, EMPTY_STATS));
    expect(mergeGameStats(EMPTY_STATS, full).xp).toBe(15);
    expect(isStatsEmpty(EMPTY_STATS)).toBe(true);
    expect(isStatsEmpty(full)).toBe(false);
  });
});
