import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

describe('feels-instant contracts', () => {
  it('gives pressed-state feedback in under 100ms and keeps 44px targets', () => {
    const motion = read('src/styles/tokens/motion.css');
    const css = read('src/styles/app.css');
    const quiz = read('src/styles/quiz.css');
    expect(motion).toMatch(/--dur-press:\s*0\.05s/);
    expect(css).toMatch(/transition-duration:\s*var\(--dur-press\)/);
    expect(css).toMatch(/\.btn:active:not\(:disabled\)/);
    expect(css).toMatch(/\.ww-nav-btn\s*\{[^}]*width:\s*44px/);
    expect(css).toMatch(/\.ww-nav-btn\s*\{[^}]*height:\s*44px/);
    expect(quiz).toMatch(/\.q-opt:active/);
    expect(quiz).toMatch(/\.q-x:active/);
  });

  it('prefetches the next lesson and round clips while the child is on the current one', () => {
    expect(read('src/ui/Deck.tsx')).toContain('prefetchRootClips');
    expect(read('src/ui/Home.tsx')).toContain('prefetchRootClips');
    expect(read('src/ui/DailyChallenge.tsx')).toContain('prefetchRootClips');
    expect(read('src/ui/RootRush.tsx')).toContain('prefetchRootClips');
  });

  it('uses a short lesson transition, dashboard SWR cache, and count skeletons', () => {
    const css = read('src/styles/app.css');
    const motion = read('src/styles/tokens/motion.css');
    const dash = read('src/ui/ParentDashboard.tsx');
    expect(motion).toMatch(/--dur-lesson:\s*0\.14s/);
    expect(css).toMatch(/\.ww-lesson-enter/);
    expect(css).toMatch(/\.ww-view-enter/);
    expect(dash).toContain('readDashboardCounts');
    expect(dash).toContain('writeDashboardCounts');
    expect(dash).toContain('ww-count-skel');
    expect(read('src/core/progress.ts')).toContain('markPendingPush');
    expect(read('src/core/learnerStats.ts')).toContain('MAX_STATS_RETRIES');
  });

  it('does not turn checkout on or rewrite legal copy', () => {
    const checkout = read('src/core/checkoutEnabled.ts');
    expect(checkout).toContain("=== 'true'");
    expect(read('src/ui/PrivacyPolicy.tsx').length).toBeGreaterThan(100);
    expect(read('src/ui/TermsOfService.tsx').length).toBeGreaterThan(100);
  });
});
