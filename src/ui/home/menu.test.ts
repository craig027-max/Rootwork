import { describe, expect, it } from 'vitest';
import { ROOTS, firstRoot, isRootOpenable, rootId, rootsInTier, type RootId } from '../../data/roots';
import { dailySeed, dailyTilePreview, pickDailyRoots } from '../../core/daily';
import {
  buildMenu,
  defaultSelectedIndex,
  homeSecondaryAction,
  homeSelectedIndex,
  isDailyResumeItem,
  entryRootName,
  hasChosenMode,
  hasStartedPostStarter,
  isFirstVisit,
  isNextPlayHome,
  isResumeTier,
  listAria,
  listHeading,
  listHint,
  nextPlayRoot,
  pickCurrentTier,
  rushBestLabel,
  rushMenuSub,
  tierPrimaryLabel,
  tierTilePreview,
  tuckedSummary,
} from './menu';

const NONE = new Set<string>();
const first = firstRoot();
if (!first) throw new Error('fixture: expected at least one root');
const firstId = rootId(first);
const starter = rootsInTier(1);
const second = starter[1];
if (!second) throw new Error('fixture: expected a second Starter root');
const starterDone = new Set<RootId>(starter.map((r) => rootId(r)));
const builder = rootsInTier(2);
const firstBuilder = builder[0];
if (!firstBuilder) throw new Error('fixture: expected a first Builder (Tier 2) root');
const startedBuilder = new Set<RootId>([...starterDone, rootId(firstBuilder)]);

function keysOf(items: { key: string }[]) {
  return items.map((it) => it.key);
}

function titlesOf(menu: { items: { title: string }[]; tucked: { title: string }[] }) {
  return [...menu.items, ...menu.tucked].map((it) => it.title);
}

describe('isFirstVisit', () => {
  it('is true only when no roots are owned', () => {
    expect(isFirstVisit(NONE)).toBe(true);
    expect(isFirstVisit(new Set<RootId>([firstId]))).toBe(false);
    expect(isFirstVisit(starterDone)).toBe(false);
  });
});

describe('isNextPlayHome', () => {
  it('stays true while the next Starter root is unlearned — not a count of one', () => {
    expect(isNextPlayHome(NONE)).toBe(true);
    expect(isNextPlayHome(new Set<RootId>([firstId]))).toBe(true);
    expect(isNextPlayHome(new Set<RootId>([firstId, rootId(second)]))).toBe(true);
  });

  it('after Starter, an entitled learner plays Auto and a free learner does not', () => {
    expect(isNextPlayHome(starterDone, true)).toBe(true);
    expect(nextPlayRoot(starterDone, true)?.root).toBe(firstBuilder.root);
    expect(firstBuilder.root).toBe('Auto');
    expect(isNextPlayHome(starterDone, false)).toBe(false);
    expect(nextPlayRoot(starterDone, false)).toBeUndefined();
  });

  it('is false after they start the next tier or choose a mode', () => {
    expect(hasStartedPostStarter(starterDone)).toBe(false);
    expect(hasStartedPostStarter(startedBuilder)).toBe(true);
    expect(isNextPlayHome(startedBuilder, true)).toBe(false);
    expect(isNextPlayHome(starterDone, true, { choseMode: true })).toBe(false);
    expect(hasChosenMode({ runs: 1, lastDailyDay: null })).toBe(true);
    expect(hasChosenMode({ runs: 0, lastDailyDay: '2026-08-24' })).toBe(true);
    expect(hasChosenMode({ runs: 0, lastDailyDay: null })).toBe(false);
  });
});

describe('buildMenu — 0 learned (Play Bio)', () => {
  const { items, tucked } = buildMenu(NONE, false, { currentTier: 1 });

  it('leads with Tier 1 Starter Play, then Daily + Rush tiles (phone CSS hides modes)', () => {
    expect(keysOf(items)).toEqual(['tier-1', 'rush', 'daily']);
    expect(items[0]).toMatchObject({ kind: 'tier', t: 1, locked: false, current: true });
    expect(keysOf(tucked)).toEqual([]);
  });

  it('keeps locked-tier CTAs off a 0-learned home', () => {
    const titles = titlesOf({ items, tucked });
    expect(titles[0]).toBe('Tier 1 · Starter');
    expect(titles).toContain('Root Rush');
    expect(titles).toContain('Daily Challenge');
    expect(titles.join(' ')).not.toMatch(/Locked/);
    expect(tuckedSummary(tucked)).toBe('');
    expect(items.every((it) => it.kind !== 'tier' || !it.locked)).toBe(true);
  });

  it('defaults selection to Starter (index 0), not Root Rush', () => {
    expect(defaultSelectedIndex(items, 1)).toBe(0);
    expect(homeSelectedIndex(null, items, 1)).toBe(0);
    expect(items[defaultSelectedIndex(items, 1)]).toMatchObject({ key: 'tier-1' });
  });

  it('still one-taps Play when entitled — modes sit beside Starter, not ahead of it', () => {
    const entitled = buildMenu(NONE, true, { currentTier: 1 });
    expect(keysOf(entitled.items)).toEqual(['tier-1', 'rush', 'daily']);
    expect(keysOf(entitled.tucked)).toEqual([]);
    expect(entitled.items[0]).toMatchObject({ key: 'tier-1' });
  });

  it('names the primary control Play Bio', () => {
    expect(entryRootName(1, NONE, false)).toBe('Bio');
    expect(tierPrimaryLabel({ nextPlay: true, complete: false, rootName: 'Bio' })).toBe(
      'Play Bio ›',
    );
  });
});

describe('buildMenu — 1 learned Bio (Play Geo)', () => {
  const owned = new Set<RootId>([firstId]);
  const { items, tucked } = buildMenu(owned, false, { currentTier: 1 });

  it('keeps one fat next Play on Starter — modes sit beside it, locked CTAs stay off', () => {
    expect(keysOf(items)).toEqual(['tier-1', 'rush', 'daily']);
    expect(keysOf(tucked)).toEqual([]);
    expect(tuckedSummary(tucked)).toBe('');
    const titles = titlesOf({ items, tucked });
    expect(titles[0]).toBe('Tier 1 · Starter');
    expect(titles.join(' ')).not.toMatch(/Locked/);
  });

  it('names the primary control Play Geo and opens that next Starter root', () => {
    expect(entryRootName(1, owned, false)).toBe(second.root);
    expect(second.root).toBe('Geo');
    expect(tierPrimaryLabel({ nextPlay: true, complete: false, rootName: second.root })).toBe(
      'Play Geo ›',
    );
  });

  it('defaults selection to Starter (index 0) — no modes in front', () => {
    expect(defaultSelectedIndex(items, 1)).toBe(0);
    expect(items[0]).toMatchObject({ key: 'tier-1', current: true, locked: false });
  });

  it('still one-taps next Starter root when entitled — modes sit beside it', () => {
    const entitled = buildMenu(owned, true, { currentTier: 1 });
    expect(keysOf(entitled.items)).toEqual(['tier-1', 'rush', 'daily']);
    expect(keysOf(entitled.tucked)).toEqual([]);
    expect(entitled.items[0]?.key).toBe('tier-1');
  });

  it('keeps #29 even if they somehow have mode stats mid-Starter', () => {
    expect(isNextPlayHome(owned, false, { choseMode: true })).toBe(true);
    const menu = buildMenu(owned, false, { currentTier: 1, choseMode: true });
    expect(keysOf(menu.items)).toEqual(['tier-1', 'rush', 'daily']);
    expect(keysOf(menu.tucked)).toEqual([]);
    expect(menu.items[0]?.key).toBe('tier-1');
  });
});

describe('buildMenu — Starter just finished and entitled (Play Auto)', () => {
  const { items, tucked } = buildMenu(starterDone, true, { currentTier: 2 });

  it('keeps one fat next Play for Builder — modes sit beside it, locked dump stays off', () => {
    expect(keysOf(items)).toEqual(['tier-2', 'rush', 'daily']);
    expect(items[0]).toMatchObject({ kind: 'tier', t: 2, locked: false, current: true });
    expect(keysOf(tucked)).toEqual([]);
    expect(tuckedSummary(tucked)).toBe('');
    const titles = titlesOf({ items, tucked });
    expect(titles[0]).toBe('Tier 2 · Builder');
    expect(titles.join(' ')).not.toMatch(/Locked/);
  });

  it('names the primary control Play Auto and opens that first Builder root', () => {
    expect(entryRootName(2, starterDone, false)).toBe(firstBuilder.root);
    expect(entryRootName(2, starterDone, true)).toBe(firstBuilder.root);
    expect(tierPrimaryLabel({ nextPlay: true, complete: false, rootName: firstBuilder.root })).toBe(
      'Play Auto ›',
    );
  });

  it('defaults selection to Builder (index 0) — modes sit after the Play row', () => {
    expect(defaultSelectedIndex(items, 2)).toBe(0);
    expect(items[0]).toMatchObject({ key: 'tier-2', current: true, locked: false });
  });

  it('still one-taps Builder when entitled — Rush / Daily sit beside Play Auto', () => {
    const entitled = buildMenu(starterDone, true, { currentTier: 2 });
    expect(keysOf(entitled.items)).toEqual(['tier-2', 'rush', 'daily']);
    expect(keysOf(entitled.tucked)).toEqual([]);
    expect(entitled.items[0]?.key).toBe('tier-2');
  });
});

describe('buildMenu — started next tier (returning dashboard)', () => {
  const { items, tucked } = buildMenu(startedBuilder, false, { currentTier: 2 });

  it('reveals Root Rush and Daily after they start the next tier', () => {
    expect(keysOf(items)).toEqual(['rush', 'daily', 'tier-1', 'tier-2']);
    expect(items.map((it) => it.title)).toContain('Root Rush');
    expect(items.map((it) => it.title)).toContain('Daily Challenge');
  });

  it('keeps an owned paid tier open and tucks the rest', () => {
    expect(keysOf(tucked)).toEqual(['tier-3', 'tier-4', 'tier-5']);
    expect(tucked.every((t) => t.locked)).toBe(true);
    expect(tuckedSummary(tucked)).toBe('More tiers 🔒');
  });

  it('defaults selection to Builder once entitled and they have started it', () => {
    const entitled = buildMenu(startedBuilder, true, { currentTier: 2 });
    expect(defaultSelectedIndex(entitled.items, 2)).toBe(3);
    expect(homeSelectedIndex(null, entitled.items, 2)).toBe(3);
    expect(homeSelectedIndex(0, entitled.items, 2)).toBe(0);
    expect(homeSelectedIndex(null, entitled.items, 2, { dailyResume: true })).toBe(1);
    expect(entitled.items[1]).toMatchObject({ kind: 'mode', key: 'daily' });
    expect(homeSelectedIndex(null, entitled.items, 2, { dailyDone: true })).toBe(1);
    expect(homeSelectedIndex(null, entitled.items, 2, { dailyDone: true, learnedToday: true })).toBe(
      3,
    );
    expect(homeSelectedIndex(null, entitled.items, 2, { rushToday: true })).toBe(0);
    expect(entitled.items[0]).toMatchObject({ kind: 'mode', key: 'rush' });
    expect(
      homeSelectedIndex(null, entitled.items, 2, { dailyResume: true, rushToday: true }),
    ).toBe(1);
    expect(homeSelectedIndex(3, entitled.items, 2, { dailyResume: true })).toBe(3);
    expect(entitled.items[3]).toMatchObject({ key: 'tier-2', current: true });
    const builderRow = entitled.items[3];
    expect(builderRow?.kind).toBe('tier');
    if (builderRow?.kind !== 'tier') throw new Error('expected Builder tier');
    expect(builderRow.resumeName).toBe(builder[1]?.root);
    expect(builder[1]?.root).toBe('Astro');
    expect(isResumeTier(builderRow)).toBe(true);
    const starterRow = entitled.items.find((it) => it.kind === 'tier' && it.t === 1);
    expect(starterRow?.kind).toBe('tier');
    if (starterRow?.kind !== 'tier') throw new Error('expected Starter tier');
    expect(starterRow.pct).toBe(100);
    expect(starterRow.resumeName).toBeUndefined();
    expect(isResumeTier(starterRow)).toBe(false);
    const scholar = entitled.items.find((it) => it.kind === 'tier' && it.t === 3);
    expect(scholar?.kind).toBe('tier');
    if (scholar?.kind !== 'tier') throw new Error('expected Scholar tier');
    expect(scholar.done).toBe(0);
    expect(scholar.resumeName).toBeUndefined();
    expect(isResumeTier(scholar)).toBe(false);
  });

  it('shows unlocked higher tiers in the main list once entitled', () => {
    const entitled = buildMenu(startedBuilder, true, { currentTier: 2 });
    expect(keysOf(entitled.items)).toEqual([
      'rush',
      'daily',
      'tier-1',
      'tier-2',
      'tier-3',
      'tier-4',
      'tier-5',
    ]);
    expect(entitled.tucked).toEqual([]);
  });

  it('attaches the real Rush best on the returning-dashboard row — not a Starter teaser', () => {
    const label = rushBestLabel({ runs: 1, bestPct: 80, bestStars: 4, bestScore: 2400 });
    expect(label).toBe('A · 4★ · 2,400');
    const { items } = buildMenu(startedBuilder, false, {
      currentTier: 2,
      rushBest: label,
    });
    const rush = items.find((it) => it.kind === 'mode' && it.key === 'rush');
    expect(rush?.kind).toBe('mode');
    if (rush?.kind !== 'mode') throw new Error('expected Rush mode row');
    expect(rush.best).toBe('A · 4★ · 2,400');
    expect(rush.preview).toBeUndefined();
    expect(rush.previewDone).toBeFalsy();
  });

  it('also reveals the dashboard if they chose a mode without starting Builder', () => {
    const chose = buildMenu(starterDone, false, { currentTier: 1, choseMode: true });
    expect(keysOf(chose.items)).toEqual(['rush', 'daily', 'tier-1']);
    expect(keysOf(chose.tucked)).toEqual(['tier-2', 'tier-3', 'tier-4', 'tier-5']);
  });

  it('attaches today\'s three Daily names + meanings on the Daily tile', () => {
    const deal = pickDailyRoots(
      ROOTS.filter((r) => isRootOpenable(rootId(r), false)),
      dailySeed('2026-09-01', 'kid-a'),
    );
    const preview = dailyTilePreview(deal);
    expect(preview).toHaveLength(3);
    const { items } = buildMenu(startedBuilder, false, {
      currentTier: 1,
      dailyPreview: preview,
    });
    const daily = items.find((it) => it.kind === 'mode' && it.key === 'daily');
    expect(daily?.kind).toBe('mode');
    if (daily?.kind !== 'mode') throw new Error('expected Daily mode row');
    expect(daily.preview).toEqual(preview);
    expect(daily.previewDone).toBe(false);
    expect(daily.preview?.map((p) => p.root)).toEqual(deal.slice(0, 3).map((r) => r.root));
    expect(daily.preview?.map((p) => p.mean)).toEqual(deal.slice(0, 3).map((r) => r.mean));
  });

  it('keeps the three-line recap and marks it done after Daily is banked', () => {
    const deal = pickDailyRoots(
      ROOTS.filter((r) => isRootOpenable(rootId(r), false)),
      dailySeed('2026-09-01', 'kid-a'),
    );
    const preview = dailyTilePreview(deal);
    const { items } = buildMenu(startedBuilder, false, {
      currentTier: 1,
      dailyPreview: preview,
      dailyDone: true,
    });
    const daily = items.find((it) => it.kind === 'mode' && it.key === 'daily');
    expect(daily?.kind).toBe('mode');
    if (daily?.kind !== 'mode') throw new Error('expected Daily mode row');
    expect(daily.badge).toBe('DONE');
    expect(daily.preview).toEqual(preview);
    expect(daily.previewDone).toBe(true);
    expect(daily.preview?.map((p) => p.root)).toEqual(deal.slice(0, 3).map((r) => r.root));
    expect(daily.preview?.map((p) => p.mean)).toEqual(deal.slice(0, 3).map((r) => r.mean));
  });

  it('treats a mid-run Daily row as the resume land — not a fresh Start', () => {
    const deal = pickDailyRoots(
      ROOTS.filter((r) => isRootOpenable(rootId(r), false)),
      dailySeed('2026-09-01', 'kid-a'),
    );
    const remaining = deal.slice(2).map((r) => ({ root: r.root, mean: r.mean }));
    const { items } = buildMenu(startedBuilder, true, {
      currentTier: 2,
      dailyPreview: remaining,
      dailyResumeQi: 2,
      dailyTotal: 5,
      dailyNextName: deal[2]?.root,
    });
    const daily = items.find((it) => it.kind === 'mode' && it.key === 'daily');
    expect(daily).toBeTruthy();
    if (!daily) throw new Error('expected Daily mode row');
    expect(isDailyResumeItem(daily)).toBe(true);
    expect(defaultSelectedIndex(items, 2, { dailyResume: true })).toBe(
      items.findIndex((it) => it.kind === 'mode' && it.key === 'daily'),
    );
    expect(isDailyResumeItem(items[0]!)).toBe(false);
  });
});

describe('pickCurrentTier / entry root', () => {
  it('starts a new learner on Tier 1 / Bio', () => {
    expect(pickCurrentTier(NONE, false)).toBe(1);
    expect(entryRootName(1, NONE, false)).toBe('Bio');
  });

  it('resumes the next unfinished free root after they own one', () => {
    const owned = new Set<RootId>([firstId]);
    expect(pickCurrentTier(owned, false)).toBe(1);
    expect(entryRootName(1, owned, false)).toBe(second.root);
  });

  it('points at Builder after Starter when the next root is openable', () => {
    expect(pickCurrentTier(starterDone, true)).toBe(2);
    expect(entryRootName(2, starterDone, true)).toBe(firstBuilder.root);
  });
});

describe('tierTilePreview — returning dashboard peek', () => {
  it('peeks the next unlearned Starter roots after Bio — not Bio first', () => {
    const owned = new Set<RootId>([firstId]);
    const peek = tierTilePreview(1, owned, false);
    expect(peek[0]?.root).toBe(second.root);
    expect(second.root).toBe('Geo');
    expect(peek.map((p) => p.root)).not.toContain('Bio');
    expect(peek.map((p) => p.root)[0]).not.toBe('Bio');
    expect(peek[0]?.mean).toBe('');
    expect(peek[0]?.mean).not.toBe(second.mean);
    expect(entryRootName(1, owned, false)).toBe('Geo');
  });

  it('recaps owned roots when the tier is complete', () => {
    const recap = tierTilePreview(1, starterDone, false, { complete: true });
    expect(recap.map((p) => p.root)).toEqual(starter.slice(0, 4).map((r) => r.root));
    expect(recap[0]?.root).toBe('Bio');
    expect(recap.map((p) => p.mean)).toEqual(starter.slice(0, 4).map((r) => r.mean));
  });

  it('does not invent a catalog teaser when asked for unlearned on a finished tier', () => {
    expect(tierTilePreview(1, starterDone, false)).toEqual([]);
  });
});

describe('copy', () => {
  it('formats a Rush best as letter + stars, and combo only once it exists', () => {
    expect(rushBestLabel({ runs: 0, bestPct: 0, bestStars: 0, bestScore: 0 })).toBeUndefined();
    expect(rushBestLabel({ runs: 1, bestPct: 20, bestStars: 1 })).toBe('D · 1★');
    expect(rushBestLabel({ runs: 2, bestPct: 100, bestStars: 5, bestScore: 4500 })).toBe(
      'S · 5★ · 4,500',
    );
  });

  it('names a live Daily mid-run on the Rush row — not a combo-only dump', () => {
    expect(rushMenuSub({ dailyNextName: 'Chron' })).toBe('Daily waiting · Chron');
    expect(rushMenuSub({ dailyNextName: '  Chron  ' })).toBe('Daily waiting · Chron');
    expect(rushMenuSub({ dailyNextName: 'Chron', dailyDone: true })).toBe(
      'Combo run · match roots to meanings',
    );
    expect(rushMenuSub({})).toBe('Combo run · match roots to meanings');
  });

  it('says start/play on the next-Play board and jump back in on the dashboard', () => {
    expect(listHeading(true)).toBe('Start playing');
    expect(listHeading(false)).toBe('Jump back in');
    expect(listHeading(false, { pathDone: true })).toBe('Keep going');
    expect(listHeading(true, { pathDone: true })).toBe('Start playing');
    expect(listHeading(false, { missWaiting: true })).toBe('Remember');
    expect(listHeading(false, { pathDone: true, missWaiting: true })).toBe('Remember');
    expect(listHeading(true, { missWaiting: true })).toBe('Start playing');
    expect(listHint({ missWaiting: true, pointer: 'tap' })).toBe(
      'Tap to preview · tap again to remember',
    );
    expect(listHint({ missWaiting: true, pointer: 'keys' })).toBe(
      '↑ ↓ to browse · Enter to remember',
    );
    expect(listHint({ pointer: 'tap' })).toBe('Tap to preview · tap again to start');
    expect(listHint({ pointer: 'keys' })).toBe('↑ ↓ to browse · Enter to start');
    expect(listAria({ missWaiting: true })).toBe('Remember');
    expect(listAria({ missWaiting: true })).not.toMatch(/Choose what to play|start/i);
    expect(listAria()).toBe('Choose what to play');
  });

  it('names the next root on the primary button — Play, not Continue, while Starter is open', () => {
    expect(tierPrimaryLabel({ nextPlay: true, complete: false, rootName: 'Bio' })).toBe(
      'Play Bio ›',
    );
    expect(tierPrimaryLabel({ nextPlay: true, complete: false, rootName: 'Geo' })).toBe(
      'Play Geo ›',
    );
    expect(tierPrimaryLabel({ nextPlay: false, complete: false, rootName: 'Auto' })).toBe(
      'Continue Auto ›',
    );
    expect(
      tierPrimaryLabel({ nextPlay: false, complete: false, rootName: 'Geo', keepGoing: true }),
    ).toBe('Keep going · Geo ›');
    expect(tierPrimaryLabel({ nextPlay: false, complete: false, rootName: 'Urb', empty: true })).toBe(
      'Play Urb ›',
    );
    expect(tierPrimaryLabel({ nextPlay: false, complete: true, rootName: 'Bio' })).toBe(
      'Remember Bio ›',
    );
  });
});

describe('homeSecondaryAction — Browse / See all is the catalog, not Bio', () => {
  it('opens the index on Daily / Rush Browse roots — Chron mid-run still Continues Daily', () => {
    const { items } = buildMenu(startedBuilder, false, { currentTier: 2 });
    const rush = items.find((it) => it.kind === 'mode' && it.key === 'rush');
    const daily = items.find((it) => it.kind === 'mode' && it.key === 'daily');
    expect(rush && daily).toBeTruthy();
    if (!rush || !daily) throw new Error('fixture: Rush / Daily missing');
    expect(homeSecondaryAction(rush)).toEqual({ kind: 'index' });
    expect(homeSecondaryAction(daily)).toEqual({ kind: 'index' });
    expect(homeSecondaryAction(rush, { dailyResumeQi: 2 })).toEqual({ kind: 'daily' });
    expect(homeSecondaryAction(rush, { rememberMissId: 'geo' })).toEqual({ kind: 'rush' });
    expect(homeSecondaryAction(daily, { dailyResumeQi: 2 })).toEqual({ kind: 'index' });
    expect(homeSecondaryAction(daily, { dailyDone: true, learnedToday: false })).toEqual({
      kind: 'daily',
    });
    expect(homeSecondaryAction(daily, { dailyDone: true, learnedToday: true })).toEqual({
      kind: 'index',
    });
    expect(homeSecondaryAction(rush, { dailyResumeQi: 2 })).not.toEqual({ kind: 'tier', t: 1 });
  });

  it('opens the index on a complete tier See all — Remember is the primary', () => {
    const { items } = buildMenu(startedBuilder, true, { currentTier: 2 });
    const starterRow = items.find((it) => it.kind === 'tier' && it.t === 1);
    const builderRow = items.find((it) => it.kind === 'tier' && it.t === 2);
    expect(starterRow?.kind).toBe('tier');
    expect(builderRow?.kind).toBe('tier');
    if (starterRow?.kind !== 'tier' || builderRow?.kind !== 'tier') {
      throw new Error('fixture: Starter / Builder missing');
    }
    expect(starterRow.pct).toBe(100);
    expect(homeSecondaryAction(starterRow)).toEqual({ kind: 'index' });
    expect(homeSecondaryAction(starterRow, { rememberMissId: 'geo' })).toEqual({
      kind: 'tier',
      t: 1,
    });
    expect(homeSecondaryAction(builderRow)).toEqual({ kind: 'tier', t: 2 });
  });

  it('hides a lapsed 🔥 count and names the ended streak on Daily', () => {
    const { items } = buildMenu(startedBuilder, false, {
      currentTier: 2,
      dailyStreak: 7,
      dailyStreakEnded: 7,
    });
    const daily = items.find((it) => it.kind === 'mode' && it.key === 'daily');
    expect(daily?.kind).toBe('mode');
    if (daily?.kind !== 'mode') throw new Error('expected Daily row');
    expect(daily.sub).toBe('Your 7-day streak ended');
    expect(daily.best).toBeUndefined();
    expect(daily.sub).not.toMatch(/keep your streak|🔥/);

    const alive = buildMenu(startedBuilder, false, {
      currentTier: 2,
      dailyStreak: 7,
    }).items.find((it) => it.kind === 'mode' && it.key === 'daily');
    expect(alive?.kind).toBe('mode');
    if (alive?.kind !== 'mode') throw new Error('expected Daily row');
    expect(alive.sub).toBe('Five fresh roots · keep your streak');
    expect(alive.best).toBe('🔥 7');
  });

  it('still upgrades a locked paid teaser', () => {
    const { tucked } = buildMenu(startedBuilder, false, { currentTier: 2 });
    const locked = tucked.find((it) => it.locked);
    expect(locked).toBeTruthy();
    if (!locked) throw new Error('fixture: locked tier missing');
    expect(homeSecondaryAction(locked)).toEqual({ kind: 'upgrade' });
  });
});
