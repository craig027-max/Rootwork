import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOTS } from '../data/roots';
import { growthForOwned, growthThresholds } from '../core/growth';

const band = readFileSync(join(process.cwd(), 'src/ui/home/ProfileBand.tsx'), 'utf8');
const home = readFileSync(join(process.cwd(), 'src/ui/Home.tsx'), 'utf8');
const celebrate = readFileSync(join(process.cwd(), 'src/ui/Celebration.tsx'), 'utf8');
const store = readFileSync(join(process.cwd(), 'src/app/store.ts'), 'utf8');
const css = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');
const growth = readFileSync(join(process.cwd(), 'src/core/growth.ts'), 'utf8');

describe('sprout growth reward — wiring', () => {
  it('derives the stage from owned roots + live catalog (no new storage keys)', () => {
    expect(growth).toContain('growthForOwned');
    expect(growth).toContain('growthThresholds');
    expect(growth).not.toContain('localStorage');
    expect(store).toContain('growthStageChanged');
    expect(store).toContain('ROOTS.length');
    expect(store).not.toContain('wondral:growth');
    expect(store).toContain("kind: 'growth'");
    expect(store).toContain("kind: 'root'");
  });

  it('shows the plant stage + next-stage progress in the Home profile avatar', () => {
    expect(band).toContain('growthForOwned');
    expect(band).toContain('ww-growth');
    expect(band).toContain('ww-growth-status');
    expect(band).toContain('ww-growth-bar');
    expect(band).toContain('role="progressbar"');
    expect(band).toContain('growth.stage.emoji');
    expect(band).toContain('growth.status');
    expect(home).toContain('<ProfileBand');
    expect(home).toContain('rootsOwned={completed.size}');
  });

  it('reuses Celebration for a stage-up and adds no sounds', () => {
    expect(celebrate).toContain("kind === 'growth'");
    expect(celebrate).toContain('You grew');
    expect(celebrate).toContain('prefers-reduced-motion');
    expect(celebrate).not.toMatch(/new Audio|HTMLAudio|\.play\(|sfx/i);
    expect(celebrate).toContain('No sounds');
    expect(store).toContain("celebration = { kind: 'growth', stage: grown.id }");
  });

  it('gates growth motion on prefers-reduced-motion', () => {
    expect(css).toContain('ww-growth-rise');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('.ww-avatar.ww-growth .ww-growth-emoji');
    expect(css).toContain('animation: none');
  });

  it('keeps Home edits off the tier map (profile band only)', () => {
    expect(home).not.toContain('growthForOwned');
    expect(home).not.toContain('ww-growth');
    expect(band).toContain('growthForOwned(rootsOwned, ROOTS.length)');
  });
});

describe('sprout growth reward — live catalog pacing', () => {
  it('places later stages inside the current catalog', () => {
    const t = growthThresholds(ROOTS.length);
    expect(t[4]!).toBeLessThanOrEqual(ROOTS.length);
    const mid = growthForOwned(Math.floor(ROOTS.length / 4), ROOTS.length);
    expect(['sprout', 'sapling', 'young-tree', 'tree']).toContain(mid.stage.id);
  });
});
