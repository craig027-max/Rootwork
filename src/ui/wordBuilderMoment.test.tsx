/** @vitest-environment happy-dom */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act } from 'react';
import { createRoot, type Root as ReactRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WORD_BUILDER_MS, wordBuilderFromWord } from '../core/wordBuilder';
import { ROOTS, rootId } from '../data/roots';
import { WordBuilderMoment } from './components/WordBuilderMoment';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const bio = ROOTS.find((r) => r.root === 'Bio')!;
const able = ROOTS.find((r) => r.root === 'Able')!;
const quizCss = readFileSync(join(process.cwd(), 'src/styles/quiz.css'), 'utf8');
const appCss = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');
const deckSrc = readFileSync(join(process.cwd(), 'src/ui/Deck.tsx'), 'utf8');
const dailySrc = readFileSync(join(process.cwd(), 'src/ui/DailyChallenge.tsx'), 'utf8');
const rushSrc = readFileSync(join(process.cwd(), 'src/ui/RootRush.tsx'), 'utf8');
const wbSrc = readFileSync(join(process.cwd(), 'src/ui/components/WordBuilderMoment.tsx'), 'utf8');

describe('word-builder wiring', () => {
  it('mounts on Deck, Daily, and Rush after a correct answer', () => {
    expect(deckSrc).toContain('WordBuilderMoment');
    expect(deckSrc).toContain('wordBuilderForCorrectAnswer');
    expect(dailySrc).toContain('WordBuilderMoment');
    expect(rushSrc).toContain('WordBuilderMoment');
    expect(deckSrc).toContain('WordBuilderMoment key={wordBuilder.word}');
    expect(dailySrc).toContain('WordBuilderMoment key={wordBuilder.word}');
    expect(rushSrc).toContain('WordBuilderMoment key={wordBuilder.word}');
  });

  it('uses --ease-snap and stays inside the 600–900ms window', () => {
    expect(quizCss).toMatch(/var\(--ease-snap\)/);
    expect(quizCss).toMatch(/\.ww-wb\s*\{[^}]*--ww-wb-ms:\s*750ms/);
    expect(WORD_BUILDER_MS).toBe(750);
    expect(wbSrc).toContain('prefers-reduced-motion');
    expect(quizCss).toMatch(/\.ww-wb\.is-static/);
    expect(quizCss).toMatch(/prefers-reduced-motion:\s*reduce/);
  });

  it('keeps phone deck nav in flow so Next root stays clear (#182)', () => {
    expect(appCss).toMatch(
      /@media \(max-width: 820px\)[\s\S]*?\.ww-decknav\s*\{[^}]*position:\s*sticky/,
    );
    expect(deckSrc).toMatch(
      /quizRecall && quizRecall\.picked === null && !remembering && !finding/,
    );
    expect(deckSrc).toContain('Next root →');
    // Win path never parks a competing Next root beside the Yes Next.
    expect(deckSrc).toContain('won ||');
    expect(deckSrc).toContain('!nextTap.showNextRoot');
  });
});

describe('WordBuilderMoment component', () => {
  let reactRoot: ReactRoot | null = null;
  let host: HTMLDivElement | null = null;

  beforeEach(() => {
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

  it('renders apart tiles then the school word, and reduced-motion shows joined tiles', async () => {
    const biology = bio.words.find((w) => w.w === 'Biology')!;
    const moment = wordBuilderFromWord(biology, bio, new Set([rootId(bio)]))!;

    await act(async () => {
      reactRoot?.render(<WordBuilderMoment moment={moment} reducedMotion />);
    });

    const rootEl = host!.querySelector('[data-word-builder="true"]');
    expect(rootEl).toBeTruthy();
    expect(rootEl!.className).toContain('is-static');
    expect(rootEl!.className).toContain('is-joined');
    expect(host!.textContent).toContain('bio');
    expect(host!.textContent).toContain('-logy');
    expect(host!.textContent).toContain('Biology');
    expect(host!.textContent).toContain('life');
  });

  it('keeps suffix tiles on Able and does not block a sibling Next control', async () => {
    const flexible = able.words.find((w) => w.w === 'Flexible')!;
    const moment = wordBuilderFromWord(flexible, able, new Set([rootId(able)]))!;

    await act(async () => {
      reactRoot?.render(
        <div>
          <WordBuilderMoment moment={moment} reducedMotion />
          <button type="button" className="q-next">
            Next ›
          </button>
        </div>,
      );
    });

    const next = host!.querySelector('button.q-next') as HTMLButtonElement;
    expect(next.disabled).toBe(false);
    expect(host!.textContent).toContain('-ible');
    expect(host!.textContent).toContain('Flexible');
    expect(host!.querySelector('.ww-wb-tile.is-suffix')).toBeTruthy();
  });
});
