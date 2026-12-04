/**
 * Home master-detail menu model — ported from the design package
 * (rootwork/ui_kits/rootwork-app/home.html `ITEMS`).
 *
 * Next-Play board — one fat Play, no Rush / Daily / locked-tier dump:
 *   • Through Starter (#29): Play Bio, then Geo, then Photo… while any
 *     Tier 1 root is unlearned. Not a count threshold.
 *   • After Starter: still one Play {first next-tier root} (Builder · Auto)
 *     while that next root exists and they have not yet left first-run.
 *
 * Returning dashboard (Rush / Daily, unlocked tiers, locked under More):
 *   they have started the next tier (owned ≥1 Tier 2+ root), OR they have
 *   chosen a mode (a Root Rush run or a Daily finish), OR there is no next
 *   root to offer. First-completion of Starter is not that moment.
 *
 * Tier stats are derived live from the completed-root set.
 */
import {
  ROOTS,
  ROOTS_BY_ID,
  TIERS,
  isRootFree,
  isRootOpenable,
  resumeRootId,
  rootsInTier,
  rootId,
  type Root,
  type TierNum,
} from '../../data/roots';
import { recapOpenForId, type DeckEntry } from '../../core/deckFlow';
import { dailyDoneMenuSub, dailyMenuNextLine } from '../../core/daily';
import { withHeldMean } from '../../core/playedMean';
import { endedStreakPhrase, gradeForPct, starsForPct } from '../../core/stats';
import { missFacePeek, missPeekForNames } from './samplePeek';

/** Per-tier presentation: emoji chip + the PALETTES jewel key that themes the row. */
export const TIER_META: { icon: string; jewel: string }[] = [
  { icon: '🌱', jewel: 'green' }, // Tier 1 · Starter  (jade)
  { icon: '🔨', jewel: 'cyan' }, // Tier 2 · Builder  (cyan)
  { icon: '📚', jewel: 'earth' }, // Tier 3 · Scholar  (cobalt)
  { icon: '🎓', jewel: 'violet' }, // Tier 4 · Master   (violet)
  { icon: '🤖', jewel: 'rose' }, // Tier 5 · AI Level (magenta)
];

export interface ModeItem {
  kind: 'mode';
  key: 'rush' | 'daily';
  icon: string;
  jewel: string;
  title: string;
  sub: string;
  badge?: string;
  disabled?: boolean;
  /** Best-result meta for the row (e.g. "A · 4★" for Root Rush), design's `best`. */
  best?: string;
  /** Daily / last-Rush peek: names + meanings. Rush lines keep `ok` so a miss is not a ✓.
   *  `asked` is the school word or piece when that question was not the root. */
  preview?: { root: string; mean: string; ok?: boolean; asked?: string; id?: string }[];
  /** When Daily is banked, the preview lines are a done recap (✓ on each). */
  previewDone?: boolean;
  /** Mid-run Daily: remaining-root peek — first line is the next unanswered. */
  previewResume?: boolean;
  /** Mid-run Daily: the next unanswered root (same "Next ·" language as tiers). */
  resumeName?: string;
  /** Path-done Rush miss — Root Rush / Daily Challenge must not sit over Geo. */
  missName?: string;
}

export interface TierItem {
  kind: 'tier';
  key: string;
  icon: string;
  jewel: string;
  title: string;
  sub: string;
  t: TierNum;
  done: number;
  total: number;
  pct: number;
  locked: boolean;
  /** Collection stars (0–5) from tier completion — the gold ★★★☆☆ row. */
  stars: number;
  /** The tier the learner is currently working through — the HERE / PLAY pill. */
  current: boolean;
  /** Returning-dashboard resume: the next unlearned root this row continues into. */
  resumeName?: string;
  /** Path-done Rush miss — HERE / Starter / Scholar must not sit over Geo. */
  missName?: string;
}

export type MenuItem = ModeItem | TierItem;

export interface HomeMenu {
  /** Rows in the main listbox (playable / not tucked). */
  items: MenuItem[];
  /** Tiers folded under "More tiers" so they don't dominate the first screen. */
  tucked: TierItem[];
}

export interface TierStat {
  done: number;
  total: number;
  pct: number;
}

/** Brand-new learner: no roots owned yet. Entitlement does not matter. */
export function isFirstVisit(completed: Set<string>): boolean {
  return completed.size === 0;
}

/** Owned at least one post-Starter (Tier 2+) root — they started the next tier. */
export function hasStartedPostStarter(completed: Set<string>): boolean {
  return ROOTS.some((r) => r.t > 1 && completed.has(rootId(r)));
}

/** Played Root Rush or finished Daily — they chose a mode. */
export function hasChosenMode(stats: { runs: number; lastDailyDay: string | null }): boolean {
  return stats.runs > 0 || stats.lastDailyDay != null;
}

/** A free-starter root they have not learned yet. */
export function freeTrialRemaining(completed: Set<string>): boolean {
  return ROOTS.some((r) => isRootFree(rootId(r)) && !completed.has(rootId(r)));
}

/**
 * The free set is done and they are not entitled. Home shows the finished
 * screen instead of a locked Play button.
 */
export function freeSetFinished(completed: Set<string>, entitled: boolean): boolean {
  return !entitled && completed.size > 0 && !freeTrialRemaining(completed);
}

/**
 * The root the fat Play button should open: the first unlearned root they
 * can actually play. A locked root is never offered.
 */
export function nextPlayRoot(completed: Set<string>, entitled: boolean): Root | undefined {
  return ROOTS.find(
    (r) => isRootOpenable(rootId(r), entitled, completed) && !completed.has(rootId(r)),
  );
}

/**
 * One fat next Play — hide Rush / Daily / locked tiers.
 *
 * True while any free-starter root is still unlearned. After that, true only
 * when the next root is one they can open and they have not chosen a mode or
 * started a later tier.
 */
export function isNextPlayHome(
  completed: Set<string>,
  entitled: boolean = false,
  opts: { choseMode?: boolean } = {},
): boolean {
  if (freeTrialRemaining(completed)) return true;
  if (opts.choseMode || hasStartedPostStarter(completed)) return false;
  return nextPlayRoot(completed, entitled) != null;
}

/** Live owned/total/percent for a tier from the completed-root set. */
export function tierStats(t: TierNum, completed: Set<string>): TierStat {
  const roots = rootsInTier(t);
  const total = roots.length;
  const done = roots.reduce((n, r) => n + (completed.has(rootId(r)) ? 1 : 0), 0);
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return { done, total, pct };
}

/** The tier the learner is currently working through (drives the default selection). */
export function pickCurrentTier(completed: Set<string>, entitled: boolean): TierNum {
  const resumeId = resumeRootId(completed, entitled);
  if (resumeId) return ROOTS_BY_ID[resumeId]!.t;
  for (let t = 1 as TierNum; t <= 5; t = (t + 1) as TierNum) {
    const s = tierStats(t, completed);
    if (s.total > 0 && s.pct < 100 && (t === 1 || entitled)) return t;
  }
  return 1;
}

/** First incomplete & openable root in a tier (the resume point), else its first root. */
export function tierEntryRoot(t: TierNum, completed: Set<string>, entitled: boolean) {
  const roots = rootsInTier(t);
  return (
    roots.find((r) => isRootOpenable(rootId(r), entitled, completed) && !completed.has(rootId(r))) ??
    roots[0]
  );
}

/** Display name of the root a tap on this tier should open (e.g. "Bio"). */
export function entryRootName(t: TierNum, completed: Set<string>, entitled: boolean): string {
  return tierEntryRoot(t, completed, entitled)?.root ?? 'Bio';
}

/** How many next-unlearned / owned-recap lines a returning tier tile peeks. */
export const TIER_TILE_PREVIEW_COUNT = 4;

/**
 * Returning-dashboard tier peek: the next unlearned openable roots (name +
 * one-line meaning), or — when the tier is complete — a recap of owned ones.
 * Catalog file order is only the fallback for a locked teaser / empty set;
 * it must not lead with a root the kid already finished.
 */
export function tierTilePreview(
  t: TierNum,
  completed: Set<string>,
  entitled: boolean,
  opts: { complete?: boolean; count?: number } = {},
): { root: string; mean: string }[] {
  const count = opts.count ?? TIER_TILE_PREVIEW_COUNT;
  if (count <= 0) return [];
  const roots = rootsInTier(t);
  const picked = opts.complete
    ? roots.filter((r) => completed.has(rootId(r)))
    : roots.filter((r) => isRootOpenable(rootId(r), entitled, completed) && !completed.has(rootId(r)));
  return picked.slice(0, count).map((r) => ({
    root: r.root,
    mean: completed.has(rootId(r)) ? r.mean : '',
  }));
}

/**
 * Index into `items` (the main list, not tucked rows) for the current tier.
 * Next-Play board puts the play-now tier at 0; returning dashboard finds
 * the resume tier after the modes. A live Daily mid-run lands on Daily so
 * the next-root peek is the first thing they see — not buried behind HERE.
 * Daily banked with no learn today lands on that recap so Remember chips
 * wait; a learn today keeps the HERE / Keep going tier. Today's last
 * Rush wins over Daily-done / HERE so hit/miss chips wait — not buried
 * behind Chron's recap or Astro. Mid-run Daily still beats Rush.
 */
export function defaultSelectedIndex(
  items: MenuItem[],
  currentTier: TierNum,
  opts: {
    dailyResume?: boolean;
    dailyDone?: boolean;
    learnedToday?: boolean;
    rushToday?: boolean;
  } = {},
): number {
  // Mid-run Daily always wins — Chron is still waiting.
  if (opts.dailyResume) {
    const daily = items.findIndex((it) => it.kind === 'mode' && it.key === 'daily');
    if (daily >= 0) return daily;
  }
  // Today's last Rush — land on those hit/miss chips. Yesterday's recap
  // still peeks on the tile; it must not steal Daily-done / HERE.
  if (opts.rushToday) {
    const rush = items.findIndex((it) => it.kind === 'mode' && it.key === 'rush');
    if (rush >= 0) return rush;
  }
  // Daily just banked with no learn yet — land on the recap so Remember
  // chips are waiting. A learn today keeps the HERE tier.
  if (opts.dailyDone && !opts.learnedToday) {
    const daily = items.findIndex((it) => it.kind === 'mode' && it.key === 'daily');
    if (daily >= 0) return daily;
  }
  const idx = items.findIndex((it) => it.kind === 'tier' && it.t === currentTier && !it.locked);
  return idx >= 0 ? idx : 0;
}

/**
 * Land on the resume row until the kid picks something else this visit.
 * A stale first-run index (0) must not stick after hydrate turns the board
 * into Rush / Daily / tiers — that buried Continue behind the quiz tiles.
 * Mid-run Daily wins over the HERE tier so Aqua's scene is waiting.
 */
export function homeSelectedIndex(
  picked: number | null,
  items: MenuItem[],
  currentTier: TierNum,
  opts: {
    dailyResume?: boolean;
    dailyDone?: boolean;
    learnedToday?: boolean;
    rushToday?: boolean;
  } = {},
): number {
  return picked ?? defaultSelectedIndex(items, currentTier, opts);
}

/** Returning dashboard + this row is a live Daily mid-run (remaining peek). */
export function isDailyResumeItem(item: MenuItem): boolean {
  return item.kind === 'mode' && item.key === 'daily' && Boolean(item.previewResume);
}

/** Kid-facing list heading: start/play, Remember after a miss, or keep-going after Today ✓. */
export function listHeading(
  nextPlay: boolean,
  opts: { pathDone?: boolean; missWaiting?: boolean } = {},
): string {
  if (nextPlay) return 'Start playing';
  if (opts.missWaiting) return 'Remember';
  if (opts.pathDone) return 'Keep going';
  return 'Jump back in';
}

/** Kid-facing list hint — Remember, not tap again to start over Geo. */
export function listHint(opts: {
  missWaiting?: boolean;
  pointer?: 'keys' | 'tap';
} = {}): string {
  if (opts.missWaiting) {
    return opts.pointer === 'tap'
      ? 'Tap to preview · tap again to remember'
      : '↑ ↓ to browse · Enter to remember';
  }
  return opts.pointer === 'tap'
    ? 'Tap to preview · tap again to start'
    : '↑ ↓ to browse · Enter to start';
}

/** Listbox name — Remember over a miss, Choose what to play once it's done. */
export function listAria(opts: { missWaiting?: boolean } = {}): string {
  return opts.missWaiting ? 'Remember' : 'Choose what to play';
}

/**
 * Rush menu row when Daily is mid-run — name the waiting root so Chron
 * is not only on the Daily tile. A path-done Rush miss names Remember
 * so Play again does not hide Geo. After Daily is banked, name Continue
 * / Keep going so Play again does not hide Auto. Fresh Daily keeps the
 * combo line. Home lands on today's Rush — the row best / A ring must
 * not sit over that same miss. Daily's own row matches — DONE /
 * Done for today / the 🔥 streak must not sit over Geo. The HERE /
 * Continue tile now matches — Next · Auto / Continue {learn} must
 * not sit over Geo. Complete Starter now matches — every root
 * owned / Remember Bio / Your progress must not sit over Geo.
 * Later progress (Scholar / Master / AI Level, and locked
 * Ask-a-grown-up) now matches — Play Bene / Your progress
 * must not sit over Geo. Progress peek chips now match —
 * Play Bene / Remember Bio / a fake ✓ must not sit over Geo.
 * Browse / All Roots now matches — 183 roots / Bio ✓ first
 * must not sit over Geo. Deck strip / nav now matches —
 * Starter / Card 02 / 183 must not sit over Geo. Browse
 * sections now match — Tier 1 — Starter must not sit over
 * Geo. Deck card / Prev now match — prove you know it /
 * Geo · ? / Prev → Bio must not sit over Geo. Home list
 * row titles now match — Tier 1 · Starter must not sit
 * over Geo when the sub already says Missed · remember.
 * Rush / Daily list titles now match — Root Rush /
 * Daily Challenge must not sit over Geo when the sub
 * already says Missed · remember. Daily peek chips
 * now match — today's five ✓ / Chron / Photo / Aqua
 * must not sit over Geo under a Remember title.
 * Rush peek chips now match — last-run Photo ✓ /
 * Bio ✓ must not sit over Geo under that same title.
 * Overlay eyebrows now match — Root Rush /
 * Daily Challenge / Starter / Choose your level
 * must not sit over Geo under that same title.
 * Home list hints / detail scene now match —
 * tap again to start / Geo · earth / Choose
 * what to play must not sit over Geo under
 * that same Remember heading. Overlay close
 * now matches — Close quiz / Close daily
 * must not sit over Geo under that same heading.
 * Daily Home ghost now matches — Home must
 * not sit over Geo under that same heading.
 * Rush / Deck Home now matches — Home → must
 * not sit over Geo under that same heading.
 */
export function rushMenuSub(
  opts: {
    dailyNextName?: string;
    dailyDone?: boolean;
    missName?: string;
    learnName?: string;
    keepGoing?: boolean;
  } = {},
): string {
  const name = !opts.dailyDone ? opts.dailyNextName?.replace(/\s+/g, ' ').trim() : '';
  if (name) return `Daily waiting · ${name}`;
  const miss = opts.missName?.replace(/\s+/g, ' ').trim();
  if (miss) return `Missed ${miss} · remember`;
  const learn = opts.learnName?.replace(/\s+/g, ' ').trim();
  if (learn) return opts.keepGoing ? `Keep going · ${learn}` : `Continue · ${learn}`;
  return 'Combo run · match roots to meanings';
}

/** List row title — Remember over a miss, Tier 1 · Starter once it's done. */
export function tierMenuTitle(opts: {
  t: number;
  name: string;
  missName?: string;
}): string {
  const miss = opts.missName?.replace(/\s+/g, ' ').trim();
  return miss ? 'Remember' : `Tier ${opts.t} · ${opts.name}`;
}

/** List row title — Remember over a miss, Root Rush / Daily Challenge once it's done. */
export function modeMenuTitle(opts: {
  name: string;
  missName?: string;
}): string {
  const miss = opts.missName?.replace(/\s+/g, ' ').trim();
  return miss ? 'Remember' : opts.name;
}

/** Returning-dashboard Root Rush meta: letter + stars, plus combo once it exists. */
export function rushBestLabel(stats: {
  runs: number;
  bestPct: number;
  bestStars: number;
  bestScore?: number;
}): string | undefined {
  if (stats.runs <= 0) return undefined;
  const grade = `${gradeForPct(stats.bestPct)} · ${stats.bestStars}★`;
  const score = stats.bestScore ?? 0;
  return score > 0 ? `${grade} · ${score.toLocaleString('en-US')}` : grade;
}

/** Primary CTA on a playable tier. Next-Play / empty tiers say Play, not Continue. */
export function tierPrimaryLabel(opts: {
  nextPlay: boolean;
  complete: boolean;
  rootName: string;
  empty?: boolean;
  /** Today ✓ — extra play, not an unfinished Continue. */
  keepGoing?: boolean;
  /** The named root is already owned, and nothing left in the tier is openable. */
  owned?: boolean;
}): string {
  if (opts.keepGoing) return `Keep going · ${opts.rootName} ›`;
  if (opts.nextPlay || opts.empty) return `Play ${opts.rootName} ›`;
  if (opts.complete || opts.owned) return `Remember ${opts.rootName} ›`;
  return `Continue ${opts.rootName} ›`;
}

/**
 * Primary tap on a tier. A finished tier Remembers the first owned root —
 * Replay must not dump Bio teach → Geo. An in-progress / empty tier still
 * teaches the named next root.
 */
export function tierPrimaryOpen(
  t: TierNum,
  completed: Set<string>,
  entitled: boolean,
): { id: string; entry: DeckEntry } | null {
  const entry = tierEntryRoot(t, completed, entitled);
  if (!entry) return null;
  return recapOpenForId(rootId(entry), completed);
}

/** Returning dashboard + this row is the in-progress resume tier. */
export function isResumeTier(item: MenuItem): boolean {
  return item.kind === 'tier' && item.current && !item.locked && item.pct < 100;
}

/** Finished tier recap — Remember Bio, not unfinished Continue. */
export function isCompleteTier(item: MenuItem): boolean {
  return item.kind === 'tier' && !item.locked && item.pct === 100;
}

/** Path-done Rush miss — any progress row names Remember, not Play / unlock chrome. */
export function isMissProgressTier(item: MenuItem): boolean {
  return item.kind === 'tier' && Boolean(item.missName);
}

/** Path-done Rush miss — Rush / Daily rows name Remember, not quiz chrome. */
export function isMissMode(item: MenuItem): boolean {
  return item.kind === 'mode' && Boolean(item.missName);
}

/**
 * Home preview ghost tap. Rush mid-run is Continue Daily — Chron, not Bio.
 * Path-done Rush miss: Remember is the fat tap, so Play again is the ghost.
 * Browse roots / See all roots open the catalog. They must not dump Bio
 * teach → Geo after Yes. Incomplete tiers still enter that tier. A finished
 * tier's primary is Remember {root} — Replay is not a Bio teach dump.
 */
export type HomeSecondary =
  | { kind: 'daily' }
  | { kind: 'remember'; rootId: string }
  | { kind: 'rush' }
  | { kind: 'index' }
  | { kind: 'upgrade' }
  | { kind: 'tier'; t: TierNum };

export function homeSecondaryAction(
  item: MenuItem,
  opts: {
    dailyResumeQi?: number | null;
    rememberMissId?: string | null;
    /** Daily banked and today's learn still open — Play again is the ghost. */
    dailyDone?: boolean;
    learnedToday?: boolean;
    /** Daily banked + Continue / Keep going is the Rush fat tap — Play again is the ghost. */
    learnWaiting?: boolean;
  } = {},
): HomeSecondary {
  if (item.kind === 'mode') {
    if (item.key === 'rush' && opts.dailyResumeQi != null) return { kind: 'daily' };
    const missId = opts.rememberMissId?.trim();
    if (item.key === 'rush' && missId) return { kind: 'rush' };
    if (item.key === 'rush' && opts.learnWaiting) return { kind: 'rush' };
    if (item.key === 'daily' && opts.dailyDone && !opts.learnedToday) return { kind: 'daily' };
    if (item.key === 'daily' && opts.dailyDone && missId) return { kind: 'daily' };
    return { kind: 'index' };
  }
  if (item.locked) return { kind: 'upgrade' };
  if (item.pct === 100) {
    // Path-done miss: Remember Bio is the ghost — See all must not
    // dump the catalog over Geo.
    if (opts.rememberMissId) return { kind: 'tier', t: item.t };
    return { kind: 'index' };
  }
  return { kind: 'tier', t: item.t };
}

/** Collapsed-row label for tucked higher tiers. */
export function tuckedSummary(tucked: TierItem[]): string {
  if (tucked.length === 0) return '';
  const allLocked = tucked.every((t) => t.locked);
  return allLocked ? 'More tiers 🔒' : 'More tiers';
}

/**
 * Build the home menu. A tier is locked when it isn't free (Tier 1) and the
 * learner isn't entitled — the same free/paid line the gating module enforces.
 *
 * Next-Play board: the current play-now tier leads (Starter, then Builder…).
 * Root Rush and Daily sit beside it on desktop; phone CSS hides those mode
 * rows so the first visit still one-taps Play Bio. Returning dashboard:
 * Root Rush / Daily, then unlocked tiers; locked paid tiers tucked under More.
 */
export function buildMenu(
  completed: Set<string>,
  entitled: boolean,
  opts: {
    currentTier?: TierNum;
    rushBest?: string;
    dailyStreak?: number;
    /**
     * Stored streak that can no longer be kept (a missed day). The row
     * names that ending and hides the 🔥 count until a new one starts.
     */
    dailyStreakEnded?: number;
    dailyDone?: boolean;
    /** Next unanswered Daily index when a mid-run is live. */
    dailyResumeQi?: number | null;
    dailyTotal?: number;
    dailyPreview?: { root: string; mean: string; asked?: string }[];
    /** Last Rush names + hit/miss — menu row peeks the real run, not a Starter trio. */
    rushPreview?: { root: string; mean: string; ok?: boolean }[];
    /** Next unanswered Daily question when a mid-run is live. */
    dailyNextName?: string;
    /** Gloss under that question. Absent on a meaning beat. */
    dailyNextMean?: string;
    /** Path-done Rush miss — Rush / Daily / HERE / Starter / Scholar name Remember. */
    rushMissName?: string;
    /** Catalog id for that miss — the peek tap still opens Photo when the name is -graph. */
    rushMissId?: string;
    /** Gloss under the asked name. Absent on a meaning miss. */
    rushMissMean?: string;
    /** Second waiting miss — Daily peek can name then Chron. */
    rushMissAlso?: string;
    rushMissAlsoId?: string;
    rushMissAlsoMean?: string;
    /** Daily banked + Today still names this learn — not a combo-only dump. */
    rushLearnName?: string;
    /** Today ✓ — extra play, not unfinished Continue. */
    rushKeepGoing?: boolean;
    nextPlay?: boolean;
    choseMode?: boolean;
  } = {},
): HomeMenu {
  const nextPlay =
    opts.nextPlay ?? isNextPlayHome(completed, entitled, { choseMode: opts.choseMode });
  const missName = opts.rushMissName?.replace(/\s+/g, ' ').trim() || undefined;
  const missAlso = opts.rushMissAlso?.replace(/\s+/g, ' ').trim() || undefined;
  const missId = opts.rushMissId?.replace(/\s+/g, ' ').trim() || undefined;
  const dailyLines = opts.dailyPreview ? withHeldMean(opts.dailyPreview, completed) : undefined;
  const missPreview = !missName
    ? []
    : missId
      ? missFacePeek({
          id: missId,
          name: missName,
          mean: opts.rushMissMean,
          also: missAlso,
          alsoId: opts.rushMissAlsoId,
          alsoMean: opts.rushMissAlsoMean,
        })
      : missPeekForNames(missName, missAlso);
  const modes: MenuItem[] = [
    {
      kind: 'mode',
      key: 'rush',
      icon: '🎯',
      jewel: 'fire',
      title: modeMenuTitle({ name: 'Root Rush', missName }),
      sub: rushMenuSub({
        dailyNextName: opts.dailyNextName,
        dailyDone: opts.dailyDone,
        missName: opts.rushMissName,
        learnName: opts.rushLearnName,
        keepGoing: opts.rushKeepGoing,
      }),
      best: opts.rushMissName ? undefined : opts.rushBest,
      preview: missPreview.length > 0
        ? missPreview
        : opts.rushPreview && opts.rushPreview.length > 0
          ? opts.rushPreview
          : undefined,
      missName,
    },
    {
      kind: 'mode',
      key: 'daily',
      icon: '📅',
      jewel: 'gold',
      title: modeMenuTitle({ name: 'Daily Challenge', missName }),
      sub: opts.dailyDone
        ? dailyDoneMenuSub(opts.dailyPreview?.map((p) => p.asked || p.root), {
            missName: opts.rushMissName,
          })
        : opts.dailyNextName
          ? dailyMenuNextLine(opts.dailyNextName, opts.dailyNextMean)
          : opts.dailyResumeQi != null && opts.dailyResumeQi >= 1
            ? `Continue · ${(opts.dailyResumeQi ?? 0) + 1} of ${opts.dailyTotal ?? 5}`
            : opts.dailyStreakEnded && opts.dailyStreakEnded > 0
              ? endedStreakPhrase(opts.dailyStreakEnded)
              : 'Five fresh roots · keep your streak',
      badge: opts.dailyDone && !opts.rushMissName
        ? 'DONE'
        : opts.dailyResumeQi != null && opts.dailyResumeQi >= 1
          ? `${opts.dailyResumeQi}/${opts.dailyTotal ?? 5}`
          : undefined,
      best:
        opts.rushMissName || (opts.dailyStreakEnded && opts.dailyStreakEnded > 0 && !opts.dailyDone)
          ? undefined
          : opts.dailyStreak && opts.dailyStreak > 0
            ? `🔥 ${opts.dailyStreak}`
            : undefined,
      preview: missPreview.length > 0 ? missPreview : dailyLines,
      previewDone: Boolean(
        opts.dailyDone &&
          !missName &&
          opts.dailyPreview &&
          opts.dailyPreview.length > 0,
      ),
      previewResume: Boolean(
        !opts.dailyDone &&
          opts.dailyResumeQi != null &&
          opts.dailyResumeQi >= 1 &&
          opts.dailyPreview &&
          opts.dailyPreview.length > 0,
      ),
      resumeName: opts.dailyNextName || undefined,
      missName,
    },
  ];
  const tiers: TierItem[] = TIERS.map((tier, i) => {
    const t = (i + 1) as TierNum;
    const meta = TIER_META[i]!;
    const { done, total, pct } = tierStats(t, completed);
    const locked =
      t !== 1 && !entitled && !rootsInTier(t).some((r) => completed.has(rootId(r)));
    const current = !locked && t === opts.currentTier;
    const resumeNow = current && pct < 100;
    const entry = tierEntryRoot(t, completed, entitled);
    const entryDone = Boolean(entry && completed.has(rootId(entry)));
    const missHere = Boolean(missName);
    return {
      kind: 'tier',
      key: `tier-${t}`,
      icon: meta.icon,
      jewel: meta.jewel,
      title: tierMenuTitle({ t, name: tier.n, missName }),
      sub: missHere ? `Missed ${missName} · remember` : tier.sub,
      t,
      done,
      total,
      pct,
      locked,
      stars: starsForPct(pct),
      current,
      resumeName:
        resumeNow && !missName && !entryDone
          ? entryRootName(t, completed, entitled)
          : undefined,
      missName: missHere ? missName : undefined,
    };
  });

  const starter = tiers.find((t) => t.t === 1)!;
  const unlocked = tiers.filter((t) => !t.locked);
  const locked = tiers.filter((t) => t.locked);

  if (nextPlay) {
    const next = nextPlayRoot(completed, entitled);
    const playTier = tiers.find((row) => row.t === (next?.t ?? 1)) ?? starter;
    // Desktop first-run gets Daily + Rush tiles; phone keeps one Play via CSS.
    return {
      items: [{ ...playTier, locked: false, current: true }, ...modes],
      tucked: [],
    };
  }
  return { items: [...modes, ...unlocked], tucked: locked };
}
