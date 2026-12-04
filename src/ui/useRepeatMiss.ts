import { useState } from 'react';
import {
  bumpRepeatMiss,
  clearRepeatMiss,
  loadRepeatMissBook,
  saveRepeatMissBook,
  type RepeatMissHelp,
} from '../core/repeatMiss';

/**
 * Per-student miss counts. A reload keeps the loop from starting over,
 * and Daily, Rush, and the card quiz share one book.
 */
export function useRepeatMiss(studentId: string | null) {
  const [, refresh] = useState(0);
  const book = loadRepeatMissBook(studentId);

  function bump(key: string): { misses: number; help: RepeatMissHelp } {
    const next = bumpRepeatMiss(loadRepeatMissBook(studentId), key);
    saveRepeatMissBook(next.book, studentId);
    refresh((n) => n + 1);
    return { misses: next.misses, help: next.help };
  }

  function clear(key: string): void {
    const next = clearRepeatMiss(loadRepeatMissBook(studentId), key);
    saveRepeatMissBook(next, studentId);
    refresh((n) => n + 1);
  }

  return { book, bump, clear };
}
