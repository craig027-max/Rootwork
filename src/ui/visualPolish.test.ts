import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const appCss = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');
const colors = readFileSync(join(process.cwd(), 'src/styles/tokens/colors.css'), 'utf8');
const indexChip = readFileSync(join(process.cwd(), 'src/ui/deck/indexChip.ts'), 'utf8');
const rootIndex = readFileSync(join(process.cwd(), 'src/ui/deck/RootIndex.tsx'), 'utf8');

function relLum(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
}

function contrast(fg: string, bg: string): number {
  const L1 = relLum(fg);
  const L2 = relLum(bg);
  const hi = Math.max(L1, L2);
  const lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
}

describe('visual polish phase 1', () => {
  it('raises --text-muted to WCAG AA 4.5:1 on card backgrounds', () => {
    const muted = colors.match(/--text-muted:\s*(#[0-9a-fA-F]{6})/)?.[1];
    expect(muted).toBeTruthy();
    expect(contrast(muted!, '#120f24')).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the hear control from overlapping the root title', () => {
    expect(appCss).toMatch(/\.ww-hear\s*\{[^}]*margin:\s*0/);
    expect(appCss).toMatch(/\.ww-root \+ \.ww-pron\s*\{[^}]*margin-top:\s*6px/);
    expect(appCss).not.toMatch(/\.ww-hear\s*\{[^}]*margin-block:\s*-\d/);
  });

  it('parks the watch-the-scene chip under the art instead of on it', () => {
    expect(appCss).toMatch(/\.ww-scene2\s*\{[^}]*grid-template-rows:\s*minmax\(0,\s*1fr\)\s+auto/);
    expect(appCss).toMatch(/\.ww-caption\s*\{[^}]*position:\s*relative/);
    expect(appCss).not.toMatch(/\.ww-caption\s*\{[^}]*position:\s*absolute/);
  });

  it('clears the floating nav so Next root stays above the pill', () => {
    expect(appCss).toMatch(
      /\.ww-deck-wrap\s*\{[^}]*padding-bottom:\s*calc\(128px \+ env\(safe-area-inset-bottom/,
    );
    expect(appCss).toMatch(
      /\.ww-deck-wrap > \.ww-card2\s*\{[^}]*margin-bottom:\s*calc\(72px \+ env\(safe-area-inset-bottom/,
    );
    expect(appCss).toMatch(
      /\.ww-card-actions\s*\{[^}]*padding-bottom:\s*calc\(88px \+ env\(safe-area-inset-bottom/,
    );
    expect(appCss).toMatch(
      /@media \(max-width: 820px\)[\s\S]*?\.ww-decknav\s*\{[^}]*position:\s*static/,
    );
  });

  it('hides Daily / Rush on phone first-run while desktop keeps the tiles', () => {
    expect(appCss).toMatch(
      /\.ww-home\.is-first \.ww-menu-row\.is-mode\s*\{[^}]*display:\s*none/,
    );
    expect(appCss).toMatch(
      /\.ww-home-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(0,\s*1\.05fr\)/,
    );
  });

  it('shows All Roots thumbnails, tier progress, and an obvious locked state', () => {
    expect(rootIndex).toContain('ww-ichip-emoji');
    expect(rootIndex).toContain('ww-tier-prog');
    expect(rootIndex).toContain('ww-ichip-lock');
    expect(indexChip).toContain("if (kind === 'lock') return '🔒'");
    expect(appCss).toMatch(/\.ww-ichip\.lockchip\s*\{[^}]*border-style:\s*dashed/);
    expect(appCss).toMatch(/\.ww-ichip-lock\s*\{/);
  });
});
