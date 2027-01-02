/**
 * Deck first-lesson flow: after a correct recall, pick the next card the
 * same way the Next button does (`neighborOpenable(+1)`), or send them home
 * with a small "Starter done" line when the openable set is finished.
 *
 * Pure — Deck.tsx owns the timer and the store writes.
 */

import { ROOTS, ROOTS_BY_ID, neighborOpenable, rootId, type Root, type RootId } from '../data/roots';
import type { HearBeatChip } from './hearBeats';
import { rushGlossMissLine } from './rushRecap';
import { meaningSitsInAnswer, spellsChoice } from './promptFace';
import { speakablePronunciation } from './speak';
import { shortWordDef } from './wordDef';
import {
  buildBig,
  buildMissLine,
  buildYesLine,
  partMissLine,
  partYesLine,
  wordMissLine,
  wordYesLine,
} from './wordParts';

/** Quiet pause so a kid can read the one-line win before the next card. */
export const SUCCESS_BEAT_MS = 900;

/**
 * Fallback when a Yes clip is listed but the element has no duration yet
 * (Safari before `loadedmetadata`). Trimmed Bio Yes is ~1.9s; 2.2s was
 * enough before Hear grew 0.6s beats. Prefer the live remaining time.
 */
export const SUCCESS_BEAT_WITH_CLIP_MS = 2200;

/** Safety cap so a missing `ended` on Phone Safari cannot hang the lesson. */
export const ADVANCE_ENDED_FALLBACK_MS = 10_000;

/**
 * How long to hold the Yes beat. When we know the playing clip length
 * (Hear leftover or a long 3-beat Yes), use that so Geo cannot slam over it.
 */
export function successBeatMs(
  hasYesClip: boolean,
  clipDurationMs?: number | null,
): number {
  if (clipDurationMs != null && Number.isFinite(clipDurationMs) && clipDurationMs > 0) {
    return Math.max(SUCCESS_BEAT_MS, Math.round(clipDurationMs));
  }
  return hasYesClip ? SUCCESS_BEAT_WITH_CLIP_MS : SUCCESS_BEAT_MS;
}

export type AdvanceGate = {
  /** ms since the correct tap (or remount re-arm). */
  elapsedMs: number;
  hasYesClip: boolean;
  playing: boolean;
  remainingMs: number | null;
  /** Current element has ended (or there was nothing to wait for). */
  playbackEnded: boolean;
};

export type AdvanceDecision =
  | { action: 'fire' }
  | { action: 'wait'; ms: number }
  | { action: 'wait-ended' };

/**
 * Bio correct → do not open Geo while Bio's Hear/Yes is still playing.
 * After the clip ends, keep the 900ms read beat if it has not elapsed.
 */
export function decideCorrectAdvance(gate: AdvanceGate): AdvanceDecision {
  const minLeft = Math.max(0, SUCCESS_BEAT_MS - gate.elapsedMs);

  if (gate.playing) {
    if (gate.remainingMs != null && gate.remainingMs > 0) {
      return { action: 'wait', ms: Math.max(minLeft, gate.remainingMs) };
    }
    return minLeft > 0 ? { action: 'wait', ms: minLeft } : { action: 'wait-ended' };
  }

  if (!gate.playbackEnded && gate.hasYesClip) {
    const fallbackLeft = Math.max(0, SUCCESS_BEAT_WITH_CLIP_MS - gate.elapsedMs);
    if (fallbackLeft > 0 || minLeft > 0) {
      return { action: 'wait', ms: Math.max(minLeft, fallbackLeft) };
    }
    return { action: 'fire' };
  }

  return minLeft > 0 ? { action: 'wait', ms: minLeft } : { action: 'fire' };
}

export interface AdvanceWaitHooks {
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  isPlaying: () => boolean;
  remainingMs: () => number | null;
  whenEnded: () => Promise<void>;
  cancelled: () => boolean;
}

/**
 * Hold until decideCorrectAdvance says fire. The next root must not open
 * (or start its Hear) over leftover Bio audio. Deck now waits for a tap
 * after this; the wait only says when that tap may proceed.
 */
export async function waitOutCorrectAdvance(
  opts: { hasYesClip: boolean; startedAt: number },
  hooks: AdvanceWaitHooks,
): Promise<'fire' | 'cancel'> {
  let playbackEnded = !hooks.isPlaying() && !opts.hasYesClip;

  while (!hooks.cancelled()) {
    const decision = decideCorrectAdvance({
      elapsedMs: hooks.now() - opts.startedAt,
      hasYesClip: opts.hasYesClip,
      playing: hooks.isPlaying(),
      remainingMs: hooks.remainingMs(),
      playbackEnded: playbackEnded && !hooks.isPlaying(),
    });

    if (decision.action === 'fire') return 'fire';

    if (decision.action === 'wait-ended') {
      let ended = false;
      await Promise.race([
        hooks.whenEnded().then(() => {
          ended = true;
          playbackEnded = true;
        }),
        hooks.sleep(ADVANCE_ENDED_FALLBACK_MS),
      ]);
      if (!hooks.isPlaying()) playbackEnded = true;
      // Phone Safari never fired `ended` — open rather than hang.
      if (!ended && hooks.isPlaying()) return 'fire';
      continue;
    }

    await Promise.race([
      hooks.sleep(decision.ms),
      hooks.whenEnded().then(() => {
        playbackEnded = true;
      }),
    ]);
    if (!hooks.isPlaying()) playbackEnded = true;
  }

  return 'cancel';
}

export type AfterCorrectRecall =
  | { kind: 'next'; id: RootId; line: string }
  | { kind: 'home'; line: string };

/**
 * How a card opens. `teach` is Play / Next / index (examples + I know this).
 * `recall` is the post-Yes next-tap — skip examples, stay in the quiz loop.
 * `remember` is Home's one-beat retention: named root, then Home — never Geo.
 * `find` is Browse's school-word tap: open Biology on Bio, then the catalog.
 * `asked` is a Daily / Rush result chip that named a school word: open that
 * word, then Home — not the root quiz, and not the catalog.
 */
export type DeckEntry = 'teach' | 'recall' | 'remember' | 'find' | 'asked';

/** Quiz-loop entries skip examples. Remember is one beat; recall continues. */
export function isRecallEntry(entry: DeckEntry): boolean {
  return entry === 'recall' || entry === 'remember';
}

/** Browse school-word tap — look at the word, then the catalog. */
export function isFindEntry(entry: DeckEntry): boolean {
  return entry === 'find';
}

/** School-word card — Browse find, or a result chip that named that word. */
export function isSchoolWordEntry(entry: DeckEntry): boolean {
  return entry === 'find' || entry === 'asked';
}

/** In-flight Yes beat. Lives in the store so a remount cannot wipe it into examples. */
export interface CorrectAdvance {
  fromId: RootId;
  dest: AfterCorrectRecall;
}

export interface RecallOnCard {
  win: string | null;
  rootId?: RootId;
}

export interface LessonView {
  recall: RecallOnCard | null;
  currentRootId: RootId | null;
  entry: DeckEntry;
  correctAdvance: CorrectAdvance | null;
}

/** One kid-safe sentence. No fanfare, no scolding. */
export function successLine(root: Root): string {
  return `Yes — ${root.root} means ${root.mean}.`;
}

/** Find Yes — Biology, not Bio means life over the school word. */
export function findSuccessLine(word: string, def: string): string {
  const name = word.replace(/\s+/g, ' ').trim();
  const gloss = shortWordDef(def);
  if (!name && !gloss) return 'Yes — you got it.';
  if (!name) return `Yes — ${gloss}.`;
  if (!gloss) return `Yes — ${name}.`;
  return `Yes — ${name}. ${gloss}`;
}

/**
 * After a Remember miss — the meaning, then Home. Not a Try-again dump
 * that pretends the one-beat visit is a quiz they must pass.
 */
export function rememberMissLine(rootName: string, mean: string): string {
  const name = rootName.replace(/\s+/g, ' ').trim();
  const spokenMean = mean.replace(/\s+/g, ' ').trim();
  if (!name || !spokenMean) return "Nope — that's okay.";
  return `Nope — ${name} means ${spokenMean}.`;
}

/**
 * Remember visit lead. A Rush miss is honest — You already own must
 * not sit over Geo after Home / Continue already named Missed Geo.
 * A piece or school-word miss names that question. A which-word miss
 * stays on the root so the answer is not sitting in the lead.
 */
export function rememberLeadLine(
  rootName: string,
  opts: { missed?: boolean; asked?: string; askedKind?: string; answer?: string } = {},
): string {
  const name = rootName.replace(/\s+/g, ' ').trim() || 'this root';
  const asked = opts.asked?.replace(/\s+/g, ' ').trim();
  if (opts.missed && opts.askedKind === 'word') {
    const tile = opts.answer?.replace(/\s+/g, ' ').trim() ?? '';
    const who = tile && spellsChoice(name, tile) ? 'this root' : name;
    return `You missed ${who} in Rush. Tap which word it builds — then Home.`;
  }
  if (opts.missed && asked && asked.toLowerCase() !== name.toLowerCase()) {
    if (opts.askedKind === 'build') {
      return `You missed ${asked} in Rush. Tap which word those pieces build — then Home.`;
    }
    return `You missed ${asked} in Rush. Tap what it means — then Home.`;
  }
  if (opts.missed) return `You missed ${name} in Rush. Tap what it means — then Home.`;
  return `You already own ${name}. Tap what it means — or which word it builds. Then Home.`;
}

/** Remember quiz hint. Rush miss names the miss — not a generic one-tap. */
export function rememberHintLine(
  rootName: string,
  opts: { missed?: boolean; asked?: string; askedKind?: string; answer?: string } = {},
): string {
  const root = rootName.replace(/\s+/g, ' ').trim();
  const asked = opts.asked?.replace(/\s+/g, ' ').trim();
  if (opts.missed && opts.askedKind === 'word') {
    const tile = opts.answer?.replace(/\s+/g, ' ').trim() ?? '';
    if (tile && spellsChoice(root, tile)) return 'Remember — tap the word you missed.';
    return root ? `Remember ${root} — tap the word you missed.` : 'Remember — tap the word you missed.';
  }
  const name = asked || root;
  if (opts.missed) {
    return name ? `Remember ${name} — you missed this in Rush.` : 'Remember — you missed this in Rush.';
  }
  return root
    ? `Remember ${root} — one tap. No shame if you miss.`
    : 'Remember — one tap. No shame if you miss.';
}

/**
 * Chrome name for a replayed miss. The piece, the school word, or the
 * pieces — never the answer tile. A which-word miss stays on the root.
 */
export function rememberedAskName(
  beat: { kind: string; word?: string; part?: string; split?: string } | null | undefined,
  pinned: boolean,
): string | undefined {
  if (!pinned || !beat || beat.kind === 'mean' || beat.kind === 'word') return undefined;
  if (beat.kind === 'part') {
    const part = beat.part?.replace(/\s+/g, ' ').trim();
    return part || undefined;
  }
  if (beat.kind === 'build') {
    const pieces = beat.split ? buildBig(beat.split) : '';
    const name = pieces.replace(/\s+/g, ' ').trim();
    return name || undefined;
  }
  const word = beat.word?.replace(/\s+/g, ' ').trim();
  return word || undefined;
}

/**
 * After a wrong Remember tap. A replayed piece or school word names
 * that answer. A root question stays Geo means earth.
 */
export function rememberAskedTeach(
  rootName: string,
  mean: string,
  beat: {
    kind: string;
    word?: string;
    gloss?: string;
    part?: string;
    partMean?: string;
    split?: string;
  },
): string {
  if (beat.kind === 'word' && beat.word) return wordMissLine(beat.word, beat.split);
  if (beat.kind === 'part' && beat.part && beat.partMean) {
    return partMissLine(beat.part, beat.partMean, beat.word);
  }
  if (beat.kind === 'gloss' && beat.word && beat.gloss) {
    return rushGlossMissLine(beat.word, beat.gloss);
  }
  if (beat.kind === 'build' && beat.word && beat.split) {
    return buildMissLine(beat.word, beat.split);
  }
  return rememberMissLine(rootName, mean);
}

export function starterDoneLine(): string {
  return 'You finished the free set — ask a grown-up to unlock more.';
}

export function allDoneLine(): string {
  return 'You learned every root. Nice work.';
}

/**
 * Where to go after a correct "I know this" tap, and the one line to show
 * during the success beat. Wrong answers never call this — they stay on
 * teach + try again. Remember is a one-beat visit: hold the meaning, then
 * Home — Geo must not open after Remember Bio.
 */
export function afterCorrectRecall(
  fromId: RootId,
  entitled: boolean,
  opts?: {
    entry?: DeckEntry;
    findWord?: string;
    findDef?: string;
    /** School-word beat — Yes names that word, and still opens the next root. */
    glossWord?: string;
    glossDef?: string;
    /** Other-piece beat — Yes names that piece, not the root. */
    part?: string;
    partMean?: string;
    /** Pieces beat — Yes names the school word those pieces build. */
    buildWord?: string;
    buildSplit?: string;
    /** Which-word beat — Yes names that school word, not the root. */
    word?: string;
    wordSplit?: string;
    /** Roots this profile already owns, so Next can land on them. */
    owned?: ReadonlySet<string>;
  },
): AfterCorrectRecall {
  const root = ROOTS_BY_ID[fromId];
  const rootLine = root ? successLine(root) : 'Yes — you got it.';
  const glossWord = opts?.glossWord?.replace(/\s+/g, ' ').trim();
  const glossDef = opts?.glossDef?.replace(/\s+/g, ' ').trim();
  const glossLine = glossWord && glossDef ? findSuccessLine(glossWord, glossDef) : null;
  const partName = opts?.part?.replace(/\s+/g, ' ').trim();
  const partSpoken = opts?.partMean?.replace(/\s+/g, ' ').trim();
  const partLine = partName && partSpoken ? partYesLine(partName, partSpoken) : null;
  const builtWord = opts?.buildWord?.replace(/\s+/g, ' ').trim();
  const builtSplit = opts?.buildSplit?.replace(/\s+/g, ' ').trim();
  const builtLine = builtWord && builtSplit ? buildYesLine(builtWord, builtSplit) : null;
  const pickedWord = opts?.word?.replace(/\s+/g, ' ').trim();
  const pickedSplit = opts?.wordSplit?.replace(/\s+/g, ' ').trim();
  const wordLine = pickedWord ? wordYesLine(pickedWord, pickedSplit) : null;
  if (opts?.entry === 'find' || opts?.entry === 'asked') {
    const word = opts.findWord?.replace(/\s+/g, ' ').trim();
    const def = opts.findDef?.replace(/\s+/g, ' ').trim();
    return { kind: 'home', line: word && def ? findSuccessLine(word, def) : rootLine };
  }
  const line = partLine ?? glossLine ?? builtLine ?? wordLine ?? rootLine;
  if (opts?.entry === 'remember') {
    return { kind: 'home', line };
  }
  const next = neighborOpenable(fromId, 1, entitled, opts?.owned);
  if (next) {
    return { kind: 'next', id: next, line };
  }
  return { kind: 'home', line: entitled ? allDoneLine() : starterDoneLine() };
}

/** Play / Next / index omit `entry` and land on examples. Correct recall must not. */
export function deckEntryForOpen(opts?: { entry?: DeckEntry }): DeckEntry {
  return opts?.entry ?? 'teach';
}

/**
 * Done Daily / Learned recap taps. An owned root is Remember — hold the
 * meaning, then Home. Teach would dump them onto Geo after Yes. Unowned
 * Daily hits stay teach so they can still meet the card.
 */
export function recapDeckEntry(owned: boolean): DeckEntry {
  return owned ? 'remember' : 'teach';
}

/** Resolve a recap chip name to the Remember / teach open. Missing names drop. */
export function recapOpenForRoot(
  name: string,
  completed: ReadonlySet<string>,
): { id: RootId; entry: DeckEntry } | null {
  const trimmed = name.replace(/\s+/g, ' ').trim();
  if (!trimmed) return null;
  const root = ROOTS.find((r) => r.root === trimmed);
  if (!root) return null;
  return recapOpenForId(rootId(root), completed);
}

/**
 * Catalog / index tap. Owned roots are Remember — hold meaning, then Home.
 * Teach would dump them onto Geo after Yes (Browse roots → Bio). Unowned
 * stay teach so they can still meet the card.
 */
export function recapOpenForId(
  id: string,
  completed: ReadonlySet<string>,
): { id: RootId; entry: DeckEntry } | null {
  if (!ROOTS_BY_ID[id]) return null;
  return { id, entry: recapDeckEntry(completed.has(id)) };
}

export interface BrowseOpen {
  id: RootId;
  entry: DeckEntry;
  focusWord?: string;
}

/**
 * Catalog tap. A school-word find opens that word (`find`) — Biology
 * on Bio, then Home. Empty query / root / meaning hits stay Remember
 * or teach so Browse cannot dump Bio → Geo.
 */
export function browseOpenForId(
  id: string,
  completed: ReadonlySet<string>,
  focusWord?: string | null,
): BrowseOpen | null {
  const recap = recapOpenForId(id, completed);
  if (!recap) return null;
  const word = focusWord?.replace(/\s+/g, ' ').trim();
  if (!word) return recap;
  const root = ROOTS_BY_ID[recap.id];
  const onCard = root?.words.some(
    (item) => item.w.replace(/\s+/g, ' ').trim().toLowerCase() === word.toLowerCase(),
  );
  if (!onCard) return recap;
  return { id: recap.id, entry: 'find', focusWord: word };
}

/**
 * Daily / Rush result chip, and a Home Daily peek that names the same
 * question. A school word (Century) opens that word, then Home. The root
 * name, a piece (-ator), an empty title, and a Remember-hero chip stay
 * Remember or teach.
 */
export function askedChipOpen(
  id: string,
  completed: ReadonlySet<string>,
  title?: string | null,
): BrowseOpen | null {
  const recap = recapOpenForId(id, completed);
  if (!recap) return null;
  const root = ROOTS_BY_ID[recap.id];
  const name = title?.replace(/\s+/g, ' ').trim() ?? '';
  if (!root || !name) return recap;
  if (name.toLowerCase() === root.root.toLowerCase()) return recap;
  const opened = browseOpenForId(id, completed, name);
  if (!opened || opened.entry !== 'find' || !opened.focusWord) return recap;
  return { id: opened.id, entry: 'asked', focusWord: opened.focusWord };
}

/** Result-chip aria. A school-word open is not "Remember Century". */
export function resultChipAria(
  open: BrowseOpen | null,
  fallback: string,
  opts: { missed?: boolean } = {},
): string {
  const word =
    open?.entry === 'asked' ? open.focusWord?.replace(/\s+/g, ' ').trim() : '';
  if (!word) return fallback;
  return opts.missed ? `Missed ${word}` : `Open ${word}`;
}

/** After the Yes line, the next card opens in recall — never teach/examples. */
export function entryAfterSuccess(dest: AfterCorrectRecall): DeckEntry {
  return dest.kind === 'next' ? 'recall' : 'teach';
}

/**
 * What the Yes next tap must do. `open` always carries `entry: 'recall'`
 * so `openRoot(id)` (the Next-button default) cannot sneak examples back in.
 */
export function commitCorrectAdvance(
  dest: AfterCorrectRecall,
): { kind: 'open'; id: RootId; entry: 'recall' } | { kind: 'home' } {
  if (dest.kind === 'next') return { kind: 'open', id: dest.id, entry: 'recall' };
  return { kind: 'home' };
}

function recallBelongsToCard(recall: RecallOnCard, currentRootId: RootId | null): boolean {
  if (!recall.rootId) return true;
  return recall.rootId === currentRootId;
}

/** Yes line for this card — from local recall or a store-persisted beat (remount). */
export function winLineOnCard(view: LessonView): string | null {
  const { recall, currentRootId, correctAdvance } = view;
  if (recall?.win && recallBelongsToCard(recall, currentRootId)) return recall.win;
  if (correctAdvance && correctAdvance.fromId === currentRootId) return correctAdvance.dest.line;
  return null;
}

/**
 * Studying hides example chips. Must stay true through the Yes beat and onto
 * the next root's recall — the live #18 bug was `setRecall(null)` on
 * `currentRootId` change, which is `entry: 'teach'` + no recall = examples.
 */
export function isLessonStudying(view: LessonView): boolean {
  const { recall, currentRootId, entry, correctAdvance } = view;
  if (recall !== null && recallBelongsToCard(recall, currentRootId)) return true;
  if (correctAdvance && correctAdvance.fromId === currentRootId) return true;
  return isRecallEntry(entry);
}

export function showExampleWords(view: LessonView): boolean {
  return !isLessonStudying(view);
}

/** Next/prev during the Yes hold would skip the win line and open teach. Ignore them. */
export function allowManualStep(correctAdvance: CorrectAdvance | null): boolean {
  return correctAdvance === null;
}

export interface AfterHearNextTap {
  /** Root Rush on the deck nav. Hidden on the next-Play path (#28–#30). */
  showRush: boolean;
  /**
   * Card + nav Next. Hidden after Hear/Yes so the one tap is I know this
   * (teach), the Yes hold Next (won), or the quiz option (recall). The
   * win-line Next still opens the next root with `entry: 'recall'` —
   * this only removes the competing taps.
   */
  showNextRoot: boolean;
}

/**
 * After Hear/Yes finishes, first-run deck stays on one next tap — no
 * Rush / Daily / Next dump. Same spirit as Home's one Play (#28–#30).
 *
 * `hearFinished` is this card's Hear clip ending. `entry: 'recall'` is the
 * #19 path after the Yes hold: previous Yes finished, kid tapped next,
 * then this root opened. `entry: 'remember'` is Home's one-beat visit —
 * hide Next / Rush so Geo cannot dump over Remember Bio.
 */
export function afterHearNextTap(opts: {
  nextPlay: boolean;
  hearFinished: boolean;
  entry: DeckEntry;
  won: boolean;
  /** Intro beat — the one tap is Show the questions, not Next or Rush. */
  intro?: boolean;
}): AfterHearNextTap {
  const stay = opts.entry === 'remember' || opts.entry === 'find' || opts.entry === 'asked';
  const afterHear = opts.hearFinished || isRecallEntry(opts.entry);
  const holdIntro = opts.intro === true;
  return {
    showRush: !opts.nextPlay && !stay && !holdIntro,
    showNextRoot: !opts.won && !stay && !holdIntro && !(opts.nextPlay && afterHear),
  };
}

/** Kid-facing wait while Hear/Yes is mid-play. Sequential — not smash-together. */
export const LISTENING_LINE = 'Listening…';

export interface ClipListening {
  /** Shown on the card while a Hear/Yes clip is active. */
  line: string | null;
  /** Hear control looks on / mid-play. */
  hearActive: boolean;
  disableKnowThis: boolean;
  disableNextRoot: boolean;
  /**
   * Three Hear beats under Listening… (name / spoken sound / letters).
   * Null for Yes — that clip is one line, not three beats.
   */
  beats: HearBeatChip[] | null;
  /**
   * Yes clip highlight: the existing win line is the one beat.
   * Never a fake three-beat row.
   */
  yesNow: boolean;
}

/**
 * While the shared Hear/Yes element is playing, the wait is visible and
 * I-know-this / next-root stay closed. After the clip ends, #33 still
 * decides whether Next/Rush hide — this only gates the mid-play taps.
 *
 * `beats` is the moving Hear highlight (currentTime vs measured splits).
 * Pass null for Yes or when splits are missing — never a stuck fake mark.
 * `yesNow` marks the existing Yes/win line for the whole Yes clip.
 */
export function clipListening(
  playing: boolean,
  beats: HearBeatChip[] | null = null,
  yesNow = false,
): ClipListening {
  if (!playing) {
    return {
      line: null,
      hearActive: false,
      disableKnowThis: false,
      disableNextRoot: false,
      beats: null,
      yesNow: false,
    };
  }
  return {
    line: LISTENING_LINE,
    hearActive: true,
    disableKnowThis: true,
    disableNextRoot: true,
    // Yes is one spoken sentence — do not keep a Hear three-beat row.
    beats: yesNow ? null : beats,
    yesNow,
  };
}

/** Next-root (card, nav, index) stays closed during the Yes hold and while a clip plays. */
export function allowNextRootTap(
  correctAdvance: CorrectAdvance | null,
  listening: boolean,
): boolean {
  return !listening && allowManualStep(correctAdvance);
}

/**
 * After Yes, the one next tap may open the dest once the clip has ended.
 * Closed while Listening… (#34). Available again when the clip ends.
 */
export function allowWinNextTap(
  correctAdvance: CorrectAdvance | null,
  listening: boolean,
): boolean {
  return correctAdvance !== null && !listening;
}

/** Kid-facing label for the one tap that leaves the Yes hold. */
export function afterYesNextLabel(
  dest: AfterCorrectRecall,
  entry?: DeckEntry,
  opts: { missed?: boolean } = {},
): string {
  if (entry === 'remember') return opts.missed ? '← Remember' : 'Home →';
  if (entry === 'asked') return 'Home →';
  if (entry === 'find') return '← Find';
  return dest.kind === 'next' ? 'Next →' : 'Done →';
}

/**
 * After Hear ends, hold spoken sound + meaning — not the three-beat recap
 * (name → sound → letters) and not the on-card say (FOH-toh).
 */
export function hearHoldLine(say: string, mean: string): string {
  const sound = speakablePronunciation(say);
  const spokenMean = mean.replace(/\s+/g, ' ').trim();
  return `${sound} · ${spokenMean}`;
}

/**
 * After the Hear clip ends, keep spoken-sound + meaning on this card until
 * I-know-this or Next. A blank wait is the old drop: Listening… unmounted
 * and the beat row went with it. Shared across the deck (Geo / Photo /
 * Aqua), not a Photo-only special case. Yes still uses holdYesAfterClip.
 */
export function holdHearAfterClip(opts: {
  hearFinished: boolean;
  listening: boolean;
  won: boolean;
  say: string;
  mean: string;
}): { line: string | null; blank: boolean; beats: HearBeatChip[] | null; knowThisReady: boolean } {
  const line = opts.hearFinished && !opts.won ? hearHoldLine(opts.say, opts.mean) : null;
  return {
    line,
    // After Hear, a missing line is the Photo/Aqua blank CoS saw.
    blank: opts.hearFinished && !opts.won && line === null,
    // Never replay name → sound → letters after the clip.
    beats: null,
    knowThisReady: opts.hearFinished && !opts.listening && !opts.won,
  };
}

/**
 * True when the Hear line's meaning would be the answer tile.
 * A meaning question's tile is the meaning. A which-word tile is too,
 * when the school word is that meaning (Equal). Find keeps its own hold.
 */
export function hearHoldHidesMean(opts: {
  finding?: boolean;
  kind?: string | null;
  mean?: string | null;
  answer?: string | null;
}): boolean {
  if (opts.finding) return false;
  if (opts.kind === 'mean') return true;
  if (opts.kind !== 'word') return false;
  const mean = opts.mean?.replace(/\s+/g, ' ').trim().toLowerCase() ?? '';
  const answer = opts.answer?.replace(/\s+/g, ' ').trim().toLowerCase() ?? '';
  return mean.length > 0 && mean === answer;
}

/**
 * Hear hold once a question is on the card.
 *
 * The teach card still says "foe toh · light". "What does this root mean?"
 * must not keep light on that line — the speaker they just used would
 * answer the quiz. The spoken sound stays, unless that sound is the
 * tile (AIR-oh over air, PYRE over Pyre). Which-word questions pass
 * `askingMean` false, unless the school word is the meaning (Equal).
 * The root meaning there is a hint, not the answer tile. Find keeps
 * `wordRootHearHold`.
 *
 * A gloss, piece, or pieces question is about a different thing than
 * the root. The leftover Hear line (`ah kwuh · water`) must not sit
 * over "what does -arium mean?".
 */
export function hearHoldWhileAsking(opts: {
  hearFinished: boolean;
  listening: boolean;
  won: boolean;
  say: string;
  mean: string;
  /** True when the open question's correct tile is this root's meaning. */
  askingMean: boolean;
  /** True when the question names a school word, piece, or pieces. */
  askingOther?: boolean;
  /** Correct tile. A piece of the hold that spells it comes off. */
  answer?: string | null;
}): { line: string | null } {
  if (opts.askingOther) return { line: null };
  const held = holdHearAfterClip(opts);
  if (!held.line) return { line: held.line };
  const answer = opts.answer?.replace(/\s+/g, ' ').trim() ?? '';
  const sound = speakablePronunciation(opts.say);
  const spokenMean = opts.mean.replace(/\s+/g, ' ').trim();
  const soundLeaks =
    answer !== '' && (spellsChoice(sound, answer) || spellsChoice(opts.say, answer));
  const meanLeaks = opts.askingMean || (answer !== '' && meaningSitsInAnswer(spokenMean, answer));
  if (soundLeaks && meanLeaks) return { line: null };
  if (meanLeaks) return { line: sound || null };
  if (soundLeaks) return { line: spokenMean || null };
  return { line: held.line };
}

/**
 * After the Yes clip ends, stay on this card's win line. A blank card is
 * the old auto-open: dest already swapped in, win line gone.
 */
export function holdYesAfterClip(
  view: LessonView,
  listening: boolean,
): { winLine: string | null; blank: boolean; nextReady: boolean } {
  const winLine = winLineOnCard(view);
  const stillOnFrom =
    view.correctAdvance !== null && view.correctAdvance.fromId === view.currentRootId;
  return {
    winLine,
    blank: winLine === null || !stillOnFrom,
    nextReady: stillOnFrom && winLine !== null && !listening,
  };
}

export interface LessonAfterCorrect {
  dest: AfterCorrectRecall;
  duringYes: { showExamples: boolean; winLine: string };
  /** Clip ended — same card, win line stays, next tap is the only open. */
  afterClip: {
    currentRootId: RootId;
    winLine: string;
    showExamples: boolean;
    nextReady: boolean;
    nextLabel: string;
  };
  afterBeat:
    | { action: 'open'; currentRootId: RootId; entry: 'recall'; showExamples: boolean }
    | { action: 'home'; currentRootId: null; entry: 'teach'; showExamples: boolean };
}

/**
 * Craig's path as a pure function: correct Bio → one Yes line → hold →
 * tap Next → Geo in recall. Examples never come back. A remount mid-Yes
 * still shows the line, not chips. Clip end does not open the next root.
 */
export function lessonAfterCorrect(
  fromId: RootId,
  entitled: boolean,
  entry: DeckEntry = 'teach',
): LessonAfterCorrect {
  const dest = afterCorrectRecall(fromId, entitled, { entry });
  const duringYesView: LessonView = {
    recall: { win: dest.line, rootId: fromId },
    currentRootId: fromId,
    entry: 'teach',
    correctAdvance: { fromId, dest },
  };
  const duringYes = {
    showExamples: showExampleWords(duringYesView),
    winLine: winLineOnCard(duringYesView) ?? dest.line,
  };
  const afterClip = {
    currentRootId: fromId,
    winLine: duringYes.winLine,
    showExamples: showExampleWords(duringYesView),
    nextReady: allowWinNextTap(duringYesView.correctAdvance, false),
    nextLabel: afterYesNextLabel(dest, entry),
  };
  if (dest.kind === 'next') {
    const after: LessonView = {
      recall: null,
      currentRootId: dest.id,
      entry: entryAfterSuccess(dest),
      correctAdvance: null,
    };
    return {
      dest,
      duringYes,
      afterClip,
      afterBeat: {
        action: 'open',
        currentRootId: dest.id,
        entry: 'recall',
        showExamples: showExampleWords(after),
      },
    };
  }
  return {
    dest,
    duringYes,
    afterClip,
    afterBeat: { action: 'home', currentRootId: null, entry: 'teach', showExamples: false },
  };
}
