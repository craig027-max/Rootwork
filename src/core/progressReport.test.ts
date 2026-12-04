import { describe, expect, it } from 'vitest';
import { EMPTY_STATS } from './stats';
import { repeatQuestionKey } from './repeatMiss';
import {
  buildProgressReport,
  defaultReportRange,
  formatReportDate,
  progressReportActivityLines,
  REPORT_APP_NAME,
  type ReportCatalog,
} from './progressReport';

const range = { start: '2026-08-01', end: '2026-12-04' };
const generatedOn = new Date(2026, 11, 4, 9, 0, 0);

const catalog: ReportCatalog = {
  tiers: [
    { tier: 1, name: 'Starter', detail: 'Everyday roots' },
    { tier: 2, name: 'Builder', detail: 'Next roots' },
  ],
  roots: [
    {
      id: 'bio',
      name: 'Bio',
      meaning: 'life',
      tier: 1,
      words: [{ word: 'Biology', meaning: 'The science of living things.' }],
    },
    { id: 'geo', name: 'Geo', meaning: 'earth', tier: 1, words: [] },
    {
      id: 'port',
      name: 'Port',
      meaning: 'carry',
      tier: 2,
      words: [{ word: 'Portable', meaning: 'Easy to carry.' }],
    },
  ],
};

function at(day: string, hour = 15): number {
  const [year, month, date] = day.split('-').map(Number) as [number, number, number];
  return new Date(year, month - 1, date, hour).getTime();
}

function report(
  progress: Parameters<typeof buildProgressReport>[0]['progress'],
  extra: Partial<Parameters<typeof buildProgressReport>[0]> = {},
) {
  return buildProgressReport({
    displayName: 'Sam',
    progress,
    stats: { ...EMPTY_STATS },
    range,
    generatedOn,
    catalog,
    ...extra,
  });
}

describe('progress report dates', () => {
  it('defaults to August 1 of the school year through today', () => {
    expect(defaultReportRange(new Date(2026, 11, 4))).toEqual({
      start: '2026-08-01',
      end: '2026-12-04',
    });
    expect(defaultReportRange(new Date(2026, 7, 1))).toEqual({
      start: '2026-08-01',
      end: '2026-08-01',
    });
    expect(defaultReportRange(new Date(2026, 6, 4))).toEqual({
      start: '2025-08-01',
      end: '2026-07-04',
    });
    expect(formatReportDate('2026-08-01')).toBe('August 1, 2026');
  });
});

describe('progress report data', () => {
  it('names the app, the stored student, and the day the report was made', () => {
    const row = report({});
    expect(row.appName).toBe(REPORT_APP_NAME);
    expect(row.appName).toBe('Wondral Words');
    expect(row.displayName).toBe('Sam');
    expect(row.generatedOn).toBe('2026-12-04');
    expect(row.range).toEqual(range);
    expect(report({}, { displayName: '  ' }).displayName).toBeUndefined();
    expect(report({}, { displayName: null }).displayName).toBeUndefined();
  });

  it('lists a root learned in range with its meaning, date, and school words', () => {
    const row = report({ bio: { completedAt: at('2026-09-02') } });
    expect(row.words).toEqual([
      {
        id: 'bio',
        word: 'Bio',
        meaning: 'life',
        learnedOn: '2026-09-02',
        examples: [{ word: 'Biology', meaning: 'The science of living things.' }],
      },
    ]);
    expect(row.sets).toEqual([
      {
        name: 'Starter',
        detail: 'Everyday roots',
        status: 'started',
        learned: 1,
        total: 2,
        learnedInRange: 1,
        date: '2026-09-02',
      },
    ]);
  });

  it('leaves out a root learned outside the range', () => {
    const row = report({ bio: { completedAt: at('2026-07-01') } });
    expect(row.words).toEqual([]);
    expect(row.sets).toEqual([]);
  });

  it('keeps a remembered root when the learn date is outside the range', () => {
    const row = report({
      bio: { completedAt: at('2026-07-01'), reviewedAt: at('2026-09-10') },
    });
    expect(row.words).toEqual([
      {
        id: 'bio',
        word: 'Bio',
        meaning: 'life',
        rememberedOn: '2026-09-10',
        examples: [{ word: 'Biology', meaning: 'The science of living things.' }],
      },
    ]);
    expect(row.words[0]?.learnedOn).toBeUndefined();
    expect(row.sets).toEqual([]);
  });

  it('shows both dates when the root was learned and remembered in range', () => {
    const row = report({
      bio: { completedAt: at('2026-09-02'), reviewedAt: at('2026-09-10') },
    });
    expect(row.words[0]).toMatchObject({ learnedOn: '2026-09-02', rememberedOn: '2026-09-10' });
  });

  it('ignores a stamp that has no saved time', () => {
    const row = report({
      bio: {},
      geo: { completedAt: Number.NaN },
      port: { reviewedAt: '2026-09-02' as unknown as number },
    });
    expect(row.words).toEqual([]);
    expect(row.sets).toEqual([]);
  });

  it('marks a set mastered on the day the last root was learned', () => {
    const row = report({
      bio: { completedAt: at('2026-07-15') },
      geo: { completedAt: at('2026-09-20') },
    });
    expect(row.sets).toEqual([
      {
        name: 'Starter',
        detail: 'Everyday roots',
        status: 'mastered',
        learned: 2,
        total: 2,
        learnedInRange: 1,
        date: '2026-09-20',
      },
    ]);
  });

  it('counts an earlier root toward a set that is still in progress', () => {
    const wider: ReportCatalog = {
      ...catalog,
      roots: [...catalog.roots, { id: 'aqua', name: 'Aqua', meaning: 'water', tier: 1, words: [] }],
    };
    const row = report(
      {
        bio: { completedAt: at('2026-07-01') },
        geo: { completedAt: at('2026-09-04') },
      },
      { catalog: wider },
    );
    expect(row.sets[0]).toMatchObject({
      status: 'started',
      learned: 2,
      total: 3,
      learnedInRange: 1,
      date: '2026-09-04',
    });
  });

  it('uses the live curriculum when no catalog is passed', () => {
    const row = buildProgressReport({
      displayName: 'Ada',
      progress: { bio: { completedAt: at('2026-09-02') } },
      range,
      generatedOn,
    });
    expect(row.displayName).toBe('Ada');
    const bio = row.words.find((word) => word.id === 'bio');
    expect(bio?.meaning).toBe('life');
    expect(bio?.examples).toContainEqual({
      word: 'Biology',
      meaning: 'The science of living things — how they grow, eat, and survive.',
    });
    expect(row.sets.find((set) => set.name === 'Starter')).toMatchObject({ status: 'started', learned: 1 });
    expect(row.sets.find((set) => set.name === 'Builder')).toBeUndefined();
  });

  it('lists an unknown saved id without inventing a meaning', () => {
    const row = report({ 'not-a-root': { completedAt: at('2026-09-02') } });
    expect(row.words).toEqual([
      { id: 'not-a-root', word: 'not-a-root', meaning: '', learnedOn: '2026-09-02', examples: [] },
    ]);
  });

  it('drops dated rows when the range is backwards and still keeps undated facts', () => {
    const row = report(
      { bio: { completedAt: at('2026-09-02') } },
      {
        range: { start: '2026-12-04', end: '2026-08-01' },
        stats: { ...EMPTY_STATS, runs: 4, lastDailyDay: '2026-09-03' },
        repeatMiss: { counts: { [repeatQuestionKey({ rootId: 'bio', kind: 'mean', ask: 'Bio means…' })]: 2 } },
      },
    );
    expect(row.words).toEqual([]);
    expect(row.sets).toEqual([]);
    expect(row.activity.dailyFinishedOn).toBeUndefined();
    expect(row.activity.rushRunsSaved).toBe(4);
    expect(row.practice).toEqual([
      { id: expect.any(String), word: 'Bio', meaning: 'life', question: 'Bio means…', misses: 2 },
    ]);
  });

  it('counts a Daily finish and an unfinished Daily only from saved days in range', () => {
    const finished = report(
      {},
      { stats: { ...EMPTY_STATS, lastDailyDay: '2026-09-03' }, dailyRun: { day: '2026-09-03', qi: 5 } },
    );
    expect(finished.activity.dailyFinishedOn).toBe('2026-09-03');
    expect(finished.activity.dailyInProgress).toBeUndefined();
    expect(progressReportActivityLines(finished.activity)[0]).toBe(
      'Daily Challenge finished: 1. Latest saved date: September 3, 2026. Earlier finish dates are not saved on this device.',
    );

    const outside = report({}, { stats: { ...EMPTY_STATS, lastDailyDay: '2026-07-02' } });
    expect(outside.activity.dailyFinishedOn).toBeUndefined();
    expect(outside.activity.dailyFinishOutsideRange).toBe(true);
    expect(progressReportActivityLines(outside.activity)).toContain(
      'No Daily Challenge finish date falls in this range. Only the latest finish date is saved on this device.',
    );

    const mid = report({}, { dailyRun: { day: '2026-12-04', qi: 2 } });
    expect(mid.activity.dailyInProgress).toEqual({ day: '2026-12-04', answered: 2, of: 5 });
    expect(progressReportActivityLines(mid.activity)).toContain(
      'Daily Challenge in progress: 2 of 5 answered on December 4, 2026.',
    );

    const fresh = report({}, { dailyRun: { day: '2026-12-04', qi: 0 } });
    expect(fresh.activity.dailyInProgress).toBeUndefined();
    expect(progressReportActivityLines(fresh.activity)).toContain('No Daily Challenge is saved on this device.');
  });

  it('counts Root Rush from the saved total and the one dated run', () => {
    const inRange = report(
      {},
      { stats: { ...EMPTY_STATS, runs: 14 }, rushRecap: { day: '2026-12-03' } },
    );
    expect(inRange.activity.rushRunsSaved).toBe(14);
    expect(inRange.activity.rushRunsInRange).toBe(1);
    expect(inRange.activity.rushLastRunOn).toBe('2026-12-03');
    const lines = progressReportActivityLines(inRange.activity);
    expect(lines).toContain(
      'Root Rush runs with a saved date in this range: 1. Last run: December 3, 2026.',
    );
    expect(lines).toContain(
      'Root Rush runs finished: 14. Dates for each run are not saved on this device.',
    );

    const outside = report({}, { stats: { ...EMPTY_STATS, runs: 14 }, rushRecap: { day: '2026-07-01' } });
    expect(outside.activity.rushRunsInRange).toBeUndefined();
    expect(progressReportActivityLines(outside.activity)).toContain(
      'No Root Rush date falls in this range. Only the latest run date is saved on this device.',
    );

    const none = report({});
    expect(none.activity.rushRunsSaved).toBeUndefined();
    expect(progressReportActivityLines(none.activity)).toContain('No Root Rush run is saved on this device.');
  });

  it('lists repeat-miss questions that still need practice, with the saved count', () => {
    const bio = repeatQuestionKey({ rootId: 'bio', kind: 'mean', ask: 'Bio means…' });
    const geo = repeatQuestionKey({ rootId: 'geo', kind: 'word', ask: 'Which word uses geo?' });
    const row = report(
      {},
      {
        repeatMiss: {
          counts: {
            [bio]: 3,
            [geo]: 1,
            junk: 2,
            gone: 0,
          },
        },
      },
    );
    expect(row.practice).toEqual([
      { id: bio, word: 'Bio', meaning: 'life', question: 'Bio means…', misses: 3 },
      { id: 'junk', word: 'junk', question: 'junk', misses: 2 },
      { id: geo, word: 'Geo', meaning: 'earth', question: 'Which word uses geo?', misses: 1 },
    ]);
  });
});
