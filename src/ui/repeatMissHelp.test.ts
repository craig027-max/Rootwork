import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const daily = readFileSync(join(process.cwd(), 'src/ui/DailyChallenge.tsx'), 'utf8');
const rush = readFileSync(join(process.cwd(), 'src/ui/RootRush.tsx'), 'utf8');
const deck = readFileSync(join(process.cwd(), 'src/ui/Deck.tsx'), 'utf8');
const quizCss = readFileSync(join(process.cwd(), 'src/styles/quiz.css'), 'utf8');
const appCss = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8');

function media(css: string, query: string): string {
  const start = css.indexOf(`@media ${query}`);
  if (start < 0) throw new Error(`missing @media ${query}`);
  return css.slice(start);
}

describe('A repeated miss gets help instead of another blind guess', () => {
  it('keeps the first Try again, then hints, re-teaches, and asks again later', () => {
    expect(daily).toMatch(/function retry\(\) \{\s*setPicked\(null\);\s*\}/);
    expect(daily).toContain('Try again ›');
    expect(daily).toContain('useRepeatMiss(studentId)');
    expect(daily).toContain('repeatMiss.bump(key)');
    expect(daily).toContain('repeatMiss.clear(key)');
    expect(daily).toContain("repeatHelp === 'reteach'");
    expect(daily).toContain('setExtra({ root, beat })');
    expect(daily).toContain('setOnExtra(true)');
    expect(daily).toContain('className="q-hint"');
    expect(daily).toContain('className="q-reteach"');

    expect(rush).toMatch(
      /function retry\(\) \{\s*if \(phase !== 'play' \|\| picked === null \|\| answeredCorrect\) return;\s*setRetriedMiss\(true\);\s*setPicked\(null\);\s*\}/,
    );
    expect(rush).toContain('onClick={retry}');
    expect(rush).toContain('else retry()');
    expect(rush).toContain('useRepeatMiss(studentId)');
    expect(rush).toContain('repeatMiss.bump(key)');
    expect(rush).toContain("repeatHelp === 'reteach'");
    expect(rush).toContain('setExtra(q)');
    expect(rush).toContain('if (onExtra)');
    expect(rush).toContain('className="q-reteach"');

    expect(deck).toContain("onClick={retryRecall}>Try again — you've got this</Button>");
    expect(deck).toContain('useRepeatMiss(activeStudentId)');
    expect(deck).toContain('repeatMiss.bump(key)');
    expect(deck).toContain('repeatMiss.clear(key)');
    expect(deck).toContain("repeatMissHelp(recallMisses) === 'reteach'");
    expect(deck).toContain('!remembering &&');
    expect(deck).toContain('className="ww-recall-hint"');
    expect(deck).toContain('className="ww-recall-reteach"');
    expect(deck).toContain('onClick={askAgainAfterCard}');
  });

  it('keeps the hint and the re-teach card on a phone', () => {
    const phone = media(quizCss, '(max-width: 560px)');
    const short = media(quizCss, '(max-height: 720px)');
    expect(phone).toMatch(/\.q-hint\s*\{[^}]*display:\s*block/);
    expect(phone).toMatch(/\.q-reteach\s*\{[^}]*display:\s*flex/);
    expect(phone).not.toMatch(/\.q-hint\s*\{[^}]*display:\s*none/);
    expect(phone).not.toMatch(/\.q-reteach\s*\{[^}]*display:\s*none/);
    expect(short).toMatch(/\.q-hint\s*\{[^}]*display:\s*block/);
    expect(short).toMatch(/\.q-reteach\s*\{[^}]*display:\s*flex/);
    expect(short).not.toMatch(/\.q-reteach\s*\{[^}]*display:\s*none/);

    const deckShort = media(appCss, '(max-height: 720px)');
    const deckPhone = media(appCss, '(max-width: 400px)');
    expect(deckShort).toMatch(/\.ww-recall-hint\s*\{[^}]*display:\s*block/);
    expect(deckShort).toMatch(/\.ww-recall-reteach\s*\{[^}]*display:\s*flex/);
    expect(deckShort).not.toMatch(/\.ww-recall-hint\s*\{[^}]*display:\s*none/);
    expect(deckPhone).toMatch(/\.ww-recall-reteach\s*\{[^}]*display:\s*flex/);
    expect(deckPhone).not.toMatch(/\.ww-recall-reteach p\s*\{[^}]*display:\s*none/);
  });
});
