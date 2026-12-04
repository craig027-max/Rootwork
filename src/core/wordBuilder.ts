/**
 * Word-builder moment — after a correct quiz tap, the example word's
 * morpheme tiles (from authored `hl` / `b`) snap into the school word.
 *
 * Meanings stay off any catalog root the kid has not played yet. The
 * active quiz root may show its piece gloss (they just got it right).
 * Affix cards keep their prefix / suffix hyphens on the tiles.
 */
import { ROOTS, rootId, type Root } from '../data/roots';
import type { RootWord } from '../data/roots.data';
import { lessonPlayed } from './playedMean';
import { parseWordSplit, pieceLetterAlts, pieceMatchesRoot, type WordPiece } from './wordParts';

/** House snap length — short enough that Next is never waiting on it. */
export const WORD_BUILDER_MS = 750;

export type WordBuilderRole = 'prefix' | 'suffix' | 'root' | 'stem';

export interface WordBuilderTile {
  /** Letters as authored, e.g. "in", "-ible", "cred". */
  letters: string;
  /** Spoiler-safe piece gloss, or null when hidden / absent. */
  mean: string | null;
  /** True when this piece is the root under study (hl / root name). */
  highlight: boolean;
  role: WordBuilderRole;
}

export interface WordBuilderMoment {
  word: string;
  tiles: WordBuilderTile[];
  /** Middot join of tile letters — `in · cred · -ible`. */
  apartLabel: string;
  durationMs: number;
}

function foldLetters(value: string): string {
  return value.replace(/[^a-z]/gi, '').toLowerCase();
}

function clean(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

/** Map a piece's letters onto a catalog root when one owns those letters. */
export function catalogRootForPiece(letters: string): Root | undefined {
  const pieceAlts = pieceLetterAlts(letters);
  if (pieceAlts.length === 0) return undefined;

  for (const root of ROOTS) {
    if (pieceMatchesRoot(letters, root.root, root.root)) return root;
    for (const item of root.words) {
      if (pieceMatchesRoot(letters, root.root, item.hl)) return root;
    }
  }

  // Soft match: "logy" → Log when hl is "logy" on Biology under Log.
  // Slash pairs: "sym" on a Syn/Sym card, or authored `syn/sym`.
  for (const root of ROOTS) {
    const rootAlts = pieceLetterAlts(root.root);
    if (rootAlts.some((alt) => pieceAlts.includes(alt))) return root;
    if (
      root.words.some((item) => {
        const hl = foldLetters(item.hl);
        return hl !== '' && pieceAlts.includes(hl);
      })
    ) {
      return root;
    }
  }
  return undefined;
}

function isPrefixRoot(root: Root): boolean {
  if (root.root.endsWith('-')) return true;
  return /\bis a prefix\b/i.test(root.lead);
}

function isSuffixRoot(root: Root): boolean {
  if (root.root.startsWith('-')) return true;
  return /\bis a suffix\b/i.test(root.lead);
}

function tileRole(letters: string, highlight: boolean, mapped: Root | undefined): WordBuilderRole {
  const raw = clean(letters);
  if (raw.startsWith('-') || (mapped && isSuffixRoot(mapped))) return 'suffix';
  if (raw.endsWith('-') || (mapped && isPrefixRoot(mapped))) return 'prefix';
  if (highlight) return 'root';
  return 'stem';
}

/**
 * Show a piece gloss only when it cannot spoil an unplayed root card.
 * Unmapped glosses (bare stems) stay — they are not another root's meaning.
 */
export function safePieceMean(
  piece: WordPiece,
  activeRoot: Root,
  completed: ReadonlySet<string>,
): string | null {
  const authored = piece.mean?.replace(/\s+/g, ' ').trim() || null;
  if (!authored) return null;

  const mapped = catalogRootForPiece(piece.letters);
  if (!mapped) return authored;

  if (mapped.root === activeRoot.root) return authored;
  if (lessonPlayed(rootId(mapped), completed)) return authored;
  return null;
}

function tilesForWord(
  word: Pick<RootWord, 'w' | 'hl' | 'b'>,
  activeRoot: Root,
  completed: ReadonlySet<string>,
): WordBuilderTile[] | null {
  const pieces = parseWordSplit(word.b);
  if (pieces.length < 2) return null;

  return pieces.map((piece) => {
    const highlight = pieceMatchesRoot(piece.letters, activeRoot.root, word.hl);
    const mapped = catalogRootForPiece(piece.letters);
    return {
      letters: clean(piece.letters),
      mean: safePieceMean(piece, activeRoot, completed),
      highlight,
      role: tileRole(piece.letters, highlight, mapped),
    };
  });
}

/** Build the moment for one authored school word. Null when there are not two pieces. */
export function wordBuilderFromWord(
  word: Pick<RootWord, 'w' | 'hl' | 'b'>,
  activeRoot: Root,
  completed: ReadonlySet<string>,
): WordBuilderMoment | null {
  const name = clean(word.w);
  if (!name) return null;
  const tiles = tilesForWord(word, activeRoot, completed);
  if (!tiles || tiles.length < 2) return null;
  return {
    word: name,
    tiles,
    apartLabel: tiles.map((tile) => tile.letters).join(' · '),
    durationMs: WORD_BUILDER_MS,
  };
}

function wordEntry(
  root: Root,
  word?: string,
  split?: string,
): Pick<RootWord, 'w' | 'hl' | 'b'> | null {
  const want = word ? clean(word) : '';
  if (want) {
    const item = root.words.find((w) => clean(w.w).toLowerCase() === want.toLowerCase());
    if (item) {
      return {
        w: item.w,
        hl: item.hl,
        b: split && clean(split) ? clean(split) : item.b,
      };
    }
    if (split && clean(split)) {
      return { w: want, hl: root.root, b: clean(split) };
    }
  }

  for (const item of root.words) {
    if (parseWordSplit(item.b).length >= 2) return item;
  }
  return null;
}

/**
 * After a correct quiz tap. Uses the beat's school word when present;
 * otherwise the first multi-piece example on the card (meaning beats).
 */
export function wordBuilderForCorrectAnswer(input: {
  root: Root;
  word?: string | null;
  split?: string | null;
  completed: ReadonlySet<string>;
}): WordBuilderMoment | null {
  const entry = wordEntry(input.root, input.word ?? undefined, input.split ?? undefined);
  if (!entry) return null;
  return wordBuilderFromWord(entry, input.root, input.completed);
}
