/**
 * Daily Challenge — five openable roots, fresh each local calendar day.
 *
 * Pure and Date-injectable so tests can lock the deal without I/O. The store
 * persists completion via `lastDailyDay` on GameStats (local-first, like
 * progress); entitlement filtering happens at the call site with
 * `isRootOpenable`, so free learners only ever see Tier 1.
 *
 * Mid-run resume (`DailyRun`) is also local-first. A kid who banks two of
 * five, then taps Home, must land back on question 3 — not a Start-daily
 * dump — and Home names that question (Photograph, -graph, or Chron ·
 * time), not the already-got first three and not a new coin-flip. A correct tap holds the meaning until Next (same spirit as
 * Hear / Yes / Remember), then peeks the next root so Next is not a dump
 * onto an unnamed card. Photo cannot slam over Bio. An owned hit is
 * today's Remember; the first hit banks the play-today streak. Last hold
 * peeks Continue · next learn — or Keep going when today's learn is
 * already done. Same next the done overlay already names.
 * Boot Continue prefers that live mid-run over the next learn, so a
 * returning kid lands on Chron — not a Geo dump.
 * After the five are banked, Home / overlay / menu recap that done set —
 * "Today's five are done" — not a fresh-start pitch over Chron. Recap
 * chips Remember owned roots and Meet unowned ones. Fat Continue /
 * Keep going / Rush taps stay where #68 put them. After Daily + a
 * learn, an owned Rush miss makes Remember the done hero — Play
 * again / Keep going must not sit over Geo. Rush start now matches
 * that same fat tap. Last hold peeks Remember when that miss is the
 * done hero — Keep going must not sit over Geo there either.
 * Daily done overlay / Home Daily lead now match that same name —
 * Done for today / Streak banked must not sit over Geo. Home
 * Daily now matches that same chrome — Daily / DONE / Done for
 * today / the 🔥 streak must not sit over Geo. Boot Continue /
 * the Home HERE tile now match — Continue {learn} must not sit
 * over Geo. Progress chrome + the Remember visit now match —
 * Jump back in / Tap continue / You already own must not sit
 * over Geo. Complete Starter now matches — every root owned /
 * Remember Bio / Your progress must not sit over Geo. Later
 * progress now matches — Play Bene / Your progress / Ask a
 * grown-up must not sit over Geo. Progress peek chips now
 * match — Play Bene / Remember Bio / a fake ✓ must not sit
 * over Geo. Browse / All Roots now matches — 183 roots /
 * Bio ✓ first must not sit over Geo. Deck strip / nav now
 * matches — Starter / Card 02 / 183 must not sit over Geo.
 * Browse sections now match — Tier 1 — Starter must not sit
 * over Geo. Deck card / Prev now match — prove you know it /
 * Geo · ? / Prev → Bio must not sit over Geo. Home list
 * row titles now match — Tier 1 · Starter must not sit
 * over Geo when the sub already says Missed · remember.
 * Rush / Daily list titles now match — Root Rush /
 * Daily Challenge must not sit over Geo. Daily peek
 * chips now match — today's five ✓ / Chron / Photo /
 * Aqua must not sit over Geo under a Remember title.
 * Rush peek chips now match — last-run Photo ✓ /
 * Bio ✓ must not sit over Geo under that same title.
 * Overlay eyebrows now match — Root Rush /
 * Daily Challenge / Starter / Choose your level
 * must not sit over Geo. Home list hints / detail
 * scene now match — tap again to start / Geo ·
 * earth / Choose what to play must not sit over
 * Geo under that same Remember heading. Overlay
 * close now matches — Close quiz / Close daily
 * must not sit over Geo under that same heading.
 * Daily Home ghost now matches — Home must not
 * sit over Geo under that same heading.
 * Rush / Deck Home now matches — Home → must
 * not sit over Geo under that same heading.
 * The five-are-done recap stays once the miss is Remembered.
 */

import type { Root } from '../data/roots';
import { endedStreakPhrase, liveStreakCount, streakHold } from './stats';

export const DAILY_COUNT = 5;

/** Home Daily tile peeks this many of today's deal — the challenge stays five. */
export const DAILY_TILE_PREVIEW_COUNT = 3;

/** Name + one-line meaning for the Home Daily tile (first N of today's pick). */
export interface DailyTileLine {
  root: string;
  mean: string;
  /**
   * The thing that question asked, when it is not the root name.
   * Biology over Bio. Absent on a meaning beat and on a slot with no chip.
   */
  asked?: string;
}

/**
 * Preview today's Daily on Home: the first three of the real pick, in play
 * order. Does not shrink the challenge — `pickDailyRoots` still deals five.
 * Mid-run Home uses `dailyResumePreview` so already-got roots are not
 * teased as if they are still coming.
 */
export function dailyTilePreview(
  deal: readonly { root: string; mean: string }[],
  count: number = DAILY_TILE_PREVIEW_COUNT,
): DailyTileLine[] {
  if (deal.length === 0 || count <= 0) return [];
  return deal.slice(0, Math.min(count, deal.length)).map((r) => ({
    root: r.root,
    mean: r.mean,
  }));
}

/**
 * Mid-run Daily peek: remaining roots starting at the next unanswered
 * index — same honesty as a tier tile peeking Geo after Bio is owned.
 * Fresh start (`from` 0) and junk indexes fall back to the first-three
 * teaser. A finished index peeks nothing.
 */
export function dailyResumePreview(
  deal: readonly { root: string; mean: string }[],
  from: number,
  count: number = DAILY_TILE_PREVIEW_COUNT,
): DailyTileLine[] {
  if (!Number.isInteger(from) || from < 1) return dailyTilePreview(deal, count);
  if (from >= deal.length) return [];
  return dailyTilePreview(deal.slice(from), count);
}

/**
 * Today's stored result chips. Another day or another kid must not rename
 * this deal — Home falls back to the root names.
 */
export function liveDailyAsked(
  run: DailyRun | null | undefined,
  day: string,
  studentId: string | null,
): (DailyAskedChip | null)[] | undefined {
  if (!run || run.day !== day) return undefined;
  if ((run.studentId ?? null) !== (studentId ?? null)) return undefined;
  return run.asked;
}

/** Bold name on a Home Daily line — the asked thing, else the catalog root. */
export function dailyPeekName(line: { root: string; asked?: string }): string {
  const asked = line.asked?.replace(/\s+/g, ' ').trim();
  if (asked) return asked;
  return line.root.replace(/\s+/g, ' ').trim();
}

/**
 * Home Daily peek after the result list learned the question. A chip pinned
 * to Bio names Biography and its gloss. A meaning beat (title is the root)
 * and a missing chip stay Bio / life. Match on the root name so a later
 * deal cannot move Biography onto Photo.
 */
export function applyDailyAskedPreview<T extends { root: string; mean: string }>(
  lines: readonly T[],
  asked: readonly (DailyAskedChip | null)[] | null | undefined,
): (T & { asked?: string })[] {
  return lines.map((line) => {
    const chip = asked?.find((item) => item?.root === line.root);
    const title = chip?.title.replace(/\s+/g, ' ').trim() ?? '';
    const sub = chip?.sub.replace(/\s+/g, ' ').trim() ?? '';
    if (!title || title.toLowerCase() === line.root.toLowerCase()) return { ...line };
    return { ...line, mean: sub || line.mean, asked: title };
  });
}

/** Today-row / done names — Biography when that question asked it, else the root. */
export function dailyAskedRecapNames(
  deal: readonly { root: string }[],
  asked: readonly (DailyAskedChip | null)[] | null | undefined,
): string[] {
  return applyDailyAskedPreview(
    deal.map((item) => ({ root: item.root, mean: '' })),
    asked,
  ).map((line) => dailyPeekName(line));
}

/** Next unanswered Daily root when a mid-run is live. */
export function dailyNextRoot<T>(
  deal: readonly T[],
  resumeQi: number | null | undefined,
): T | undefined {
  if (resumeQi == null || !Number.isInteger(resumeQi) || resumeQi < 1) return undefined;
  if (resumeQi >= deal.length) return undefined;
  return deal[resumeQi];
}

/** Local calendar day as YYYY-MM-DD (the same key the streak logic uses). */
export function localDayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Seed string for a learner's daily deal (day + student namespace). */
export function dailySeed(day: string, studentId: string | null): string {
  return `${day}:${studentId ?? 'anon'}`;
}

/** Deterministic 32-bit hash (cyrb53-ish, truncated) for a seed string. */
export function hashSeed(s: string): number {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

/** Mulberry32 — a tiny seeded PRNG in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates shuffle using an injected RNG (defaults to Math.random). */
export function shuffleWith<T>(arr: readonly T[], rng: () => number = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = a[i]!;
    a[i] = a[j]!;
    a[j] = tmp;
  }
  return a;
}

/**
 * Pick today's roots from an already-filtered pool (openable roots only).
 * Same seed → same deal; order is the play order.
 */
export function pickDailyRoots(
  pool: readonly Root[],
  seed: string,
  count: number = DAILY_COUNT,
): Root[] {
  if (pool.length === 0 || count <= 0) return [];
  const rng = mulberry32(hashSeed(seed));
  return shuffleWith(pool, rng).slice(0, Math.min(count, pool.length));
}

/** One Daily result chip — the thing that question asked, pinned to its root. */
export interface DailyAskedChip {
  /** Catalog root name (`Bio`), so a later deal cannot move the chip. */
  root: string;
  title: string;
  sub: string;
}

/**
 * The unanswered Daily question, without the answer tile.
 * Photograph / -graph / the pieces — a meaning beat is just the root.
 */
export interface DailyPending {
  kind: 'mean' | 'word' | 'gloss' | 'part' | 'build';
  word?: string;
  part?: string;
  split?: string;
}

/** In-progress Daily — next unanswered index, namespaced per learner + day.
 *  `asked` is the result list (Biography, not Bio / life). A finished day
 *  keeps those chips with `qi` at the end so it cannot resume.
 *  `pending` is the question Continue will open, so Home can name it
 *  and a later visit cannot deal a different one. */
export interface DailyRun {
  day: string;
  studentId: string | null;
  /** Next unanswered root (0-based). 0 is a fresh start, not a resume. */
  qi: number;
  /** Index-aligned with today's deal. Null slots fall back to the root. */
  asked?: (DailyAskedChip | null)[];
  /** Question at `qi`. Absent on an older save — the visit deals one and keeps it. */
  pending?: DailyPending;
}

const ASKED_TITLE_MAX = 80;
const ASKED_SUB_MAX = 160;
const ASKED_SLOTS_MAX = 8;
const PENDING_WORD_MAX = 80;
const PENDING_PART_MAX = 40;
const PENDING_SPLIT_MAX = 180;

const PENDING_KINDS = new Set<DailyPending['kind']>(['mean', 'word', 'gloss', 'part', 'build']);

/** Keep a stored question, or drop it. The resume index stays either way. */
export function parseDailyPending(raw: unknown): DailyPending | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const o = raw as Record<string, unknown>;
  if (typeof o.kind !== 'string' || !PENDING_KINDS.has(o.kind as DailyPending['kind'])) {
    return undefined;
  }
  const kind = o.kind as DailyPending['kind'];
  const word = typeof o.word === 'string' ? cleanAskedText(o.word, PENDING_WORD_MAX) : '';
  const part = typeof o.part === 'string' ? cleanAskedText(o.part, PENDING_PART_MAX) : '';
  const split = typeof o.split === 'string' ? cleanAskedText(o.split, PENDING_SPLIT_MAX) : '';
  if ((kind === 'gloss' || kind === 'word') && !word) return undefined;
  if (kind === 'part' && !part) return undefined;
  if (kind === 'build' && !word && !split) return undefined;
  const pending: DailyPending = { kind };
  if (word) pending.word = word;
  if (part) pending.part = part;
  if (split) pending.split = split;
  return pending;
}

/** The question on screen, minus the answer tile. Null when there is no beat. */
export function pendingFromBeat(
  beat: { kind?: string; word?: string; part?: string; split?: string } | null | undefined,
): DailyPending | null {
  if (!beat?.kind) return null;
  return parseDailyPending(beat) ?? null;
}

export function sameDailyPending(
  a: DailyPending | null | undefined,
  b: DailyPending | null | undefined,
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.kind === b.kind && (a.word ?? '') === (b.word ?? '') && (a.part ?? '') === (b.part ?? '') && (a.split ?? '') === (b.split ?? '');
}

/** Today's unanswered question for this learner. Another day or kid stays unset. */
export function liveDailyPending(
  run: DailyRun | null | undefined,
  day: string,
  studentId: string | null,
): DailyPending | null {
  if (!run || run.day !== day) return null;
  if ((run.studentId ?? null) !== (studentId ?? null)) return null;
  return run.pending ?? null;
}

function cleanAskedText(raw: string, max: number): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, max);
}

function parseAskedChip(item: unknown): DailyAskedChip | null {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
  const o = item as Record<string, unknown>;
  if (typeof o.root !== 'string' || typeof o.title !== 'string') return null;
  const root = cleanAskedText(o.root, 40);
  const title = cleanAskedText(o.title, ASKED_TITLE_MAX);
  if (!root || !title) return null;
  const sub = typeof o.sub === 'string' ? cleanAskedText(o.sub, ASKED_SUB_MAX) : '';
  return { root, title, sub };
}

/** Keep a stored asked list, or drop it. One bad slot becomes null — the resume index stays. */
export function normalizeDailyAsked(raw: unknown): (DailyAskedChip | null)[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const out = raw.slice(0, ASKED_SLOTS_MAX).map(parseAskedChip);
  if (!out.some((chip) => chip)) return undefined;
  return out;
}

/**
 * Stamp the chip for the question they just saw. Earlier chips stay.
 * Used when banking a mid-run and when the result list renders.
 */
export function stampDailyAsked(
  prev: readonly (DailyAskedChip | null)[] | null | undefined,
  index: number,
  chip: DailyAskedChip,
  length: number,
): (DailyAskedChip | null)[] {
  const n = Math.max(0, Math.min(length, ASKED_SLOTS_MAX));
  const copy: (DailyAskedChip | null)[] = Array.from({ length: n }, (_, i) => {
    const item = prev?.[i];
    return item?.root && item.title
      ? { root: item.root, title: item.title, sub: item.sub }
      : null;
  });
  const root = cleanAskedText(chip.root, 40);
  const title = cleanAskedText(chip.title, ASKED_TITLE_MAX);
  if (index >= 0 && index < n && root && title) {
    copy[index] = { root, title, sub: cleanAskedText(chip.sub, ASKED_SUB_MAX) };
  }
  return copy;
}

/**
 * Result chips for this visit. A mid-run keeps chips already answered and
 * puts the question on screen at `resumeAt`. A finished day keeps the
 * whole list. A fresh start is empty.
 */
export function layoutDailyAsked(
  length: number,
  opts: {
    saved?: readonly (DailyAskedChip | null)[] | null;
    resumeAt?: number | null;
    current?: DailyAskedChip | null;
    done?: boolean;
  } = {},
): (DailyAskedChip | null)[] {
  const n = Math.max(0, Math.min(length, ASKED_SLOTS_MAX));
  const slots: (DailyAskedChip | null)[] = Array.from({ length: n }, () => null);
  const saved = opts.saved;
  const resumeAt = opts.resumeAt;
  if (resumeAt != null && Number.isInteger(resumeAt)) {
    for (let i = 0; i < resumeAt && i < n; i++) {
      const chip = saved?.[i];
      if (chip?.root && chip.title) slots[i] = { root: chip.root, title: chip.title, sub: chip.sub };
    }
    const currentRoot = opts.current ? cleanAskedText(opts.current.root, 40) : '';
    const currentTitle = opts.current ? cleanAskedText(opts.current.title, ASKED_TITLE_MAX) : '';
    if (opts.current && currentRoot && currentTitle && resumeAt >= 0 && resumeAt < n) {
      slots[resumeAt] = {
        root: currentRoot,
        title: currentTitle,
        sub: cleanAskedText(opts.current.sub, ASKED_SUB_MAX),
      };
    }
    return slots;
  }
  if (opts.done && saved) {
    for (let i = 0; i < n; i++) {
      const chip = saved[i];
      if (chip?.root && chip.title) slots[i] = { root: chip.root, title: chip.title, sub: chip.sub };
    }
  }
  return slots;
}

/** Coerce a stored blob into a DailyRun, or drop junk. */
export function parseDailyRun(raw: unknown): DailyRun | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.day)) return null;
  if (o.studentId != null && typeof o.studentId !== 'string') return null;
  if (typeof o.qi !== 'number' || !Number.isInteger(o.qi) || o.qi < 0) return null;
  const asked = normalizeDailyAsked(o.asked);
  const pending = parseDailyPending(o.pending);
  const run: DailyRun = { day: o.day, studentId: o.studentId ?? null, qi: o.qi };
  if (asked) run.asked = asked;
  if (pending) run.pending = pending;
  return run;
}

/**
 * Next unanswered index if this saved run is still today's and they have
 * already banked at least one root. Yesterday, another kid, qi 0, or a
 * finished index must not pretend to be a resume.
 */
export function resumeDailyQi(
  run: DailyRun | null | undefined,
  day: string,
  studentId: string | null,
  total: number,
): number | null {
  if (!run || total <= 0) return null;
  if (run.day !== day) return null;
  if ((run.studentId ?? null) !== (studentId ?? null)) return null;
  if (!Number.isInteger(run.qi) || run.qi < 1 || run.qi >= total) return null;
  return run.qi;
}

/**
 * Live mid-run index for Home / Rush / Daily / boot. A finished Daily
 * (lastDailyDay is today) must not keep peeking Continue Daily.
 */
export function liveDailyResumeQi(
  run: DailyRun | null | undefined,
  day: string,
  studentId: string | null,
  total: number,
  lastDailyDay: string | null | undefined,
): number | null {
  if (lastDailyDay === day) return null;
  return resumeDailyQi(run, day, studentId, total);
}

/** Where a returning kid should land — Daily mid-run wins over the next learn. */
export type BootResume =
  | { kind: 'daily' }
  | { kind: 'learn'; rootId: string }
  | { kind: 'remember'; rootId: string }
  | { kind: 'home' };

/**
 * Most recently completed root on `day`. Same stamp Home uses for Learned
 * {root} — boot must not invent a learn-today that Today would not name.
 */
export function latestCompletedRootIdOnDay(
  progress: Record<string, { completedAt?: number }>,
  day: string,
): string | null {
  let best: { id: string; at: number } | null = null;
  for (const [id, rec] of Object.entries(progress)) {
    const at = rec?.completedAt;
    if (typeof at !== 'number' || !Number.isFinite(at)) continue;
    if (localDayKey(new Date(at)) !== day) continue;
    if (!best || at > best.at) best = { id, at };
  }
  return best?.id ?? null;
}

/**
 * Boot Continue. A live Daily mid-run is the same hero Rush / Home already
 * name — do not dump them onto Geo while Chron is still waiting.
 * After Daily + a learn, an owned Rush miss is Remember — do not dump
 * them onto Continue {learn} over Geo. Unfinished Continue {learn}
 * stays first. Fresh / finished / junk indexes fall through to the
 * next learn, then Home.
 */
export function resolveBootResume(opts: {
  dailyResumeQi?: number | null;
  dailyTotal?: number;
  nextRootId: string | null;
  rememberMissId?: string | null;
  dailyDone?: boolean;
  learnedToday?: boolean;
}): BootResume {
  const total = opts.dailyTotal && opts.dailyTotal > 0 ? opts.dailyTotal : 5;
  const qi = opts.dailyResumeQi;
  if (typeof qi === 'number' && Number.isInteger(qi) && qi >= 1 && qi < total) {
    return { kind: 'daily' };
  }
  const missId = opts.rememberMissId?.replace(/\s+/g, ' ').trim();
  const pathClear = Boolean(opts.dailyDone) && (Boolean(opts.learnedToday) || !opts.nextRootId);
  if (missId && pathClear) return { kind: 'remember', rootId: missId };
  if (opts.nextRootId) return { kind: 'learn', rootId: opts.nextRootId };
  return { kind: 'home' };
}

/** Checklist / tile copy: how many they have already got right. */
export function dailyProgressLabel(answered: number, total: number): string {
  return `Daily · ${answered} of ${total}`;
}

/**
 * Today-row mid-run: keep the count, then name the next root + meaning.
 * Fat Continue / Keep going taps stay elsewhere — this is the Daily path.
 */
export function dailyNextRowLabel(opts: {
  answered: number;
  total: number;
  nextName?: string;
  nextMean?: string;
}): string {
  const count = dailyProgressLabel(opts.answered, opts.total);
  const name = opts.nextName?.replace(/\s+/g, ' ').trim();
  if (!name) return count;
  const mean = opts.nextMean?.replace(/\s+/g, ' ').trim();
  return mean ? `${count} · ${name} · ${mean}` : `${count} · ${name}`;
}

/** Menu-row mid-run: same "Next · {root}" language as an in-progress tier. */
export function dailyNextSub(nextName: string): string {
  return `Next · ${nextName.replace(/\s+/g, ' ').trim()}`;
}

/**
 * Menu sub for the question Continue will open.
 * A meaning beat stays Next · Photo. A school word, piece, or pieces
 * line matches the in-quiz hold (Next · Photograph · from Photo).
 */
export function dailyMenuNextLine(name: string, mean?: string): string {
  const clean = name.replace(/\s+/g, ' ').trim();
  const spoken = mean?.replace(/\s+/g, ' ').trim() ?? '';
  if (!clean) return '';
  const asked = /^(from|in) /.test(spoken) || clean.includes('+');
  if (!asked) return dailyNextSub(clean);
  return dailyHoldNextLine(clean, spoken || undefined);
}

/** Detail lead — Next is Photograph — from Photo. A meaning beat stays on the root. */
export function dailyResumeSentence(
  root: { root: string; mean: string },
  face?: { name: string; mean?: string } | null,
  opts: { revealMean?: boolean } = {},
): string {
  const name = face?.name?.replace(/\s+/g, ' ').trim() || root.root;
  const spoken = face?.mean?.replace(/\s+/g, ' ').trim() ?? '';
  const asked = /^(from|in) /.test(spoken) || name.includes('+') || name.toLowerCase() !== root.root.toLowerCase();
  const reveal = opts.revealMean !== false;
  const mean = root.mean.replace(/\s+/g, ' ').trim();
  if (!asked) return reveal && mean ? `Next is ${root.root} — ${mean}.` : `Next is ${root.root}.`;
  if (spoken) return `Next is ${name} — ${spoken}.`;
  return `Next is ${name}.`;
}

/** Scene caption under that same question. A meaning beat stays Photo · light. */
export function dailyResumeCaption(
  root: { root: string; mean: string },
  face?: { name: string; mean?: string } | null,
  opts: { revealMean?: boolean } = {},
): string {
  const name = face?.name?.replace(/\s+/g, ' ').trim() || root.root;
  const spoken = face?.mean?.replace(/\s+/g, ' ').trim() ?? '';
  const asked = /^(from|in) /.test(spoken) || name.includes('+') || name.toLowerCase() !== root.root.toLowerCase();
  const reveal = opts.revealMean !== false;
  const mean = root.mean.replace(/\s+/g, ' ').trim();
  if (!asked) return reveal && mean ? `${root.root} · ${mean}` : root.root;
  return spoken ? `${name} · ${spoken}` : name;
}

/**
 * First remaining Home chip names the question Continue will open.
 * Later chips stay on roots that have not been dealt. The answer tile
 * stays off the chip.
 */
export function applyDailyPendingPreview<T extends { root: string; mean: string; asked?: string }>(
  lines: readonly T[],
  nextRoot: string | undefined,
  face: { name: string; mean?: string } | null | undefined,
): T[] {
  if (!nextRoot || !face || lines.length === 0) return lines.slice();
  const first = lines[0];
  if (!first || first.root !== nextRoot) return lines.slice();
  const name = face.name.replace(/\s+/g, ' ').trim();
  if (!name || name.toLowerCase() === first.root.toLowerCase()) return lines.slice();
  const spoken = face.mean?.replace(/\s+/g, ' ').trim();
  return [{ ...first, mean: spoken || first.mean, asked: name }, ...lines.slice(1)];
}

/** Fat tap / overlay CTA after a real mid-run (next question is 1-based). */
export function continueDailyLabel(nextIndex: number, total: number): string {
  return `Continue Daily · ${nextIndex + 1} of ${total} ›`;
}

/** After a correct Daily tap — the meaning, not "is yours." */
export function dailyHoldLine(rootName: string, mean: string): string {
  const name = rootName.replace(/\s+/g, ' ').trim();
  const spokenMean = mean.replace(/\s+/g, ' ').trim();
  return `Yes — ${name} means ${spokenMean}.`;
}

/**
 * After the Yes hold, name the next Daily question — so Next is not a
 * dump onto an unnamed card. Last root has no Daily Next peek — it
 * peeks Continue · next learn instead. The face (root vs -graph vs
 * Photograph) is `dailyNextPeekFace` — this only joins the words.
 */
export function dailyHoldNextLine(nextName: string, nextMean?: string): string {
  const name = nextName.replace(/\s+/g, ' ').trim();
  const mean = nextMean?.replace(/\s+/g, ' ').trim();
  return mean ? `Next · ${name} · ${mean}` : `Next · ${name}`;
}

/**
 * Last Daily hold peeks the same Continue · next learn the done overlay uses —
 * Done → is not a dump onto an unnamed card. No next learn → no peek.
 */
export function dailyHoldContinueLine(nextName: string, nextMean?: string): string {
  const name = nextName.replace(/\s+/g, ' ').trim();
  const mean = nextMean?.replace(/\s+/g, ' ').trim();
  return mean ? `Continue · ${name} · ${mean}` : `Continue · ${name}`;
}

/**
 * Last Daily hold after today's learn is already done — Keep going, not
 * another unfinished Continue. Same extra-play language as Today ✓.
 */
export function dailyHoldKeepGoingLine(nextName: string, nextMean?: string): string {
  const name = nextName.replace(/\s+/g, ' ').trim();
  const mean = nextMean?.replace(/\s+/g, ' ').trim();
  return mean ? `Keep going · ${name} · ${mean}` : `Keep going · ${name}`;
}

/**
 * Last Daily hold after Daily + a learn, when an owned Rush miss is
 * the done hero — Remember, not Keep going over Geo.
 */
export function dailyHoldRememberLine(nextName: string, nextMean?: string): string {
  const name = nextName.replace(/\s+/g, ' ').trim();
  const mean = nextMean?.replace(/\s+/g, ' ').trim();
  return mean ? `Remember · ${name} · ${mean}` : `Remember · ${name}`;
}

/** Kid-facing label for the one tap that leaves the Daily hold. */
export function afterDailyNextLabel(isLast: boolean): string {
  return isLast ? 'Done →' : 'Next →';
}

function cleanDailyNames(names?: readonly string[], max = 3): string[] {
  return (names ?? [])
    .map((n) => n.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, max);
}

/**
 * Daily start card before any of today's five are answered.
 * A streak that already lapsed is named as ended — not "you're on 🔥 7"
 * when the next correct tap will reset that count to 1.
 */
const DAILY_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Kid-facing day label. Falls back to the raw key if it is not YYYY-MM-DD. */
export function dailyDayLabel(day: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day.trim());
  if (!match) return day;
  const month = DAILY_MONTHS[Number(match[2]) - 1];
  const date = Number(match[3]);
  if (!month || !Number.isFinite(date) || date < 1) return day;
  return `${month} ${date}`;
}

export function dailyFreshStartLead(
  count: number,
  day: string,
  stats: { streakCurrent: number; lastActiveDay: string | null },
): string {
  const n = Number.isFinite(count) ? Math.max(0, Math.round(count)) : 0;
  const head = `${n} fresh roots for ${dailyDayLabel(day)}.`;
  if (streakHold(stats, day) === 'lapsed') {
    const ended = endedStreakPhrase(stats.streakCurrent);
    return ended
      ? `${head} ${ended} — today's five start a new one.`
      : `${head} See the animation, tap the meaning, keep your streak.`;
  }
  const live = liveStreakCount(stats, day);
  const flame = live > 0 ? ` — you're on 🔥 ${live}` : '';
  return `${head} See the animation, tap the meaning, keep your streak${flame}.`;
}

/**
 * Home Daily tile lead after the five are banked — recap, not
 * "Five fresh roots every day." Chips / Today already name the set.
 * A path-done Rush miss drops Streak banked — Remember is still
 * waiting, so the tile must not celebrate a finished day over Geo.
 */
export function dailyDoneLead(
  streak?: number,
  opts: { missWaiting?: boolean } = {},
): string {
  const days = typeof streak === 'number' && Number.isFinite(streak) ? Math.max(0, Math.round(streak)) : 0;
  const streakLine =
    !opts.missWaiting && days > 0
      ? ` Streak banked — 🔥 ${days} day${days === 1 ? '' : 's'}.`
      : '';
  return `Today's five are done. Same until tomorrow.${streakLine}`;
}

/**
 * Home Daily menu row after the five are banked — named recap, not a
 * nameless "Done for today · same five until tomorrow" dump. A
 * path-done Rush miss names Remember — DONE / Done for today must
 * not sit over Geo.
 */
export function dailyDoneMenuSub(
  names?: readonly string[],
  opts: { missName?: string } = {},
): string {
  const miss = opts.missName?.replace(/\s+/g, ' ').trim();
  if (miss) return `Missed ${miss} · remember`;
  const cleaned = cleanDailyNames(names);
  if (cleaned.length === 0) return 'Done for today · same five until tomorrow';
  return `Done · ${cleaned.join(' · ')}`;
}

/**
 * Daily overlay sub after the five are banked. Streak stays on the
 * streak line — this names the recap, not a fresh-start pitch.
 */
export function dailyDoneOverlaySub(justFinished: boolean): string {
  return justFinished
    ? "Today's five are done. Same until tomorrow."
    : "Today's five are done. Replay is just for fun.";
}

/**
 * Done-recap chip aria. Owned roots Remember; unowned ones Meet —
 * Daily must not say Remember Chron when Chron is still unlearned.
 */
export function dailyRecapChipLabel(rootName: string, owned: boolean): string {
  const name = rootName.replace(/\s+/g, ' ').trim();
  if (!name) return owned ? 'Remember' : 'Meet this root';
  return owned ? `Remember ${name}` : `Meet ${name}`;
}
