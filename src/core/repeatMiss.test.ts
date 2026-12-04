import { describe, expect, it } from 'vitest';
import {
  EMPTY_REPEAT_MISS,
  REPEAT_HINT_AT,
  REPEAT_RETEACH_AT,
  bumpRepeatMiss,
  clearRepeatMiss,
  loadRepeatMissBook,
  missesFor,
  parseRepeatMissBook,
  repeatMissHelp,
  repeatMissHint,
  repeatMissLesson,
  repeatMissStorageKey,
  repeatQuestionKey,
  saveRepeatMissBook,
} from './repeatMiss';

function memoryStore() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

describe('repeat-miss help', () => {
  const bio = repeatQuestionKey({ rootId: 'bio', kind: 'mean', ask: 'Bio means…' });
  const geo = repeatQuestionKey({ rootId: 'geo', kind: 'mean', ask: 'Geo means…' });

  it('retries once, hints on the second miss, and re-teaches on the third', () => {
    expect(REPEAT_HINT_AT).toBe(2);
    expect(REPEAT_RETEACH_AT).toBe(3);
    expect(repeatMissHelp(0)).toBe('retry');
    expect(repeatMissHelp(1)).toBe('retry');
    expect(repeatMissHelp(2)).toBe('hint');
    expect(repeatMissHelp(3)).toBe('reteach');
    expect(repeatMissHelp(8)).toBe('reteach');
  });

  it('counts the same question and leaves a different one alone', () => {
    let book = EMPTY_REPEAT_MISS;
    book = bumpRepeatMiss(book, bio).book;
    expect(missesFor(book, bio)).toBe(1);
    expect(repeatMissHelp(missesFor(book, bio))).toBe('retry');
    book = bumpRepeatMiss(book, bio).book;
    expect(repeatMissHelp(missesFor(book, bio))).toBe('hint');
    book = bumpRepeatMiss(book, bio).book;
    expect(repeatMissHelp(missesFor(book, bio))).toBe('reteach');
    expect(missesFor(book, geo)).toBe(0);
    expect(repeatQuestionKey({ rootId: 'bio', kind: 'word', ask: 'Bio means…' })).not.toBe(bio);
  });

  it('clears that question after a correct tap', () => {
    let book = bumpRepeatMiss(EMPTY_REPEAT_MISS, bio).book;
    book = bumpRepeatMiss(book, geo).book;
    book = clearRepeatMiss(book, bio);
    expect(missesFor(book, bio)).toBe(0);
    expect(missesFor(book, geo)).toBe(1);
    expect(clearRepeatMiss(book, bio)).toBe(book);
  });

  it('hints with the teach line and parks a re-ask when more questions remain', () => {
    expect(repeatMissHint('Bio means life.')).toBe('Hint — Bio means life.');
    expect(repeatMissHint('  ')).toBe('Hint — Look at the picture, then match it.');
    expect(repeatMissLesson('Bio means life.', true)).toEqual({
      title: "Let's look again",
      body: "Bio means life. We'll ask this again after the others.",
      action: 'Keep going',
    });
    expect(repeatMissLesson('Bio means life.', false)).toEqual({
      title: "Let's look again",
      body: 'Bio means life. Read it, then try once more.',
      action: 'Ask me again',
    });
  });

  it('drops junk and keeps the count across a reload', () => {
    expect(parseRepeatMissBook(null)).toEqual({ counts: {} });
    expect(parseRepeatMissBook({ counts: { a: 2, b: 0, c: 'no' } })).toEqual({ counts: { a: 2 } });
    const store = memoryStore();
    const book = bumpRepeatMiss(EMPTY_REPEAT_MISS, bio).book;
    saveRepeatMissBook(book, 'sam', store);
    expect(loadRepeatMissBook('sam', store)).toEqual(book);
    expect(loadRepeatMissBook('ada', store)).toEqual({ counts: {} });
    saveRepeatMissBook({ counts: {} }, 'sam', store);
    expect(store.getItem(repeatMissStorageKey('sam'))).toBeNull();
  });
});
