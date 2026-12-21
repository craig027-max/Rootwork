/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useWondralStore } from '../app/store';
import { ROOTS, rootId, type Root } from '../data/roots';
import { Deck } from './Deck';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const pick = (name: string): Root => ROOTS.find((r) => r.root === name) as Root;

describe('the "How roots work" note on a new card', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;

  beforeEach(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
    useWondralStore.setState({
      authStatus: 'signed-out',
      entitlement: { status: 'active', tier: 'single', seats: 1 },
      entitlementLoaded: true,
      currentRootId: null,
      deckEntry: 'teach',
      deckFocusWord: null,
      completedRoots: new Set(),
      correctAdvance: null,
      queuedStudyRecall: null,
      view: 'deck',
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

  async function open(name: string) {
    useWondralStore.setState({ currentRootId: rootId(pick(name)), deckEntry: 'teach' });
    await act(async () => {
      reactRoot?.render(<Deck />);
    });
  }

  const toggle = (): HTMLButtonElement | null =>
    document.querySelector<HTMLButtonElement>('.ww-how-toggle');
  const introText = (): string =>
    (document.querySelector('.ww-intro')?.textContent ?? '').replace(/\s+/g, ' ').trim();

  it('starts collapsed and keeps the origin line and "Say it" visible', async () => {
    await open('Geo');
    const button = toggle();
    expect(button).toBeTruthy();
    expect(button?.textContent).toContain('How roots work');
    expect(button?.getAttribute('aria-expanded')).toBe('false');
    expect(button?.tagName).toBe('BUTTON');
    const text = introText();
    expect(text).toContain('Geo is from Greek');
    expect(text).toContain('Say it JEE-oh.');
    expect(text).not.toContain('This root is a piece of a word');
    expect(document.querySelector('.ww-how-body')).toBeNull();
  });

  it('expands on tap, then collapses again', async () => {
    await open('Geo');
    await act(async () => {
      toggle()?.click();
    });
    expect(toggle()?.getAttribute('aria-expanded')).toBe('true');
    const body = document.querySelector('.ww-how-body');
    expect(body?.textContent).toBe(
      'This root is a piece of a word. It helps build bigger words. Watch the scene, then find words that use it.',
    );
    expect(toggle()?.getAttribute('aria-controls')).toBe(body?.id);
    expect(introText()).toContain('Say it JEE-oh.');
    await act(async () => {
      toggle()?.click();
    });
    expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
    expect(document.querySelector('.ww-how-body')).toBeNull();
  });

  it('names the note for prefixes and suffixes', async () => {
    await open('Un');
    expect(toggle()?.textContent).toContain('How prefixes work');
    await act(async () => {
      toggle()?.click();
    });
    expect(document.querySelector('.ww-how-body')?.textContent).toContain('goes at the start of a word');
    await open('Less');
    expect(toggle()?.textContent).toContain('How suffixes work');
    expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
  });
});
