/** @vitest-environment happy-dom */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import axe from 'axe-core';
import { App } from '../../app/App';
import { useWondralStore } from '../../app/store';
import { answerLiveText } from './answerLive';
import { quizShortcutOwnsKey } from './quizKeys';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const rootDir = process.cwd();
const read = (path: string) => readFileSync(join(rootDir, path), 'utf8');

function relLum(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const f = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
}

function contrast(fg: string, bg: string): number {
  const hi = Math.max(relLum(fg), relLum(bg));
  const lo = Math.min(relLum(fg), relLum(bg));
  return (hi + 0.05) / (lo + 0.05);
}

describe('answer announcements', () => {
  it('names a right answer, a miss, a hint, and the look-again card', () => {
    expect(answerLiveText({ correct: 'Bio means life.' })).toBe('Right. Bio means life.');
    expect(answerLiveText({ wrong: 'Bio means life.' })).toBe('Not quite. Bio means life.');
    expect(answerLiveText({ hint: 'Hint — Bio means life.' })).toBe('Hint — Bio means life.');
    expect(
      answerLiveText({
        lessonTitle: "Let's look again",
        lessonBody: 'Bio means life. Read it, then try once more.',
        wrong: 'Bio means life.',
      }),
    ).toBe("Let's look again. Bio means life. Read it, then try once more.");
    expect(answerLiveText({})).toBe('');
  });
});

describe('keyboard shortcuts leave real controls alone', () => {
  it('lets Enter activate Close and Try again, and still answers with number keys', () => {
    const close = document.createElement('button');
    close.className = 'q-x';
    const retry = document.createElement('button');
    retry.className = 'q-next';
    const option = document.createElement('button');
    option.className = 'q-opt';
    const field = document.createElement('input');
    document.body.append(close, retry, option, field);

    expect(quizShortcutOwnsKey(close, 'Enter')).toBe(true);
    expect(quizShortcutOwnsKey(retry, ' ')).toBe(true);
    expect(quizShortcutOwnsKey(option, 'Enter')).toBe(false);
    expect(quizShortcutOwnsKey(option, '1')).toBe(false);
    expect(quizShortcutOwnsKey(close, '2')).toBe(false);
    expect(quizShortcutOwnsKey(field, '1')).toBe(true);
    expect(quizShortcutOwnsKey(field, 'Enter')).toBe(true);

    close.remove();
    retry.remove();
    option.remove();
    field.remove();
  });
});

describe('tokens, zoom, motion, and tap size stay accessible', () => {
  it('allows pinch zoom', () => {
    const html = read('index.html');
    expect(html).toContain('<title>Wondral Words — Roots, Reimagined</title>');
    expect(html).toContain('name="viewport"');
    expect(html).not.toContain('user-scalable');
    expect(html).not.toContain('maximum-scale');
  });

  it('keeps muted text at 4.5:1 on the lightest surface', () => {
    const colors = read('src/styles/tokens/colors.css');
    const muted = colors.match(/--text-muted:\s*(#[0-9a-fA-F]{6})/)?.[1];
    const elevated = colors.match(/--bg-elevated:\s*(#[0-9a-fA-F]{6})/)?.[1];
    const card = colors.match(/--bg-card:\s*(#[0-9a-fA-F]{6})/)?.[1];
    const secondary = colors.match(/--text-secondary:\s*(#[0-9a-fA-F]{6})/)?.[1];
    const primary = colors.match(/--text-primary:\s*(#[0-9a-fA-F]{6})/)?.[1];
    expect(muted && elevated && card && secondary && primary).toBeTruthy();
    expect(contrast(muted!, elevated!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(muted!, card!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(secondary!, card!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(primary!, card!)).toBeGreaterThanOrEqual(4.5);
  });

  it('freezes scene motion when the reader asks for less', () => {
    expect(read('src/styles/tokens/motion.css')).toMatch(
      /@media \(prefers-reduced-motion:\s*reduce\)/,
    );
    expect(read('src/ui/Scene.tsx')).toContain("matchMedia('(prefers-reduced-motion: reduce)')");
    expect(read('src/ui/Scene.tsx')).toContain('aria-hidden="true"');
  });

  it('keeps kid controls at least 44px and shows a focus ring', () => {
    const app = read('src/styles/app.css');
    const quiz = read('src/styles/quiz.css');
    const base = read('src/styles/tokens/base.css');
    expect(app).toMatch(/\.ww-nav-cur\s*\{[^}]*min-height:\s*44px/);
    expect(app).toMatch(/\.ww-index-x\s*\{[^}]*width:\s*44px/);
    expect(base).toMatch(/\.btn-sm\s*\{[^}]*min-height:\s*44px/);
    expect(quiz).toMatch(/\.q-opt:focus-visible/);
    expect(quiz).toMatch(/\.q-daily-chip\s*\{[^}]*min-height:\s*44px/);
    expect(app).toContain('.ww-sr');
  });
});

describe('axe on the kid home and grown-up screens', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  const snapshot = useWondralStore.getState();

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() =>
      null) as typeof HTMLCanvasElement.prototype.getContext;
    document.documentElement.lang = 'en';
    document.title = 'Wondral Words — Roots, Reimagined';
    useWondralStore.setState({
      authStatus: 'signed-out',
      authUser: null,
      entitlement: null,
      entitlementLoaded: true,
      currentRootId: null,
      view: 'home',
      askOpen: false,
      parentGateAt: null,
      checkoutNotice: null,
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
    reactRoot = null;
    host = null;
    useWondralStore.setState(snapshot, true);
  });

  async function show() {
    await act(async () => {
      reactRoot?.render(<App />);
    });
  }

  async function expectClean(label: string) {
    const results = await axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      rules: {
        // happy-dom does not lay out colors. Token contrast is checked above.
        'color-contrast': { enabled: false },
        // The document has no page region around #root's host in this harness.
        region: { enabled: false },
      },
    });
    const summary = results.violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 120)).join(' | ')}`,
    );
    expect(summary, label).toEqual([]);
  }

  it('home has no WCAG 2.1 AA violations axe can see', async () => {
    await show();
    await expectClean('home');
  });

  it('the grown-up check and the parent screen have no violations axe can see', async () => {
    useWondralStore.setState({ view: 'grownups' });
    await show();
    expect(document.body.textContent).toContain('Grown-ups only');
    await expectClean('parent-gate');

    useWondralStore.setState({ parentGateAt: Date.now() });
    await show();
    expect(document.body.textContent).toContain('Parent account');
    await expectClean('grownups');
  });

  it('privacy, terms, and support have no violations axe can see', async () => {
    useWondralStore.setState({ view: 'privacy' });
    await show();
    expect(document.body.textContent).toContain('Privacy Policy');
    await expectClean('privacy');

    useWondralStore.setState({ view: 'terms' });
    await show();
    expect(document.body.textContent).toContain('Terms of Service');
    await expectClean('terms');

    useWondralStore.setState({ view: 'support' });
    await show();
    expect(document.body.textContent).toContain('Need help?');
    await expectClean('support');
  });
});
