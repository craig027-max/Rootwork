import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

describe('Phase 2 tactile polish', () => {
  it('documents the tactile tier and skipped gimmicks in DESIGN.md', () => {
    const design = read('DESIGN.md');
    expect(design).toMatch(/## 6\. Phase 2: Tactile micro-interactions/);
    expect(design).toMatch(/tabular-nums/i);
    expect(design).toMatch(/concentric/i);
    expect(design).toMatch(/sliding active highlight/i);
    expect(design).toMatch(/stroke-dashoffset/i);
    expect(design).toMatch(/prefers-reduced-motion: reduce/);
    expect(design).toMatch(/text-decode|scramble|circular theme|cursor-chasing|bounce on everyday/i);
  });

  it('imports tactile.css after quiz.css and defines motion tokens', () => {
    const main = read('src/main.tsx');
    expect(main).toMatch(/import '\.\/styles\/quiz\.css'/);
    expect(main).toMatch(/import '\.\/styles\/tactile\.css'/);
    const quizIdx = main.indexOf("import './styles/quiz.css'");
    const tactileIdx = main.indexOf("import './styles/tactile.css'");
    expect(tactileIdx).toBeGreaterThan(quizIdx);

    const css = read('src/styles/tactile.css');
    expect(css).toMatch(/font-variant-numeric:\s*tabular-nums/);
    expect(css).toMatch(/--ww-radius-inner:\s*calc/);
    expect(css).toMatch(/\.ww-segment-pill/);
    expect(css).toMatch(/ww-backdrop-in/);
    expect(css).toMatch(/ww-check-draw/);
    expect(css).toMatch(/ww-error-shake/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/);
    expect(css).toMatch(/min-height:\s*44px/);
  });

  it('wires quiz feedback checkmark draw and segment pill in rush/daily', () => {
    const rush = read('src/ui/RootRush.tsx');
    expect(rush).toContain('TactileCheckmark');
    expect(rush).toContain('SegmentPillTrack');
    expect(rush).toContain('ww-overlay-stage');

    const daily = read('src/ui/DailyChallenge.tsx');
    expect(daily).toContain('TactileCheckmark');
    expect(daily).toContain('ww-overlay-stage');
  });

  it('shakes parent gate misses without shrinking the input', () => {
    const gate = read('src/ui/ParentGate.tsx');
    expect(gate).toMatch(/ww-tactile-shake/);
    const css = read('src/styles/app.css');
    expect(css).toMatch(/\.ww-input\s*\{[^}]*min-height:\s*44px/);
  });
});