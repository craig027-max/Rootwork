import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

describe('parent dashboard visual polish contracts', () => {
  it('starts a learner from a full row with a chevron, not a small Start chip', () => {
    const dash = read('src/ui/ParentDashboard.tsx');
    const css = read('src/styles/app.css');
    expect(dash).toContain('ww-student-start');
    expect(dash).toContain('data-start-student');
    expect(dash).toContain('›');
    expect(dash).not.toContain('Learning as');
    expect(dash).not.toContain('Badge');
    expect(dash).toMatch(/Now learning/);
    expect(css).toMatch(/\.ww-student-start\s*\{[^}]*min-height:\s*64px/);
    expect(css).toMatch(/\.ww-student-start\s*\{[^}]*width:\s*100%/);
    expect(css).toMatch(/\.ww-student-start\s*\{[^}]*border:\s*0/);
    expect(css).not.toMatch(/\.ww-student-card[^{]*\{[^}]*border-left:/);
  });

  it('uses full-width dashboard exits with chevrons and 44px targets', () => {
    const dash = read('src/ui/ParentDashboard.tsx');
    const css = read('src/styles/app.css');
    expect(dash).toContain('ww-dash-link');
    expect(dash).toContain('Progress report');
    expect(dash).toContain('Sign out');
    expect(dash).toContain('Back to learning');
    expect(css).toMatch(/\.ww-dash-link\s*\{[^}]*min-height:\s*44px/);
    expect(css).toMatch(/\.ww-dash-link::after\s*\{[^}]*content:\s*'›'/);
  });

  it('keeps reduced-motion start rows still and labels the add form', () => {
    const dash = read('src/ui/ParentDashboard.tsx');
    const css = read('src/styles/app.css');
    expect(dash).toContain('htmlFor="ww-student-nick"');
    expect(dash).toContain('Nickname');
    expect(dash).toContain('Avatar');
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.ww-student-start[\s\S]*?transform:\s*none/,
    );
    expect(css).toMatch(/\.ww-student-start:hover\s*\{[^}]*transform:\s*translateY\(-2px\)/);
  });

  it('does not enable checkout flags on the dashboard', () => {
    const touched = [
      read('src/ui/ParentDashboard.tsx'),
      read('src/styles/app.css'),
      read('src/core/accessTerm.ts'),
    ].join('\n');
    expect(touched).not.toMatch(/VITE_CHECKOUT_ENABLED|CHECKOUT_ENABLED/);
  });
});
