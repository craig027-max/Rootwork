/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readStoredLearner, storedLearnerStatsKey, useWondralStore } from '../app/store';
import { localProgressKey } from '../core/progress';
import { repeatMissStorageKey, repeatQuestionKey } from '../core/repeatMiss';
import { EMPTY_STATS } from '../core/stats';
import { App } from '../app/App';
import { ProgressReport } from './ProgressReport';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const today = new Date(2026, 11, 4, 9, 0, 0);
const learnedAt = new Date(2026, 8, 2, 15, 0, 0).getTime();

function student() {
  return {
    id: 'sam',
    parent_id: 'parent',
    nickname: 'Sam',
    avatar: '🌱',
    created_at: '2026-08-01T00:00:00.000Z',
    updated_at: '2026-08-01T00:00:00.000Z',
  };
}

describe('progress report view', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    localStorage.clear();
    useWondralStore.setState({
      ...snapshot,
      view: 'report',
      students: [student()],
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
      parentGateAt: Date.now(),
      askOpen: false,
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    reactRoot = createRoot(host);
  });

  afterEach(() => {
    act(() => {
      reactRoot?.unmount();
    });
    host?.remove();
    localStorage.clear();
    useWondralStore.setState(snapshot, true);
  });

  async function show(node: React.ReactNode) {
    await act(async () => {
      reactRoot?.render(node);
    });
  }

  it('is linked from the grown-up screens and prints from saved learning', async () => {
    const grownups = readFileSync(join(process.cwd(), 'src/ui/Grownups.tsx'), 'utf8');
    const dashboard = readFileSync(join(process.cwd(), 'src/ui/ParentDashboard.tsx'), 'utf8');
    const printCss = readFileSync(join(process.cwd(), 'src/styles/report.css'), 'utf8');
    expect(grownups).toContain("setView('report')");
    expect(dashboard).toContain("setView('report')");
    expect(printCss).toMatch(/@media print/);
    expect(printCss).toMatch(/\.ww-report-controls[\s\S]*display:\s*none/);

    localStorage.setItem(
      localProgressKey('sam'),
      JSON.stringify({ bio: { completed: true, completedAt: learnedAt } }),
    );
    localStorage.setItem(
      storedLearnerStatsKey('sam'),
      JSON.stringify({ ...EMPTY_STATS, runs: 4, lastDailyDay: '2026-09-03' }),
    );
    localStorage.setItem(
      repeatMissStorageKey('sam'),
      JSON.stringify({
        counts: { [repeatQuestionKey({ rootId: 'bio', kind: 'mean', ask: 'Bio means…' })]: 3 },
      }),
    );
    expect(readStoredLearner('sam').stats.runs).toBe(4);

    await show(<ProgressReport today={today} />);
    const screen = document.querySelector('[data-screen="progress-report"]');
    expect(screen).toBeTruthy();
    const text = screen?.textContent ?? '';
    expect(text).toContain('Wondral Words');
    expect(text).toContain('Progress report');
    expect(text).toContain('Sam');
    expect(text).toContain('August 1, 2026');
    expect(text).toContain('December 4, 2026');
    expect(text).toContain('Generated December 4, 2026');
    expect(text).toContain('Bio');
    expect(text).toContain('life');
    expect(text).toContain('September 2, 2026');
    expect(text).toContain('Biology');
    expect(text).toContain('Starter');
    expect(text).toContain('Started');
    expect(text).toContain('Daily Challenge finished: 1');
    expect(text).toContain('September 3, 2026');
    expect(text).toContain('Root Rush runs finished: 4');
    expect(text).toContain('Bio means…');
    expect(text).toContain('3');
    expect(text).not.toContain('parent@example.com');

    window.print = () => {};
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const button = [...document.querySelectorAll('button')].find((el) => el.textContent === 'Print or save as PDF');
    expect(button).toBeTruthy();
    await act(async () => {
      button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(print).toHaveBeenCalledOnce();
    print.mockRestore();

    const from = document.querySelector('#ww-report-from');
    if (!(from instanceof HTMLInputElement)) throw new Error('missing from date');
    await act(async () => {
      const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      proto?.set?.call(from, '2026-10-01');
      from.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const narrowed = document.querySelector('[data-screen="progress-report"]')?.textContent ?? '';
    expect(narrowed).toContain('October 1, 2026');
    expect(narrowed).toContain('No words learned or remembered in this range.');
    expect(narrowed).toContain('Bio means…');
    expect(narrowed).toContain('Root Rush runs finished: 4');
  });

  it('stays behind the grown-up check', async () => {
    useWondralStore.setState({ view: 'report', parentGateAt: null });
    await show(<App />);
    expect(document.querySelector('[data-screen="parent-gate"]')).toBeTruthy();
    expect(document.querySelector('[data-screen="progress-report"]')).toBeNull();
  });
});
