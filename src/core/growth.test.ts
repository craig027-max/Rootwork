import { describe, expect, it } from 'vitest';
import { ROOTS } from '../data/roots';
import {
  GROWTH_STAGE_DEFS,
  GROWTH_STAGES,
  growthForOwned,
  growthStageChanged,
  growthThresholds,
} from './growth';

describe('growthThresholds', () => {
  it('starts at 0 / 1 and scales the later stages with catalog size', () => {
    const big = growthThresholds(357);
    expect(big[0]).toBe(0);
    expect(big[1]).toBe(1);
    expect(big[2]).toBe(Math.max(5, Math.round(357 * 0.08)));
    expect(big[3]).toBe(Math.max(big[2]! + 1, Math.round(357 * 0.3)));
    expect(big[4]).toBe(Math.max(big[3]! + 1, Math.round(357 * 0.7)));
    expect(big[2]!).toBeLessThan(big[3]!);
    expect(big[3]!).toBeLessThan(big[4]!);
  });

  it('keeps five rising beats on a tiny catalog', () => {
    const small = growthThresholds(10);
    expect([...small]).toEqual([0, 1, 5, 6, 7]);
  });

  it('tracks the live catalog so new root batches keep pacing honest', () => {
    const live = growthThresholds(ROOTS.length);
    expect(live).toHaveLength(GROWTH_STAGES.length);
    expect(live[0]).toBe(0);
    expect(live[1]).toBe(1);
    expect(live[4]!).toBeLessThanOrEqual(ROOTS.length);
  });
});

describe('growthForOwned', () => {
  const N = 100;
  const thresholds = growthThresholds(N);

  it('is a seed with no roots and names the first-root sprout beat', () => {
    const g = growthForOwned(0, N);
    expect(g.stage.id).toBe('seed');
    expect(g.stage.emoji).toBe('🌰');
    expect(g.next?.id).toBe('sprout');
    expect(g.remaining).toBe(1);
    expect(g.ratio).toBe(0);
    expect(g.status).toBe('🌰 Seed · 1 more to Sprout');
  });

  it('becomes a sprout on the first owned root', () => {
    const g = growthForOwned(1, N);
    expect(g.stage.id).toBe('sprout');
    expect(g.stage.emoji).toBe('🌱');
    expect(g.threshold).toBe(1);
    expect(g.nextThreshold).toBe(thresholds[2]);
    expect(g.remaining).toBe(thresholds[2]! - 1);
  });

  it('climbs sapling → young tree → tree at the scaled thresholds', () => {
    expect(growthForOwned(thresholds[2]!, N).stage.id).toBe('sapling');
    expect(growthForOwned(thresholds[3]!, N).stage.id).toBe('young-tree');
    const top = growthForOwned(thresholds[4]!, N);
    expect(top.stage.id).toBe('tree');
    expect(top.next).toBeNull();
    expect(top.remaining).toBe(0);
    expect(top.ratio).toBe(1);
    expect(top.status).toBe('🌳 Tree · fully grown');
  });

  it('reports in-band progress between stages', () => {
    const start = thresholds[2]!;
    const end = thresholds[3]!;
    const mid = start + Math.floor((end - start) / 2);
    const g = growthForOwned(mid, N);
    expect(g.stage.id).toBe('sapling');
    expect(g.ratio).toBeCloseTo((mid - start) / (end - start), 5);
    expect(g.remaining).toBe(end - mid);
  });

  it('treats bad owned counts as zero and floors fractions', () => {
    expect(growthForOwned(-3, N).stage.id).toBe('seed');
    expect(growthForOwned(Number.NaN, N).stage.id).toBe('seed');
    expect(growthForOwned(1.9, N).owned).toBe(1);
  });

  it('exposes five stage defs matching the id list', () => {
    expect(GROWTH_STAGE_DEFS.map((s) => s.id)).toEqual([...GROWTH_STAGES]);
  });
});

describe('growthStageChanged', () => {
  const N = 100;

  it('returns the new stage only when a threshold is crossed', () => {
    expect(growthStageChanged(0, 0, N)).toBeNull();
    expect(growthStageChanged(0, 1, N)?.id).toBe('sprout');
    expect(growthStageChanged(1, 2, N)).toBeNull();

    const saplingAt = growthThresholds(N)[2]!;
    expect(growthStageChanged(saplingAt - 1, saplingAt, N)?.id).toBe('sapling');
    expect(growthStageChanged(saplingAt, saplingAt + 1, N)).toBeNull();
  });
});
