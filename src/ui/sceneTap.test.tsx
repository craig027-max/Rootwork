/** @vitest-environment happy-dom */
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWondralStore } from '../app/store';
import { ROOTS, isRootOpenable, rootId, type Root } from '../data/roots';
import { introCaption } from './deck/deckChrome';
import { Deck } from './Deck';

const speakRoot = vi.hoisted(() => vi.fn());
vi.mock('../core/speak', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../core/speak')>()),
  speakRoot,
}));
const sceneProps = vi.hoisted(() => ({ tokens: [] as number[] }));
vi.mock('./Scene', () => ({
  Scene: (props: { replayToken?: number }) => {
    sceneProps.tokens.push(props.replayToken ?? 0);
    return <canvas data-token={props.replayToken ?? 0} />;
  },
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const pick = (name: string): Root => ROOTS.find((r) => r.root === name) as Root;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('tap the scene to replay it and hear the root', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;
  let reduced = false;

  function setEntitled(on: boolean) {
    useWondralStore.setState({
      authStatus: 'signed-out',
      entitlement: on ? { status: 'active', tier: 'single', seats: 1 } : null,
      entitlementLoaded: true,
      currentRootId: null,
      deckEntry: 'teach',
      deckFocusWord: null,
      completedRoots: new Set(),
      correctAdvance: null,
      queuedStudyRecall: null,
      view: 'deck',
    });
  }

  beforeEach(() => {
    speakRoot.mockClear();
    sceneProps.tokens.length = 0;
    reduced = false;
    vi.stubGlobal('matchMedia', () => ({ matches: reduced, addEventListener() {}, removeEventListener() {} }));
    setEntitled(true);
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
    vi.unstubAllGlobals();
  });

  async function open(name: string) {
    useWondralStore.setState({ currentRootId: rootId(pick(name)), deckEntry: 'teach' });
    await act(async () => {
      reactRoot?.render(<Deck />);
    });
  }
  const tapButton = (): HTMLButtonElement | null =>
    document.querySelector<HTMLButtonElement>('.ww-scene-tap');
  const sceneBox = (): HTMLElement | null => document.querySelector<HTMLElement>('.ww-scene2');
  const caption = (): string => (document.querySelector('.ww-caption')?.textContent ?? '').trim();
  const token = (): number => Number(document.querySelector('canvas')?.getAttribute('data-token'));
  async function tap() {
    await act(async () => {
      tapButton()?.click();
    });
  }

  it('is a real, labelled button for the root', async () => {
    await open('Geo');
    const button = tapButton();
    expect(button?.tagName).toBe('BUTTON');
    expect(button?.getAttribute('type')).toBe('button');
    expect(button?.getAttribute('aria-label')).toBe('Replay the scene and hear Geo');
    expect(button?.getAttribute('tabindex')).toBeNull();
    expect(button?.disabled).toBe(false);
    expect(sceneBox()?.contains(button)).toBe(true);
  });

  it('a tap replays the scene with a bounce and speaks the root once', async () => {
    await open('Geo');
    expect(token()).toBe(0);
    expect(caption()).toContain('watch the scene');
    await tap();
    expect(speakRoot).toHaveBeenCalledTimes(1);
    expect(speakRoot.mock.calls[0]?.[0]).toBe('Geo');
    expect(token()).toBe(1);
    expect(sceneBox()?.className).toContain('is-bounce-a');
    expect(caption()).toContain('tap the scene');
  });

  it('speaks through the same call as the speaker button', async () => {
    await open('Geo');
    await act(async () => {
      document.querySelector<HTMLButtonElement>('.ww-hear')?.click();
    });
    const viaButton = speakRoot.mock.calls.map((c) => c.slice(0, 2));
    speakRoot.mockClear();
    await tap();
    expect(speakRoot.mock.calls.map((c) => c.slice(0, 2))).toEqual(viaButton);
  });

  it('restarts cleanly on a later tap and ignores a double-fire', async () => {
    await open('Geo');
    await tap();
    await tap();
    expect(speakRoot).toHaveBeenCalledTimes(1);
    expect(token()).toBe(1);
    await act(async () => {
      await sleep(300);
    });
    await tap();
    expect(speakRoot).toHaveBeenCalledTimes(2);
    expect(token()).toBe(2);
    expect(sceneBox()?.className).toContain('is-bounce-b');
  });

  it('under reduced motion speaks the root with no bounce and no replay', async () => {
    reduced = true;
    await open('Geo');
    await tap();
    expect(speakRoot).toHaveBeenCalledTimes(1);
    expect(token()).toBe(0);
    expect(sceneBox()?.className).not.toContain('is-bounce');
  });

  it('shows nothing about meanings or example words on the control', async () => {
    await open('Geo');
    const text = (tapButton()?.getAttribute('aria-label') ?? '') + caption();
    expect(text).not.toMatch(/earth|ground|geography|geology/i);
  });

  it('gives a locked card no scene control and no new behaviour', async () => {
    setEntitled(false);
    const locked = ROOTS.find((r) => !isRootOpenable(rootId(r), false, new Set())) as Root;
    expect(locked).toBeTruthy();
    useWondralStore.setState({ currentRootId: rootId(locked), deckEntry: 'teach' });
    await act(async () => {
      reactRoot?.render(<Deck />);
    });
    expect(document.body.textContent).toContain('Ask a grown-up');
    expect(tapButton()).toBeNull();
    expect(sceneBox()).toBeNull();
    expect(speakRoot).not.toHaveBeenCalled();
  });

  it('puts the control on the open study card of every unlocked root', async () => {
    let missing = 0;
    for (const r of ROOTS) {
      useWondralStore.setState({ currentRootId: rootId(r), deckEntry: 'teach' });
      await act(async () => {
        reactRoot?.render(<Deck />);
      });
      if (!tapButton() && !document.querySelector('.ww-hear')) continue;
      if (document.querySelector('.ww-hear') && !tapButton()) missing++;
    }
    expect(missing).toBe(0);
  });

  it('changes only the "watch the scene" caption, never another one', () => {
    expect(introCaption('🌍', 'watch the scene', true)).toBe('🌍 tap the scene');
    expect(introCaption('🌍', 'watch the scene', false)).toBe('🌍 watch the scene');
    expect(introCaption('🌍', 'A new card.', true)).toBe('🌍 A new card.');
  });
});
