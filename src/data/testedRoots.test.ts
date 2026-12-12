import { describe, expect, it } from 'vitest';
import { ROOTS } from './roots';
import { TESTED_LEGEND, TESTED_PILL, TESTED_ROOTS, isTestedRoot } from './testedRoots';

describe('the ★ Test badge set', () => {
  it('names only roots that exist in roots.data.ts', () => {
    const names = new Set(ROOTS.map((r) => r.root));
    const unknown = Object.keys(TESTED_ROOTS).filter((name) => !names.has(name));
    expect(unknown).toEqual([]);
  });

  it('marks every entry as school or SAT/ACT, with sane grades', () => {
    for (const [name, t] of Object.entries(TESTED_ROOTS)) {
      expect(t.school || t.satAct, name).toBe(true);
      if (t.grade !== undefined) {
        expect(t.school, name).toBe(true);
        expect(t.grade).toBeGreaterThanOrEqual(1);
        expect(t.grade).toBeLessThanOrEqual(12);
      }
    }
    expect(isTestedRoot('Bio')).toBe(true);
    expect(isTestedRoot('toString')).toBe(false);
  });

  it('never carries a meaning, a price or a link', () => {
    const meanings = new Set(ROOTS.map((r) => r.mean.toLowerCase()));
    const pill = TESTED_PILL.toLowerCase().replace(/[^a-z ]/g, ' ').trim().split(/\s+/);
    for (const w of pill) expect(meanings.has(w), w).toBe(false);
    expect(TESTED_PILL).toBe('★ Test');
    expect(TESTED_LEGEND).not.toMatch(/\$|https?:|href|buy|price/i);
  });
});
