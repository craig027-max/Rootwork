/**
 * Parent progress report — a printable record of learning already saved
 * on this device. It does not record anything new and does not call the server.
 * A fact with no stored field is left out.
 */
import { ROOTS, TIERS, rootId, type TierNum } from '../data/roots';
import { DAILY_COUNT, localDayKey } from './daily';
import { parseRepeatQuestionKey, type RepeatMissBook } from './repeatMiss';
import type { GameStats } from './stats';

export const REPORT_APP_NAME = 'Wondral Words';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export interface ProgressReportRange {
  /** Inclusive local calendar day, YYYY-MM-DD. */
  start: string;
  /** Inclusive local calendar day, YYYY-MM-DD. */
  end: string;
}

export interface ReportCatalogWord {
  word: string;
  meaning: string;
}

export interface ReportCatalogRoot {
  id: string;
  name: string;
  meaning: string;
  tier: number;
  words: ReportCatalogWord[];
}

export interface ReportCatalogTier {
  tier: number;
  name: string;
  detail: string;
}

export interface ReportCatalog {
  roots: ReportCatalogRoot[];
  tiers: ReportCatalogTier[];
}

export interface ProgressReportSet {
  name: string;
  detail: string;
  status: 'started' | 'mastered';
  learned: number;
  total: number;
  learnedInRange: number;
  /** Mastery day, or the first in-range day a root in this set was learned. */
  date: string;
}

export interface ProgressReportWord {
  id: string;
  word: string;
  meaning: string;
  learnedOn?: string;
  rememberedOn?: string;
  examples: ReportCatalogWord[];
}

export interface ProgressReportPractice {
  id: string;
  word: string;
  meaning?: string;
  question: string;
  misses: number;
}

export interface ProgressReportActivity {
  /** Latest Daily finish, when that saved day falls in the range. */
  dailyFinishedOn?: string;
  /** A saved Daily finish exists, and its day is outside the range. */
  dailyFinishOutsideRange: boolean;
  /** A Daily run in the range that has not been finished. */
  dailyInProgress?: { day: string; answered: number; of: number };
  /** Latest Root Rush whose saved day falls in the range. One run keeps a date. */
  rushRunsInRange?: number;
  rushLastRunOn?: string;
  /** A saved Root Rush day exists, and it is outside the range. */
  rushLastRunOutsideRange: boolean;
  /** Finished Root Rush runs. Each run's date is not saved. */
  rushRunsSaved?: number;
}

export interface ProgressReport {
  appName: string;
  displayName?: string;
  range: ProgressReportRange;
  generatedOn: string;
  sets: ProgressReportSet[];
  words: ProgressReportWord[];
  activity: ProgressReportActivity;
  practice: ProgressReportPractice[];
}

export interface ProgressStamp {
  completedAt?: number;
  reviewedAt?: number;
}

export interface BuildProgressReportInput {
  displayName?: string | null;
  progress: Record<string, ProgressStamp | undefined>;
  stats?: Pick<GameStats, 'runs' | 'lastDailyDay'> | null;
  dailyRun?: { day?: string; qi?: number } | null;
  rushRecap?: { day?: string } | null;
  repeatMiss?: RepeatMissBook | null;
  range: ProgressReportRange;
  generatedOn: Date;
  catalog?: ReportCatalog;
}

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isReportDay(day: string): boolean {
  const match = DAY.exec(day);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const date = Number(match[3]);
  if (month < 1 || month > 12 || date < 1 || date > 31) return false;
  const check = new Date(year, month - 1, date);
  return check.getFullYear() === year && check.getMonth() === month - 1 && check.getDate() === date;
}

/** August 1 of the school year that contains `today`, through that day. */
export function defaultReportRange(today: Date): ProgressReportRange {
  const end = localDayKey(today);
  const startYear = today.getMonth() >= 7 ? today.getFullYear() : today.getFullYear() - 1;
  const start = `${startYear}-08-01`;
  return { start: start <= end ? start : end, end };
}

export function formatReportDate(day: string): string {
  const match = DAY.exec(day);
  if (!match) return day;
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return day;
  return `${month} ${Number(match[3])}, ${match[1]}`;
}

export function reportDayInRange(day: string, range: ProgressReportRange): boolean {
  if (!isReportDay(day) || !isReportDay(range.start) || !isReportDay(range.end)) return false;
  if (range.end < range.start) return false;
  return day >= range.start && day <= range.end;
}

function stampDay(value: unknown): string | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const day = localDayKey(date);
  return isReportDay(day) ? day : null;
}

function clean(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function liveCatalog(): ReportCatalog {
  return {
    tiers: TIERS.map((tier, index) => ({
      tier: (index + 1) as TierNum,
      name: tier.n,
      detail: tier.sub,
    })),
    roots: ROOTS.map((root) => ({
      id: rootId(root),
      name: root.root,
      meaning: clean(root.mean),
      tier: root.t,
      words: root.words
        .map((word) => ({ word: clean(word.w), meaning: clean(word.d) }))
        .filter((word) => word.word),
    })),
  };
}

function earlier(a: string, b: string): string {
  return a < b ? a : b;
}

function later(a: string, b: string): string {
  return a > b ? a : b;
}

function buildSets(
  catalog: ReportCatalog,
  progress: Record<string, ProgressStamp | undefined>,
  range: ProgressReportRange,
): ProgressReportSet[] {
  const sets: ProgressReportSet[] = [];
  for (const tier of catalog.tiers) {
    const roots = catalog.roots.filter((root) => root.tier === tier.tier);
    if (roots.length === 0) continue;
    const learnedDays: string[] = [];
    for (const root of roots) {
      const day = stampDay(progress[root.id]?.completedAt);
      if (day) learnedDays.push(day);
    }
    const inRange = learnedDays.filter((day) => reportDayInRange(day, range));
    const mastered = learnedDays.length === roots.length;
    const masteryDay = mastered ? learnedDays.reduce(later) : null;
    if (mastered && masteryDay && reportDayInRange(masteryDay, range)) {
      sets.push({
        name: tier.name,
        detail: tier.detail,
        status: 'mastered',
        learned: learnedDays.length,
        total: roots.length,
        learnedInRange: inRange.length,
        date: masteryDay,
      });
      continue;
    }
    if (inRange.length === 0) continue;
    sets.push({
      name: tier.name,
      detail: tier.detail,
      status: 'started',
      learned: learnedDays.length,
      total: roots.length,
      learnedInRange: inRange.length,
      date: inRange.reduce(earlier),
    });
  }
  return sets;
}

function buildWords(
  catalog: ReportCatalog,
  progress: Record<string, ProgressStamp | undefined>,
  range: ProgressReportRange,
): ProgressReportWord[] {
  const known = new Set(catalog.roots.map((root) => root.id));
  const words: ProgressReportWord[] = [];
  const push = (id: string, name: string, meaning: string, examples: ReportCatalogWord[]) => {
    const stamp = progress[id];
    const learned = stampDay(stamp?.completedAt);
    const remembered = stampDay(stamp?.reviewedAt);
    const learnedIn = learned != null && reportDayInRange(learned, range);
    const rememberedIn = remembered != null && reportDayInRange(remembered, range);
    if (!learnedIn && !rememberedIn) return;
    words.push({
      id,
      word: name,
      meaning,
      ...(learnedIn && learned ? { learnedOn: learned } : {}),
      ...(rememberedIn && remembered ? { rememberedOn: remembered } : {}),
      examples,
    });
  };

  for (const root of catalog.roots) push(root.id, root.name, root.meaning, root.words);
  const extras = Object.keys(progress)
    .filter((id) => !known.has(id))
    .sort();
  for (const id of extras) push(id, id, '', []);
  return words;
}

function buildActivity(
  stats: Pick<GameStats, 'runs' | 'lastDailyDay'> | null | undefined,
  dailyRun: { day?: string; qi?: number } | null | undefined,
  rushRecap: { day?: string } | null | undefined,
  range: ProgressReportRange,
): ProgressReportActivity {
  const activity: ProgressReportActivity = {
    dailyFinishOutsideRange: false,
    rushLastRunOutsideRange: false,
  };
  const lastDaily = stats?.lastDailyDay;
  if (typeof lastDaily === 'string' && isReportDay(lastDaily)) {
    if (reportDayInRange(lastDaily, range)) activity.dailyFinishedOn = lastDaily;
    else activity.dailyFinishOutsideRange = true;
  }
  const runDay = dailyRun?.day;
  const answered = dailyRun?.qi;
  if (
    typeof runDay === 'string' &&
    isReportDay(runDay) &&
    reportDayInRange(runDay, range) &&
    typeof answered === 'number' &&
    Number.isInteger(answered) &&
    answered > 0 &&
    answered < DAILY_COUNT &&
    runDay !== lastDaily
  ) {
    activity.dailyInProgress = { day: runDay, answered, of: DAILY_COUNT };
  }
  const rushDay = rushRecap?.day;
  if (typeof rushDay === 'string' && isReportDay(rushDay)) {
    if (reportDayInRange(rushDay, range)) {
      activity.rushLastRunOn = rushDay;
      activity.rushRunsInRange = 1;
    } else {
      activity.rushLastRunOutsideRange = true;
    }
  }
  const runs = stats?.runs;
  if (typeof runs === 'number' && Number.isFinite(runs) && runs > 0) {
    activity.rushRunsSaved = Math.min(1_000_000, Math.round(runs));
  }
  return activity;
}

export function progressReportActivityLines(activity: ProgressReportActivity): string[] {
  const lines: string[] = [];
  if (activity.dailyFinishedOn) {
    lines.push(
      `Daily Challenge finished: 1. Latest saved date: ${formatReportDate(activity.dailyFinishedOn)}. Earlier finish dates are not saved on this device.`,
    );
  } else if (activity.dailyFinishOutsideRange && !activity.dailyInProgress) {
    lines.push(
      'No Daily Challenge finish date falls in this range. Only the latest finish date is saved on this device.',
    );
  } else if (!activity.dailyInProgress) {
    lines.push('No Daily Challenge is saved on this device.');
  }
  if (activity.dailyInProgress) {
    const run = activity.dailyInProgress;
    lines.push(
      `Daily Challenge in progress: ${run.answered} of ${run.of} answered on ${formatReportDate(run.day)}.`,
    );
  }
  if (activity.rushRunsInRange && activity.rushLastRunOn) {
    lines.push(
      `Root Rush runs with a saved date in this range: ${activity.rushRunsInRange}. Last run: ${formatReportDate(activity.rushLastRunOn)}.`,
    );
  } else if (activity.rushLastRunOutsideRange) {
    lines.push(
      'No Root Rush date falls in this range. Only the latest run date is saved on this device.',
    );
  }
  if (activity.rushRunsSaved) {
    lines.push(
      `Root Rush runs finished: ${activity.rushRunsSaved}. Dates for each run are not saved on this device.`,
    );
  } else if (!activity.rushRunsInRange) {
    lines.push('No Root Rush run is saved on this device.');
  }
  return lines;
}

function buildPractice(
  catalog: ReportCatalog,
  book: RepeatMissBook | null | undefined,
): ProgressReportPractice[] {
  const counts = book?.counts ?? {};
  const byId = new Map(catalog.roots.map((root) => [root.id, root]));
  const rows: ProgressReportPractice[] = [];
  for (const [key, raw] of Object.entries(counts)) {
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 1) continue;
    const misses = Math.min(99, Math.floor(raw));
    const parsed = parseRepeatQuestionKey(key);
    const root = parsed ? byId.get(parsed.rootId) : undefined;
    const question = parsed?.ask || key;
    rows.push({
      id: key,
      word: root?.name || parsed?.rootId || question,
      ...(root?.meaning ? { meaning: root.meaning } : {}),
      question,
      misses,
    });
  }
  rows.sort((a, b) => b.misses - a.misses || a.word.localeCompare(b.word) || a.question.localeCompare(b.question));
  return rows;
}

export function buildProgressReport(input: BuildProgressReportInput): ProgressReport {
  const catalog = input.catalog ?? liveCatalog();
  const generated = localDayKey(input.generatedOn);
  const name = clean(input.displayName ?? '');
  return {
    appName: REPORT_APP_NAME,
    ...(name ? { displayName: name } : {}),
    range: input.range,
    generatedOn: isReportDay(generated) ? generated : '',
    sets: buildSets(catalog, input.progress, input.range),
    words: buildWords(catalog, input.progress, input.range),
    activity: buildActivity(input.stats, input.dailyRun, input.rushRecap, input.range),
    practice: buildPractice(catalog, input.repeatMiss),
  };
}
