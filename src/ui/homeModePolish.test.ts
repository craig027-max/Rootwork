import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const appCss = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');
const tierMenu = readFileSync(join(process.cwd(), 'src/ui/home/TierMenu.tsx'), 'utf8');

describe('home mode tile polish', () => {
  it('staggers Daily / Rush entrances with --mode-i from TierMenu', () => {
    expect(tierMenu).toContain("'--mode-i': modeIndex");
    expect(tierMenu).toMatch(/leadingModes\.map\(\(it, modeIndex\) => renderMode\(it, modeIndex\)\)/);
  });

  it('gives mode rows jewel depth and explicit reduced-motion static state', () => {
    expect(appCss).toMatch(/\.ww-menu-row\.is-mode\s*\{[^}]*radial-gradient/);
    expect(appCss).toMatch(/\.ww-menu-row\.is-mode\s*\{[^}]*box-shadow/);
    expect(appCss).toMatch(/@keyframes ww-mode-in/);
    expect(appCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.ww-menu-row\.is-mode\s*\{[^}]*animation:\s*none/,
    );
    expect(appCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.ww-menu-row\.is-mode\s*\{[^}]*opacity:\s*1/,
    );
  });

  it('uses press scale on touch for mode rows and garden beds', () => {
    expect(appCss).toMatch(
      /@media \(hover: none\)[\s\S]*?\.ww-menu-row\.is-mode:active,\s*\n\s*\.ww-garden-bed:active\s*\{[^}]*scale\(0\.98\)/,
    );
  });
});