/**
 * The other piece of a school word.
 *
 * Biology is bio (life) + -logy (study of). Root quizzes already ask what
 * the root means and what the whole word means. This asks what the other
 * piece means — only a parenthetical the catalog already wrote. Bare pieces
 * (angle, way, view) and tiny glue glosses (of, do, in) are not questions.
 */
import type { Root } from '../data/roots.data';
import { shuffleWith } from './daily';
import { canon } from './distractors';
import { carriesInflection } from './promptFace';

export interface WordPiece {
  /** Letters as written, e.g. "-logy" or "graph". */
  letters: string;
  /** Parenthetical meaning, or null when the catalog left it off. */
  mean: string | null;
}

export interface OtherPart {
  word: string;
  split: string;
  letters: string;
  mean: string;
}

/**
 * One piece's letters: optional leading `-` (suffix), optional trailing `-`
 * (prefix), and slash pairs like `syn/sym` or `syn-/sym-` for cards that
 * teach two spellings of the same root.
 */
const PIECE_RE = /^(-?[A-Za-z]+-?(?:\/-?[A-Za-z]+-?)*)\s*(?:\(([^)]+)\))?$/;

/** Glue glosses are shorter than a meaning a kid can choose. */
const MIN_PART_MEAN = 3;

export function parseWordSplit(split: string): WordPiece[] {
  const text = split.replace(/\s+/g, ' ').trim();
  if (!text) return [];
  return text.split(/\s+\+\s+/).map((chunk) => {
    const raw = chunk.trim();
    const match = PIECE_RE.exec(raw);
    if (!match) return { letters: raw, mean: null };
    const mean = match[2]?.replace(/\s+/g, ' ').trim() || null;
    return { letters: match[1]!, mean };
  });
}

function foldLetters(value: string): string {
  return value.replace(/[^a-z]/gi, '').toLowerCase();
}

/** Letter variants inside a slash pair — `syn/sym` → ["syn", "sym"]. */
export function pieceLetterAlts(letters: string): string[] {
  return letters
    .split('/')
    .map((part) => foldLetters(part))
    .filter(Boolean);
}

/** True when this piece is the root under study (hl or the root name). */
export function pieceMatchesRoot(letters: string, root: string, hl: string): boolean {
  const pieceAlts = pieceLetterAlts(letters);
  if (pieceAlts.length === 0) return false;
  const highlight = foldLetters(hl);
  if (highlight && pieceAlts.includes(highlight)) return true;
  const rootAlts = pieceLetterAlts(root);
  return rootAlts.some((rootLetters) => pieceAlts.includes(rootLetters));
}

/** A parenthetical long enough to be a real choice. Null when it is not. */
export function usablePartMean(mean: string | null | undefined): string | null {
  const text = mean?.replace(/\s+/g, ' ').trim() ?? '';
  if (text.length < MIN_PART_MEAN) return null;
  return text;
}

/**
 * Pieces that are not the root, with an authored meaning that is not the
 * root's own meaning. No invented gloss for a bare piece.
 */
export function otherPartsForRoot(root: Root): OtherPart[] {
  const out: OtherPart[] = [];
  for (const item of root.words) {
    const pieces = parseWordSplit(item.b);
    const rootPieces = pieces.filter((piece) => pieceMatchesRoot(piece.letters, root.root, item.hl));
    if (rootPieces.length < 1) continue;
    for (const piece of pieces) {
      if (rootPieces.includes(piece)) continue;
      const mean = usablePartMean(piece.mean);
      if (!mean) continue;
      if (canon(mean) === canon(root.mean)) continue;
      out.push({
        word: item.w.replace(/\s+/g, ' ').trim(),
        split: item.b.replace(/\s+/g, ' ').trim(),
        letters: piece.letters,
        mean,
      });
    }
  }
  return out;
}

const PIECE_GLUE = new Set(['of', 'that']);

/**
 * Whole piece tiles that are one idea, and too common inside a gloss
 * to share the catalog synonym list. "as with a needle" is not together.
 * "far away" is not apart. "without" is not with, and "not" is not apart.
 */
const PIECE_ONLY_GROUPS: string[][] = [
  ['together', 'with'],
  ['not', 'without'],
  ['apart', 'away'],
];

const PIECE_ONLY = new Map<string, string>();
for (const group of PIECE_ONLY_GROUPS) {
  for (const word of group) PIECE_ONLY.set(word, group[0]!);
}

function pieceHeads(label: string): string[] {
  return label
    .toLowerCase()
    .split('/')
    .map((part) => {
      const words = part.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
      while (words.length > 1 && PIECE_GLUE.has(words[words.length - 1]!)) words.pop();
      return words.join(' ');
    })
    .filter(Boolean);
}

/**
 * True when two piece glosses are the same idea a kid would accept.
 * "study of" is study. "writing" is write. "written" is write.
 * "makes" is make. "voice/call" is voice, and voice is sound.
 * "land" is earth. "meat" is flesh. "little" is small.
 * "built" is build. "back" is again. "trust" is believe.
 * "feel" is touch. "bear" is carry. "brain" is nerve, not head.
 * "writing" is record, and letter. "alone" is one. "closed" is shut.
 * "world" is universe. "art" is skill. "free" is loosen.
 * "chief" is rule, and "ruler" is rule. "harsh" is bad.
 * "larger" is large. "thrown" is throw. "strange" is stranger.
 * "better" is good. "worst" is bad. "sail" and "ship" are sailor.
 * "dead" is death. "sight" is see. "same" is equal. "through" is across.
 * "yield" is go. "underworld" is earth. "higher" is above.
 * "difference" is different. "please" is calm. "limit" is end.
 * "sacred" is holy. "fatherland" is father. "warlike" is war.
 * "dying" is death. "judgment" and "decision" are judge.
 * "natural" is nature. "lives" is life. "high" is above.
 * "actor" and "acting" are act. "forward" is forth. "joint" is join.
 * "person" is people. "view" is see, and look. "can be" is able to be.
 * "best" is good. "million" is huge. "doer" is doing. "healing" is cure.
 * "grand" is great. "words" is study, and reason. "study of" is study.
 * "with" is together. "without" is not. "away" is apart.
 * "doing" is not make, and a doer is not make.
 * "break down" is not down, and not broken. "without" is not with.
 * "not" is not apart. "putting together" is not together.
 * "as with a needle" is not a piece tile, and "far away" is not one.
 * "human" is not people, and "together" is not joint.
 * "kinship" is not a ship, and "worship" is not a ship.
 * "underworld" is not under, and not world. "up close" is not shut.
 * "light" is not lift. "power" is not rule.
 * "a safe level" is not equal. "self" is not same. "higher" is not lift.
 * Those stay different choices, so they can still sit beside each other.
 */
export function samePieceIdea(a: string, b: string): boolean {
  const left = pieceHeads(a);
  const right = pieceHeads(b);
  for (const x of left) {
    for (const y of right) {
      if (x === y || canon(x) === canon(y)) return true;
      const leftIdea = PIECE_ONLY.get(x);
      if (leftIdea && leftIdea === PIECE_ONLY.get(y)) return true;
      if (!x.includes(' ') && !y.includes(' ') && (carriesInflection(x, y) || carriesInflection(y, x))) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Wrong tiles for "what does this piece mean?".
 * A rival that is the same idea as the answer — study next to study of —
 * is not a choice. Pools are tried in order, the same way other distractors
 * fall back from the open tier to the full catalog.
 */
export function pickPartDistractors(
  pools: readonly (readonly Root[])[],
  n: number,
  exclude: readonly string[],
  rng: () => number = Math.random,
): string[] {
  if (n <= 0) return [];
  const banned = exclude.map((label) => label.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const out: string[] = [];
  const seen = new Set<string>();
  for (const pool of pools) {
    for (const label of shuffleWith(partMeanLabels(pool), rng)) {
      const key = canon(label);
      if (seen.has(key)) continue;
      if (banned.some((item) => canon(item) === key || samePieceIdea(item, label))) continue;
      if (out.some((item) => samePieceIdea(item, label))) continue;
      seen.add(key);
      out.push(label);
      if (out.length >= n) return out;
    }
  }
  return out;
}

/** Unique authored piece-meanings, for wrong tiles. Includes root-piece glosses. */
export function partMeanLabels(roots: readonly Root[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const root of roots) {
    for (const item of root.words) {
      for (const piece of parseWordSplit(item.b)) {
        const mean = usablePartMean(piece.mean);
        if (!mean) continue;
        const key = canon(mean);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(mean);
      }
    }
  }
  return out;
}

export function partAsk(word: string, letters: string): string {
  const name = word.replace(/\s+/g, ' ').trim();
  const part = letters.replace(/\s+/g, ' ').trim();
  if (name && part) return `In ${name}, what does ${part} mean?`;
  if (part) return `What does ${part} mean?`;
  return 'What does the other part mean?';
}

export function partTeach(word: string, letters: string, mean: string, split: string): string {
  const name = word.replace(/\s+/g, ' ').trim();
  const part = letters.replace(/\s+/g, ' ').trim();
  const spoken = mean.replace(/\s+/g, ' ').trim();
  const built = split.replace(/\s+/g, ' ').trim();
  const head = part && spoken ? `${part} means ${spoken}.` : spoken;
  if (name && built) return `${head} ${name} is built from ${built}.`.trim();
  return head || 'That is the other part.';
}

export function partYesLine(letters: string, mean: string): string {
  const part = letters.replace(/\s+/g, ' ').trim();
  const spoken = mean.replace(/\s+/g, ' ').trim();
  if (!part || !spoken) return 'Yes — you got it.';
  return `Yes — ${part} means ${spoken}.`;
}

export function partMissLine(letters: string, mean: string, word?: string): string {
  const name = word?.replace(/\s+/g, ' ').trim();
  const part = letters.replace(/\s+/g, ' ').trim();
  const spoken = mean.replace(/\s+/g, ' ').trim();
  if (!part || !spoken) return 'Nope — try the next one.';
  if (name) return `Nope — in ${name}, ${part} means ${spoken}.`;
  return `Nope — ${part} means ${spoken}.`;
}

export interface BuildPick {
  word: string;
  split: string;
  /** Other words on this card. A different split, so only one tile is right. */
  siblings: string[];
}

/**
 * Which school word these pieces build. Wrong tiles are the other words
 * on the same card — not Geography next to Biology, which a kid can
 * answer by spotting "bio" and ignoring -logy.
 */
export function buildPicksForRoot(root: Root): BuildPick[] {
  const items = root.words.flatMap((item) => {
    const word = item.w.replace(/\s+/g, ' ').trim();
    const split = item.b.replace(/\s+/g, ' ').trim();
    if (!word || !split) return [];
    if (split.toLowerCase().includes(word.toLowerCase())) return [];
    return [{ word, split }];
  });
  const out: BuildPick[] = [];
  for (const item of items) {
    const siblings: string[] = [];
    const seen = new Set<string>();
    for (const other of items) {
      if (other.word.toLowerCase() === item.word.toLowerCase()) continue;
      if (other.split.toLowerCase() === item.split.toLowerCase()) continue;
      const key = other.word.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      siblings.push(other.word);
    }
    if (siblings.length < 1) continue;
    out.push({ word: item.word, split: item.split, siblings });
  }
  return out;
}

/** Giant type: the pieces, not the school word and not the root name. */
export function buildBig(split: string): string {
  const letters = parseWordSplit(split)
    .map((piece) => piece.letters)
    .filter(Boolean);
  if (letters.length >= 2) return letters.join(' + ');
  return split.replace(/\s+/g, ' ').trim();
}

/**
 * Question line. Same letters as the giant word — `bio + -logy`, not
 * `bio (life) + -logy (study of)`. The glosses name the word; they
 * belong on the Yes and the miss, after the tap.
 */
export function buildAsk(split: string): string {
  const pieces = buildBig(split)
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!pieces) return 'Which word do these pieces build?';
  return `Which word is built from ${pieces}?`;
}

export function buildTeach(word: string, split: string): string {
  const name = word.replace(/\s+/g, ' ').trim();
  const parts = split.replace(/\s+/g, ' ').trim();
  if (name && parts) return `${name} is built from ${parts}.`;
  return name || parts || 'That word is built from these pieces.';
}

export function buildYesLine(word: string, split: string): string {
  const name = word.replace(/\s+/g, ' ').trim();
  const parts = split.replace(/\s+/g, ' ').trim();
  if (!name) return 'Yes — you got it.';
  if (!parts) return `Yes — ${name}.`;
  return `Yes — ${name}. Built from ${parts}.`;
}

export function buildMissLine(word: string, split: string): string {
  const name = word.replace(/\s+/g, ' ').trim();
  const parts = split.replace(/\s+/g, ' ').trim();
  if (!name || !parts) return 'Nope — try the next one.';
  return `Nope — ${parts} builds ${name}.`;
}

/**
 * Which-word beat — the school word they were asked to pick.
 * "Bio means life" is the root hint, not the answer.
 */
export function wordYesLine(word: string, split?: string): string {
  const name = word.replace(/\s+/g, ' ').trim();
  const parts = split?.replace(/\s+/g, ' ').trim() ?? '';
  if (!name) return 'Yes — you got it.';
  if (!parts) return `Yes — ${name}.`;
  return buildYesLine(name, parts);
}

/** Miss on that same beat — the right word first, then how it is built. */
export function wordMissLine(word: string, split?: string): string {
  const name = word.replace(/\s+/g, ' ').trim();
  const parts = split?.replace(/\s+/g, ' ').trim() ?? '';
  if (!name) return 'Nope — try the next one.';
  if (!parts) return `Nope — ${name}.`;
  return `Nope — ${name}. Built from ${parts}.`;
}
