import { describe, expect, it } from 'vitest';
import { ROOTS, rootId } from '../data/roots';
import {
  WORD_BUILDER_MS,
  catalogRootForPiece,
  safePieceMean,
  wordBuilderForCorrectAnswer,
  wordBuilderFromWord,
} from './wordBuilder';
import { parseWordSplit, pieceLetterAlts, pieceMatchesRoot } from './wordParts';

const bio = ROOTS.find((r) => r.root === 'Bio')!;
const able = ROOTS.find((r) => r.root === 'Able')!;
const inNot = ROOTS.find((r) => r.root === 'In-')!;
const cred = ROOTS.find((r) => r.root === 'Cred')!;
const un = ROOTS.find((r) => r.root === 'Un')!;
const per = ROOTS.find((r) => r.root === 'Per')!;
const para = ROOTS.find((r) => r.root === 'Para')!;
const quint = ROOTS.find((r) => r.root === 'Quint')!;
const gyn = ROOTS.find((r) => r.root === 'Gyn')!;
const icon = ROOTS.find((r) => r.root === 'Icon')!;
const syn = ROOTS.find((r) => r.root === 'Syn')!;

const fresh = new Set<string>();

function foldLetters(value: string): string {
  return value.replace(/[^a-z]/gi, '').toLowerCase();
}

/** Joined tile letters include the highlight (slash pairs count either spelling). */
function joinedTilesMatchHighlight(
  pieces: ReturnType<typeof parseWordSplit>,
  hl: string,
  root: string,
): boolean {
  const highlight = foldLetters(hl);
  if (!highlight) return false;
  const joined = pieces.map((piece) => foldLetters(piece.letters)).join('');
  if (joined.includes(highlight)) return true;
  return pieces.some(
    (piece) =>
      pieceLetterAlts(piece.letters).includes(highlight) ||
      pieceMatchesRoot(piece.letters, root, hl),
  );
}

describe('word-builder moment', () => {
  it('snaps Biology tiles from authored hl/b without inventing pieces', () => {
    const biology = bio.words.find((w) => w.w === 'Biology')!;
    const moment = wordBuilderFromWord(biology, bio, new Set([rootId(bio)]));
    expect(moment).not.toBeNull();
    expect(moment!.word).toBe('Biology');
    expect(moment!.apartLabel).toBe('bio · -logy');
    expect(moment!.tiles.map((t) => t.letters)).toEqual(['bio', '-logy']);
    expect(moment!.tiles[0]?.highlight).toBe(true);
    expect(moment!.tiles[0]?.mean).toBe('life');
    expect(moment!.durationMs).toBe(WORD_BUILDER_MS);
    expect(moment!.durationMs).toBeGreaterThanOrEqual(600);
    expect(moment!.durationMs).toBeLessThanOrEqual(900);
  });

  it('keeps affix hyphens on prefix and suffix cards', () => {
    const flexible = able.words.find((w) => w.w === 'Flexible')!;
    const moment = wordBuilderFromWord(flexible, able, new Set([rootId(able)]));
    expect(moment!.tiles.map((t) => t.letters)).toEqual(['flex', '-ible']);
    expect(moment!.tiles[1]?.role).toBe('suffix');
    expect(moment!.tiles[1]?.highlight).toBe(true);
    expect(moment!.tiles[1]?.mean).toBe('can be');

    const invisible = inNot.words.find((w) => w.w === 'Invisible')!;
    const prefixMoment = wordBuilderFromWord(invisible, inNot, new Set([rootId(inNot)]));
    expect(prefixMoment!.tiles[0]?.letters).toBe('in');
    expect(prefixMoment!.tiles[0]?.role).toBe('prefix');
    expect(prefixMoment!.tiles[0]?.highlight).toBe(true);
    expect(prefixMoment!.tiles[0]?.mean).toBe('not');

    const unfair = un.words.find((w) => w.w === 'Unfair')!;
    const unMoment = wordBuilderFromWord(unfair, un, new Set([rootId(un)]));
    expect(unMoment!.tiles[0]?.role).toBe('prefix');
    expect(unMoment!.apartLabel).toBe('un · fair');
  });

  it('does not reveal an unplayed root meaning on another card’s tiles', () => {
    const incredible = cred.words.find((w) => w.w === 'Incredible')!;
    expect(incredible.b).toContain('cred (believe)');
    const moment = wordBuilderFromWord(incredible, cred, new Set([rootId(cred)]));
    expect(moment!.tiles.map((t) => t.letters)).toEqual(['in', 'cred']);
    const credTile = moment!.tiles.find((t) => t.letters === 'cred')!;
    expect(credTile.mean).toBe('believe');
    const inTile = moment!.tiles.find((t) => t.letters === 'in')!;
    // In- is a catalog prefix the kid has not played — hide "not".
    expect(catalogRootForPiece('in')?.root).toBe('In-');
    expect(inTile.mean).toBeNull();
    expect(moment!.apartLabel).not.toMatch(/not/i);
    expect(JSON.stringify(moment!.tiles)).not.toMatch(/not/i);

    const credible = cred.words.find((w) => w.w === 'Credible')!;
    const ableHidden = wordBuilderFromWord(credible, cred, new Set([rootId(cred)]));
    const ible = ableHidden!.tiles.find((t) => t.letters === '-ible')!;
    expect(catalogRootForPiece('-ible')?.root).toBe('Able');
    expect(ible.mean).toBeNull();
    expect(ible.role).toBe('suffix');

    const ablePlayed = wordBuilderFromWord(
      credible,
      cred,
      new Set([rootId(cred), rootId(able)]),
    );
    expect(ablePlayed!.tiles.find((t) => t.letters === '-ible')?.mean).toBeNull();
    // Able's authored gloss on Cred's card is bare "-ible" with no parenthetical.
    expect(parseWordSplit(credible.b).find((p) => p.letters === '-ible')?.mean).toBeNull();
  });

  it('hides Cred’s believe gloss when Cred is not the active played root', () => {
    const piece = parseWordSplit('in (not) + cred (believe)')[1]!;
    expect(safePieceMean(piece, inNot, fresh)).toBeNull();
    expect(safePieceMean(piece, cred, fresh)).toBe('believe');
    expect(safePieceMean(piece, cred, new Set([rootId(cred)]))).toBe('believe');
  });

  it('builds a moment after a correct meaning beat from the card’s example words', () => {
    const moment = wordBuilderForCorrectAnswer({
      root: bio,
      completed: new Set([rootId(bio)]),
    });
    expect(moment?.word).toBe('Biology');
    expect(moment?.tiles.length).toBeGreaterThanOrEqual(2);
  });

  it('uses the beat’s school word and split when the quiz names them', () => {
    const moment = wordBuilderForCorrectAnswer({
      root: able,
      word: 'Readable',
      split: 'read + -able (can be)',
      completed: new Set([rootId(able)]),
    });
    expect(moment?.word).toBe('Readable');
    expect(moment?.apartLabel).toBe('read · -able');
    expect(moment?.tiles[1]?.role).toBe('suffix');
  });

  it('returns null when a word has only one authored piece', () => {
    const ex = ROOTS.find((r) => r.words.some((w) => w.w === 'Exit'))!;
    const exitWord = ex.words.find((w) => w.w === 'Exit')!;
    expect(parseWordSplit(exitWord.b)).toHaveLength(1);
    expect(wordBuilderFromWord(exitWord, ex, fresh)).toBeNull();
  });

  it('shows Able’s can-be gloss on a suffix tile once Able is the active root', () => {
    const flexible = able.words.find((w) => w.w === 'Flexible')!;
    const moment = wordBuilderFromWord(flexible, able, fresh);
    expect(moment!.tiles.find((t) => t.letters === '-ible')?.mean).toBe('can be');
  });
});

describe('word-builder catalog tiles (441 roots)', () => {
  it('keeps the SAT/ACT batch cards the gate named', () => {
    expect(ROOTS.length).toBe(441);
    for (const root of [per, para, quint, gyn, icon, syn]) {
      expect(root, root?.root).toBeTruthy();
      expect(root!.words).toHaveLength(3);
    }
    const symphony = syn.words.find((w) => w.w === 'Symphony')!;
    expect(symphony.hl).toBe('Sym');
    expect(parseWordSplit(symphony.b).map((p) => p.letters)).toEqual(['sym', 'phon']);
    expect(pieceMatchesRoot('sym', syn.root, symphony.hl)).toBe(true);

    const gynecology = gyn.words.find((w) => w.w === 'Gynecology')!;
    expect(gynecology.hl).toBe('Gyneco');
    expect(parseWordSplit(gynecology.b)[0]?.letters).toBe('gyneco');
  });

  it('builds at least one non-empty tile per example word, and joined tiles match the highlight', () => {
    expect(ROOTS.length).toBe(441);
    for (const root of ROOTS) {
      for (const word of root.words) {
        const pieces = parseWordSplit(word.b);
        expect(pieces.length, `${root.root} ${word.w}`).toBeGreaterThan(0);
        for (const piece of pieces) {
          expect(piece.letters.trim(), `${root.root} ${word.w} :: ${word.b}`).not.toBe('');
          expect(
            pieceLetterAlts(piece.letters).length,
            `empty tile ${root.root} ${word.w} :: ${piece.letters}`,
          ).toBeGreaterThan(0);
        }
        expect(
          joinedTilesMatchHighlight(pieces, word.hl, root.root),
          `${root.root} ${word.w} hl=${word.hl} b=${word.b}`,
        ).toBe(true);

        // Single-piece words still parse; multi-piece words feed the snap moment.
        if (pieces.length >= 2) {
          const moment = wordBuilderFromWord(word, root, fresh);
          expect(moment, `${root.root} ${word.w}`).not.toBeNull();
          expect(moment!.tiles.every((tile) => tile.letters.trim() !== '')).toBe(true);
          expect(
            joinedTilesMatchHighlight(
              moment!.tiles.map((tile) => ({ letters: tile.letters, mean: tile.mean })),
              word.hl,
              root.root,
            ),
          ).toBe(true);
        }
      }
    }
  });
});
