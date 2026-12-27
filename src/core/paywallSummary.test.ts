import { describe, expect, it } from 'vitest';
import { TESTED_ROOT_IDS } from '../data/testedRoots';
import {
  paywallCarryOverLine,
  paywallHasLearnerProgress,
  paywallValueHighlights,
} from './paywallSummary';

describe('paywallCarryOverLine', () => {
  it('returns null when nothing is earned yet', () => {
    expect(paywallHasLearnerProgress({ completedRootCount: 0, xp: 0, streakCurrent: 0 })).toBe(
      false,
    );
    expect(
      paywallCarryOverLine({ completedRootCount: 0, xp: 0, streakCurrent: 0 }),
    ).toBeNull();
  });

  it('names roots, XP, and streak without overclaiming', () => {
    const line = paywallCarryOverLine({ completedRootCount: 3, xp: 120, streakCurrent: 2 });
    expect(line).toContain('3 completed roots');
    expect(line).toContain('120 XP');
    expect(line).toContain('2-day streak');
    expect(line).toContain('carries over automatically');
    expect(line).not.toMatch(/FAST|refund/i);
  });

  it('handles a single completed root', () => {
    expect(
      paywallCarryOverLine({ completedRootCount: 1, xp: 0, streakCurrent: 0 }),
    ).toContain('1 completed root');
  });
});

describe('paywallValueHighlights', () => {
  it('uses live catalog counts and safe test-list wording', () => {
    const items = paywallValueHighlights();
    const joined = items.map((i) => i.text).join(' ');
    expect(joined).toContain(String(TESTED_ROOT_IDS.size));
    expect(joined).toContain('B.E.S.T.');
    expect(joined).toContain('SAT and ACT');
    expect(joined).toContain('Cross-device');
    expect(joined).not.toMatch(/FAST|on FAST/i);
    expect(joined).not.toContain('animated root scenes');
    expect(joined).not.toContain('Root Rush');
    expect(items.map((item) => item.id)).toEqual(['tested', 'sync']);
  });
});