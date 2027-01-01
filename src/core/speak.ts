/**
 * Kid-safe pronunciation from baked neural clips.
 *
 * Hear files ship at `public/audio/hear/{id}.mp3`. Yes files (correct recall)
 * ship at `public/audio/yes/{id}.mp3`. No Web Speech, no runtime TTS, no
 * network on tap. A missing clip fails quietly — never falls back to Safari
 * speechSynthesis.
 */
import { HEAR_CLIP_IDS } from './hearClips';
import { YES_CLIP_IDS } from './yesClips';

/** Uppercase A–Z letters in writing order, each followed by a period. */
export function letterNames(root: string): string {
  return [...root]
    .filter((ch) => /[A-Za-z]/.test(ch))
    .map((ch) => `${ch.toUpperCase()}.`)
    .join(' ');
}

/**
 * Spoken name beat when Jenny would expand the written root (Sat→Saturday,
 * Oct→October, An-→"An dash", Arch→"arch" not ARK, …). Keys are clip ids.
 * Keep in lockstep with NAME_SPOKEN in scripts/generate-hear-clips.py.
 */
export const NAME_SPOKEN: Readonly<Record<string, string>> = {
  sat: 'sat',
  dec: 'deck',
  co: 'koe',
  sept: 'sept',
  oct: 'ahkt',
  mar: 'mar',
  aug: 'ogg',
  nov: 'nahv',
  'an-': 'an',
  'in-': 'in',
  arch: 'ark',
  luc: 'loose',
};

/**
 * Syllables Jenny would misread if the lowercase say-spelling were spoken
 * as-is (letter-names, the wrong English word, or a known TTS trap).
 * Keys are lowercase dictionary syllables.
 * Keep in lockstep with SPEAKABLE_SYLLABLES in scripts/generate-hear-clips.py.
 */
export const SPEAKABLE_SYLLABLES: Readonly<Record<string, string>> = {
  ag: 'agg',
  aug: 'ogg',
  awd: 'awed',
  by: 'bye',
  dont: 'dahnt',
  dook: 'duke',
  dy: 'dye',
  dek: 'deck',
  dij: 'didge',
  ek: 'eck',
  fak: 'fack',
  fil: 'fill',
  fiz: 'fizz',
  floo: 'flu',
  foh: 'foe',
  fohn: 'fone',
  fren: 'frenn',
  gon: 'gone',
  gr: 'gruh',
  heks: 'hex',
  hy: 'high',
  ih: 'ihh',
  ik: 'ick',
  im: 'ihm',
  jood: 'jude',
  joor: 'jure',
  kak: 'cack',
  kal: 'cal',
  kap: 'cap',
  klood: 'clued',
  kog: 'cog',
  koh: 'koe',
  kon: 'con',
  koz: 'kahz',
  krohm: 'chrome',
  kwod: 'quad',
  loh: 'low',
  lohk: 'loke',
  mil: 'mill',
  moht: 'moat',
  nawt: 'naught',
  nayt: 'nate',
  og: 'ogg',
  om: 'ahm',
  os: 'oss',
  pol: 'pahl',
  poz: 'pahz',
  pree: 'pree',
  proh: 'pro',
  rekt: 'rect',
  ses: 'sess',
  sfeer: 'sphere',
  siv: 'sieve',
  skohp: 'scope',
  sof: 'soff',
  som: 'sahm',
  soo: 'sue',
  sur: 'sir',
  sy: 'sigh',
  syke: 'sike',
  syne: 'sign',
  tek: 'tech',
  ter: 'tur',
  than: 'thann',
  tr: 'truh',
  vohk: 'voke',
  vyt: 'vite',
  yoo: 'you',
  zoh: 'zoe',
  flor: 'floor',
  herb: 'hurb',
  klor: 'clore',
  nokt: 'knocked',
  sor: 'sore',
  syz: 'size',
  vor: 'vore',
  pak: 'pack',
  dok: 'dock',
  skol: 'skole',
  vy: 'vye',
  korn: 'corn',
  lact: 'lacked',
  sak: 'sack',
  kand: 'canned',
  kus: 'cuss',
  fyoom: 'fume',
  teks: 'tex',
  plik: 'plick',
  sinkt: 'sinct',
  strikt: 'strict',
  tekt: 'tect',
  punkt: 'punct',
  lig: 'ligg',
  kyoor: 'cure',
  vak: 'vack',
  klar: 'klahr',
  klam: 'clam',
  myoot: 'mute',
  noo: 'new',
  merk: 'murk',
  dig: 'digg',
  dohl: 'dole',
  duls: 'dulse',
  fulg: 'fulg',
  lood: 'lude',
  nye: 'nigh',
  swah: 'swah',
  vurd: 'verd',
  veer: 'veer',
  kwee: 'kwee',
  roob: 'rube',
  suh: 'suh',
  oct: 'ahkt',
  nov: 'nahv',
};

/**
 * Lowercase syllables a kid would hear. Hyphens become pauses (spaces).
 * Never letter-names of the dictionary respelling.
 * Keep in lockstep with speakable_pronunciation() in
 * scripts/generate-hear-clips.py.
 */
export function speakablePronunciation(say: string): string {
  const normalized = say.replace(/[·•]/g, '-').replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  return normalized
    .split(/[-\s]+/)
    .map((part) => {
      const key = part.toLowerCase();
      return SPEAKABLE_SYLLABLES[key] ?? key;
    })
    .filter(Boolean)
    .join(' ');
}

/** Syllables of a card `say` guide, split on hyphens, dots and spaces. */
export function guideSyllables(say: string): string[] {
  return say
    .replace(/[·•]/g, '-')
    .split(/[-\s]+/)
    .filter((part) => part.length > 0);
}

/**
 * Index of the one all-capital (stressed) syllable in a guide, or -1 when the
 * guide has one syllable, no capitals, or more than one capital syllable.
 */
export function stressedSyllableIndex(say: string): number {
  const parts = guideSyllables(say);
  if (parts.length < 2) return -1;
  const caps: number[] = [];
  parts.forEach((part, i) => {
    if (part === part.toUpperCase() && /[A-Za-z]/.test(part)) caps.push(i);
  });
  return caps.length === 1 ? caps[0]! : -1;
}

/**
 * Spoken sound for the Hear voice, with stress. Jenny never sees capitals
 * (uppercase makes her spell the syllable out), so the stressed syllable is
 * marked with a comma before it when it is not the first: muh-TUR → "muh, tur".
 * First-syllable stress is what Jenny does by default, so every other guide is
 * exactly speakablePronunciation(say) — the lowercase fallback.
 * Keep in lockstep with stressed_pronunciation() in
 * scripts/generate-hear-clips.py. Salut (suh-LOOT) is additionally rate-split
 * baked in that script because the comma alone did not move its stress.
 */
export function stressedPronunciation(say: string): string {
  const idx = stressedSyllableIndex(say);
  if (idx <= 0) return speakablePronunciation(say);
  return guideSyllables(say)
    .map((part) => part.toLowerCase())
    .map((key) => SPEAKABLE_SYLLABLES[key] ?? key)
    .reduce((out, syl, i) => {
      if (i === idx) return `${out}, ${syl}`;
      return out ? `${out} ${syl}` : syl;
    }, '');
}

/**
 * Pause mark between the three Hear beats (name / spoken sound / letters).
 * Jenny does not treat extra periods, ellipses, or newlines as more silence —
 * and she skips the sentence pause when name ≈ sound (Geo / jee oh). The clip
 * baker splits on this mark and inserts a short gap. Keep in lockstep with
 * HEAR_BEAT_PAUSE in scripts/generate-hear-clips.py.
 */
export const HEAR_BEAT_PAUSE = '…';

export function hearClipId(root: string): string {
  return root.trim().toLowerCase();
}

/** Spoken Hear name beat; falls back to the written root. */
export function spokenName(root: string): string {
  return NAME_SPOKEN[hearClipId(root)] ?? root;
}

/**
 * Phrase baked into each Hear clip:
 * `{spoken name}. … {spoken sound}. … The letters {A. B. C.}`
 * Spoken sound is stressedPronunciation(say), not raw card `say`.
 * Letters come from the written root (geo → G. E. O.), not from the say-spelling.
 */
export function utteranceText(root: string, say: string): string {
  const name = spokenName(root);
  const spoken = stressedPronunciation(say);
  const letters = letterNames(root);
  if (!spoken) return `${name}. ${HEAR_BEAT_PAUSE} The letters ${letters}`;
  return `${name}. ${HEAR_BEAT_PAUSE} ${spoken}. ${HEAR_BEAT_PAUSE} The letters ${letters}`;
}

/** Phrase baked into each Yes clip — same sentence the card shows. */
export function yesUtteranceText(root: string, mean: string): string {
  const spokenMean = mean.replace(/\s+/g, ' ').trim();
  return `Yes — ${root} means ${spokenMean}.`;
}

function assetBase(base: string): string {
  return base.endsWith('/') ? base : `${base}/`;
}

function clipUrl(
  root: string,
  folder: 'hear' | 'yes',
  clipIds: ReadonlySet<string>,
  base: string,
): string | null {
  const id = hearClipId(root);
  if (!id || !clipIds.has(id)) return null;
  return `${assetBase(base)}audio/${folder}/${id}.mp3`;
}

/** URL for a baked Hear clip, or null when this root has no file. */
export function hearClipUrl(
  root: string,
  clipIds: ReadonlySet<string> = HEAR_CLIP_IDS,
  base: string = import.meta.env.BASE_URL,
): string | null {
  return clipUrl(root, 'hear', clipIds, base);
}

/** URL for a baked Yes clip, or null when this root has no file. */
export function yesClipUrl(
  root: string,
  clipIds: ReadonlySet<string> = YES_CLIP_IDS,
  base: string = import.meta.env.BASE_URL,
): string | null {
  return clipUrl(root, 'yes', clipIds, base);
}

export interface HearPlayer {
  play: (url: string) => void;
}

let current: HTMLAudioElement | null = null;
const endedWaiters: Array<() => void> = [];

function notifyClipEnded(): void {
  const waiters = endedWaiters.splice(0, endedWaiters.length);
  for (const waiter of waiters) waiter();
}

function stopCurrent(): void {
  if (!current) return;
  try {
    current.pause();
    current.removeAttribute('src');
    current.load();
  } catch {
    // Detached or already released.
  }
  current = null;
}

function attachClipFinish(audio: HTMLAudioElement): void {
  const finish = () => {
    if (current !== audio) return;
    current = null;
    notifyClipEnded();
  };
  audio.addEventListener('ended', finish);
  audio.addEventListener('error', finish);
}

function defaultPlay(url: string): void {
  if (typeof Audio === 'undefined') return;
  // Replace without notifying — waiters stay pending so they cover the new clip
  // (Hear → Yes, or a Hear tap during the Yes beat).
  stopCurrent();
  const audio = new Audio(url);
  current = audio;
  attachClipFinish(audio);
  const playResult = audio.play();
  if (playResult && typeof playResult.catch === 'function') {
    playResult.catch(() => {
      // 404, decode error, or iOS quirk — fail quietly.
      if (current === audio) {
        current = null;
        notifyClipEnded();
      }
    });
  }
}

/** True while the shared Hear/Yes element is mid-play. */
export function isClipPlaying(): boolean {
  return Boolean(current && !current.paused && !current.ended);
}

/** An element is loaded (or starting) and has not ended — includes play-pending. */
export function hasActiveClip(): boolean {
  return Boolean(current && !current.ended);
}

/**
 * Remaining ms on the current element, or null when Safari has not given a
 * finite duration yet (common until `loadedmetadata`).
 */
export function currentClipRemainingMs(): number | null {
  if (!current) return null;
  const { duration, currentTime } = current;
  if (!Number.isFinite(duration) || duration <= 0) return null;
  const used = Number.isFinite(currentTime) && currentTime > 0 ? currentTime : 0;
  return Math.max(0, Math.round((duration - used) * 1000));
}

/**
 * Playhead seconds on the shared Hear/Yes element, or null when nothing
 * is loaded. 0 before the first tick — used to advance the Hear beat
 * highlight against measured splits.
 */
export function currentClipTime(): number | null {
  if (!current) return null;
  const { currentTime } = current;
  if (!Number.isFinite(currentTime) || currentTime < 0) return 0;
  return currentTime;
}

/**
 * Resolves when the current Hear/Yes element ends, errors, or is explicitly
 * stopped. A replace-play (Yes after Hear) keeps this pending until the new
 * clip finishes — so auto-advance cannot open Geo while Bio is still talking.
 */
export function whenCurrentClipEnds(): Promise<void> {
  if (!current || current.ended) return Promise.resolve();
  return new Promise((resolve) => {
    endedWaiters.push(resolve);
  });
}

/** Stop leftover speech before opening the next root (fallback / slam path). */
export function stopSpeaking(): void {
  stopCurrent();
  notifyClipEnded();
}

function playUrl(url: string | null, player?: HearPlayer | null): boolean {
  if (!url) return false;
  try {
    (player ?? { play: defaultPlay }).play(url);
    return true;
  } catch {
    // Missing Audio, blocked play, or a bad player — fail quietly.
    return false;
  }
}

/**
 * Play the baked Hear clip for this root. `say` is unused at playback (it is
 * already in the file). Safe when Audio or the clip is missing — returns
 * without throwing and never calls speechSynthesis.
 */
export function speakRoot(
  root: string,
  _say?: string,
  player?: HearPlayer | null,
): void {
  playUrl(hearClipUrl(root), player);
}

/**
 * Play the baked Yes clip after a correct recall. `mean` is unused at
 * playback (it is already in the file). Missing clip: fail quietly, no
 * speechSynthesis. Returns whether a clip URL was handed to the player.
 */
export function speakYes(
  root: string,
  _mean?: string,
  player?: HearPlayer | null,
): boolean {
  return playUrl(yesClipUrl(root), player);
}

const prefetchedUrls = new Set<string>();

/** Drop the in-memory prefetch set. Tests only. */
export function resetClipPrefetchForTests(): void {
  prefetchedUrls.clear();
}

/**
 * Warm the HTTP cache for a baked clip so the next Hear/Yes tap can start
 * without waiting on the network. Safe when Audio/fetch are missing.
 */
export function prefetchClipUrl(url: string | null): void {
  if (!url || prefetchedUrls.has(url)) return;
  prefetchedUrls.add(url);
  if (typeof Audio !== 'undefined') {
    try {
      const warm = new Audio();
      warm.preload = 'auto';
      warm.src = url;
      return;
    } catch {
      prefetchedUrls.delete(url);
    }
  }
  if (typeof fetch === 'function') {
    void fetch(url, { cache: 'force-cache' }).catch(() => {
      prefetchedUrls.delete(url);
    });
  }
}

/** Prefetch Hear + Yes clips for one root (no-ops when a file is missing). */
export function prefetchRootClips(root: string | null | undefined): void {
  if (!root) return;
  prefetchClipUrl(hearClipUrl(root));
  prefetchClipUrl(yesClipUrl(root));
}
