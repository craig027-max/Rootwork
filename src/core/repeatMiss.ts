/**
 * Repeat-miss help for Daily, Rush, and the card quiz.
 *
 * The first miss still says Try again on that same question. The second
 * miss leaves a hint on the tiles so the next tap is not a blind guess.
 * The third miss stops the tile loop: a short re-teach card, then the
 * same question comes back after the others (or, on the last question,
 * only after they have read the card). A correct tap clears that question.
 */

export const REPEAT_HINT_AT = 2;
export const REPEAT_RETEACH_AT = 3;

const MAX_KEYS = 48;

export type RepeatMissHelp = 'retry' | 'hint' | 'reteach';

export interface RepeatMissBook {
  counts: Record<string, number>;
}

export interface RepeatMissLesson {
  title: string;
  body: string;
  action: string;
}

export const EMPTY_REPEAT_MISS: RepeatMissBook = { counts: {} };

const STORAGE_PREFIX = 'wondral:repeatMiss:v1:';
const KEY_SEP = '\u001f';

export function repeatQuestionKey(opts: { rootId: string; kind: string; ask: string }): string {
  const rootId = opts.rootId.replace(/\s+/g, ' ').trim();
  const kind = opts.kind.replace(/\s+/g, ' ').trim();
  const ask = opts.ask.replace(/\s+/g, ' ').trim();
  return `${rootId}${KEY_SEP}${kind}${KEY_SEP}${ask}`;
}

/** Split a stored question key. Null when the blob is not the three-part key. */
export function parseRepeatQuestionKey(
  key: string,
): { rootId: string; kind: string; ask: string } | null {
  const parts = key.split(KEY_SEP);
  if (parts.length !== 3) return null;
  const [rootId, kind, ask] = parts;
  if (!rootId || !ask) return null;
  return { rootId, kind: kind ?? '', ask };
}

export function repeatMissHelp(misses: number): RepeatMissHelp {
  if (misses >= REPEAT_RETEACH_AT) return 'reteach';
  if (misses >= REPEAT_HINT_AT) return 'hint';
  return 'retry';
}

function lessonLine(teach: string): string {
  return teach.replace(/\s+/g, ' ').trim() || 'Look at the picture, then match it.';
}

/** Stays on the live tiles after the second miss. Names the idea; the kid still taps. */
export function repeatMissHint(teach: string): string {
  return `Hint — ${lessonLine(teach)}`;
}

/**
 * Shown instead of the tiles on the third miss.
 * `hasLater` parks the question until the others are done.
 */
export function repeatMissLesson(teach: string, hasLater: boolean): RepeatMissLesson {
  const lesson = lessonLine(teach);
  return {
    title: "Let's look again",
    body: hasLater
      ? `${lesson} We'll ask this again after the others.`
      : `${lesson} Read it, then try once more.`,
    action: hasLater ? 'Keep going' : 'Ask me again',
  };
}

export function missesFor(book: RepeatMissBook, key: string): number {
  if (!key) return 0;
  return book.counts[key] ?? 0;
}

export function trimRepeatMiss(book: RepeatMissBook): RepeatMissBook {
  const entries = Object.entries(book.counts).filter(([, n]) => n >= 1);
  if (entries.length <= MAX_KEYS) return { counts: Object.fromEntries(entries) };
  entries.sort((a, b) => b[1] - a[1]);
  return { counts: Object.fromEntries(entries.slice(0, MAX_KEYS)) };
}

export function bumpRepeatMiss(
  book: RepeatMissBook,
  key: string,
): { book: RepeatMissBook; misses: number; help: RepeatMissHelp } {
  if (!key) return { book, misses: 0, help: 'retry' };
  const misses = Math.min(99, (book.counts[key] ?? 0) + 1);
  const next = trimRepeatMiss({ counts: { ...book.counts, [key]: misses } });
  return { book: next, misses, help: repeatMissHelp(misses) };
}

export function clearRepeatMiss(book: RepeatMissBook, key: string): RepeatMissBook {
  if (!key || !(key in book.counts)) return book;
  const counts = { ...book.counts };
  delete counts[key];
  return { counts };
}

export function parseRepeatMissBook(raw: unknown): RepeatMissBook {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { counts: {} };
  const countsIn = (raw as { counts?: unknown }).counts;
  if (!countsIn || typeof countsIn !== 'object' || Array.isArray(countsIn)) return { counts: {} };
  const counts: Record<string, number> = {};
  for (const [key, value] of Object.entries(countsIn)) {
    if (!key || typeof value !== 'number' || !Number.isFinite(value) || value < 1) continue;
    counts[key] = Math.min(99, Math.floor(value));
  }
  return trimRepeatMiss({ counts });
}

export function repeatMissStorageKey(studentId: string | null): string {
  return STORAGE_PREFIX + (studentId ?? 'anon');
}

type KeyValueStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

function browserStore(): KeyValueStore | null {
  if (typeof localStorage === 'undefined') return null;
  return localStorage;
}

export function loadRepeatMissBook(studentId: string | null, store: KeyValueStore | null = browserStore()): RepeatMissBook {
  if (!store) return { counts: {} };
  try {
    const raw = store.getItem(repeatMissStorageKey(studentId));
    if (!raw) return { counts: {} };
    return parseRepeatMissBook(JSON.parse(raw));
  } catch {
    return { counts: {} };
  }
}

export function saveRepeatMissBook(
  book: RepeatMissBook,
  studentId: string | null,
  store: KeyValueStore | null = browserStore(),
): void {
  if (!store) return;
  try {
    const storageKey = repeatMissStorageKey(studentId);
    if (Object.keys(book.counts).length === 0) store.removeItem(storageKey);
    else store.setItem(storageKey, JSON.stringify(book));
  } catch {
    // ignore quota / privacy errors
  }
}
