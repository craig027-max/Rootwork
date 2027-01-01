import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

describe('child lesson / game / map unslop contracts', () => {
  it('drops leftover quiz helper copy and keeps Remember / Find hints', () => {
    const deck = read('src/ui/Deck.tsx');
    expect(deck).not.toContain("One tap. No shame if you miss — we'll show you.");
    expect(deck).toContain('rememberHintLine');
    expect(deck).toContain('findHintLine');
    expect(deck).toContain('Try again ›');
    expect(read('src/ui/deck/deckQuizHero.ts')).toContain('Tap what ${name} means.');
    expect(read('src/ui/deck/deckQuizHero.ts')).toContain('Tap the word ${name} builds.');
    expect(read('src/ui/Deck.tsx')).toContain('deckStudyLead(root.root, quizRecall?.beat.kind)');
  });

  it('fills Daily / Rush progress with transform, not width', () => {
    const css = read('src/styles/quiz.css');
    expect(css).toMatch(/\.q-prog span\s*\{[^}]*transform:\s*scaleX\(var\(--q-prog/);
    expect(css).not.toMatch(/\.q-prog span\s*\{[^}]*transition:\s*width/);
    expect(read('src/ui/RootRush.tsx')).toContain('--q-prog');
    expect(read('src/ui/DailyChallenge.tsx')).toContain('--q-prog');
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.q-prog span\s*\{[^}]*transition:\s*none/,
    );
  });

  it('keeps Rush result tally without a duplicate accuracy card', () => {
    const rush = read('src/ui/RootRush.tsx');
    expect(rush).toContain('rushResultTallyLabel');
    expect(rush).toContain('best streak');
    expect(rush).not.toContain('<span>accuracy</span>');
  });

  it('parks the Test badge in the chip row so it cannot cover a root name', () => {
    const index = read('src/ui/deck/RootIndex.tsx');
    const css = read('src/styles/app.css');
    expect(index).toContain('ww-ichip-test');
    expect(css).toMatch(/\.ww-ichip-test\s*\{[^}]*margin-top:\s*6px/);
    expect(css).toMatch(/\.ww-ichip\.has-test\s*\{[^}]*flex-direction:\s*column/);
    expect(css).not.toMatch(/\.ww-ichip-test\s*\{[^}]*position:\s*absolute/);
    expect(css).toMatch(/\.ww-ichip \.ir\s*\{[^}]*width:\s*100%/);
    expect(css).toMatch(/@media \(max-width: 640px\)[\s\S]*?\.ww-index-x\s*\{[^}]*order:\s*2/);
    expect(css).toMatch(/@media \(max-width: 640px\)[\s\S]*?\.ww-index-find\s*\{[^}]*order:\s*4/);
  });

  it('does not enable checkout flags on child lesson screens', () => {
    const touched = [
      read('src/ui/Deck.tsx'),
      read('src/ui/RootRush.tsx'),
      read('src/ui/DailyChallenge.tsx'),
      read('src/ui/deck/RootIndex.tsx'),
      read('src/styles/quiz.css'),
    ].join('\n');
    expect(touched).not.toMatch(/VITE_CHECKOUT_ENABLED|CHECKOUT_ENABLED/);
  });
});
