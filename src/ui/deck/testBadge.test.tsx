/** @vitest-environment happy-dom */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useWondralStore } from '../../app/store';
import { ROOTS, rootId, type Root } from '../../data/roots';
import { TESTED_LEGEND } from '../../data/testedRoots';
import { Deck } from '../Deck';
import { RootIndex } from './RootIndex';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const pick = (name: string): Root => ROOTS.find((r) => r.root === name) as Root;

describe('★ Test badge on root chips', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    useWondralStore.setState({
      authStatus: 'signed-out',
      entitlement: null,
      entitlementLoaded: true,
      completedRoots: new Set(),
      browseQuery: '',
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
  });

  const chipFor = (name: string): HTMLButtonElement | undefined =>
    [...document.querySelectorAll<HTMLButtonElement>('.ww-ichip')].find(
      (b) => (b.querySelector('.ir')?.textContent ?? '').replace(/[^A-Za-z-]/g, '').endsWith(name),
    );

  it('shows on an open tested chip and hides on a locked one', async () => {
    await act(async () => {
      reactRoot?.render(
        <RootIndex entitled={false} completed={new Set()} onPick={() => undefined} onClose={() => undefined} />,
      );
    });
    const bio = chipFor('Bio');
    expect(bio).toBeTruthy();
    expect(bio?.classList.contains('lockchip')).toBe(false);
    expect(bio?.querySelector('.ww-ichip-test')?.textContent).toBe('★ Test');
    expect(bio?.getAttribute('aria-label')).toMatch(/often on school tests$/);
    // The pill is a label inside the chip, never its own tap target.
    expect(bio?.querySelector('.ww-ichip-test')?.getAttribute('aria-hidden')).toBe('true');
    expect(bio?.querySelector('.ww-ichip-test button, .ww-ichip-test a')).toBeNull();
    // Nothing about the meaning before play.
    expect(bio?.textContent ?? '').not.toContain(pick('Bio').mean);

    const bene = chipFor('Bene');
    expect(bene).toBeTruthy();
    expect(bene?.classList.contains('lockchip')).toBe(true);
    expect(bene?.querySelector('.ww-ichip-test')).toBeNull();
    expect(bene?.textContent ?? '').not.toContain('★');
    expect(bene?.getAttribute('aria-label') ?? '').not.toContain('often on school tests');
  });

  it('never shows on the ask-a-grown-up screen for a locked root', async () => {
    useWondralStore.setState({ currentRootId: rootId(pick('Bene')), deckEntry: 'teach', view: 'deck' });
    await act(async () => {
      reactRoot?.render(<Deck />);
    });
    expect(document.body.textContent ?? '').toContain('Ask a grown-up');
    expect(document.body.textContent ?? '').not.toContain('★');
  });

  it('keeps the legend on the grown-ups screen only, with no links or prices', () => {
    const grownups = readFileSync(join(process.cwd(), 'src/ui/Grownups.tsx'), 'utf8');
    expect(grownups).toContain('{TESTED_LEGEND}');
    expect(TESTED_LEGEND.startsWith('★ Test = ')).toBe(true);
    const css = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');
    const rule = css.match(/\.ww-ichip-test\s*\{[^}]*\}/)?.[0] ?? '';
    expect(rule).toMatch(/pointer-events:\s*none/);
    expect(rule).not.toMatch(/animation|transition/);
  });
});
