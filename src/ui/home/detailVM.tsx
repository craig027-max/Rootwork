import type { ReactNode } from 'react';
import { PALETTES, ROOTS, ROOTS_BY_ID, TIERS, rootId, rootsInTier, type Root } from '../../data/roots';
import {
  applyDailyAskedPreview,
  applyDailyPendingPreview,
  continueDailyLabel,
  dailyDoneLead,
  dailyNextRoot,
  dailyResumeCaption,
  dailyResumePreview,
  dailyResumeSentence,
  dailyTilePreview,
  type DailyAskedChip,
} from '../../core/daily';
import { askedChipOpen } from '../../core/deckFlow';
import { endedStreakPhrase, gradeForPct } from '../../core/stats';
import {
  entryRootName,
  rushBestLabel,
  tierEntryRoot,
  tierPrimaryLabel,
  tierTilePreview,
  TIER_TILE_PREVIEW_COUNT,
  type MenuItem,
} from './menu';
import { dailyDonePrimary, dailyWaitingLine, rushLearnReady, rushMissRememberReady } from '../modes/modeHandoff';
import { sceneForRoot } from '../sceneForRoot';
import {
  homeRushRecapPreview,
  peekChipDone,
  rememberMissCtaLabel,
  todayMissRecap,
  type RushRecap,
} from '../../core/rushRecap';
import { missFacePeek, samplePeekTap } from './samplePeek';
import { keepGoingLabel } from './todayProgress';
import { lessonPlayed, withHeldMean } from '../../core/playedMean';
import type { DetailVM } from './DetailPanel';

/** Preview scene caption — Missed Geo, not Geo · earth / Root Rush over Remember. */
export function detailSceneCaption(opts: {
  missed?: boolean;
  root?: string;
  mean?: string;
  fallback: string;
}): string {
  const name = opts.root?.replace(/\s+/g, ' ').trim();
  if (opts.missed && name) return `Missed ${name}`;
  const mean = opts.mean?.replace(/\s+/g, ' ').trim();
  if (name && mean) return `${name} · ${mean}`;
  if (name) return name;
  return opts.fallback;
}

function playedRoot(root: Root | undefined, completed: ReadonlySet<string>): boolean {
  return lessonPlayed(root ? rootId(root) : undefined, completed);
}

function sceneFrom(
  root: Root | undefined,
  fallback: { key: string; palKey: string; caption: string },
  opts: { missed?: boolean; name?: string; caption?: string; played?: boolean } = {},
) {
  const palKey = root?.pal ?? fallback.palKey;
  const p = PALETTES[palKey] ?? PALETTES.green!;
  const shown = opts.name?.replace(/\s+/g, ' ').trim() || root?.root;
  const caption = opts.caption?.replace(/\s+/g, ' ').trim();
  return {
    key: root ? sceneForRoot(root) : fallback.key,
    pal: p.pal,
    caption:
      !opts.missed && caption
        ? caption
        : detailSceneCaption({
            missed: opts.missed,
            root: shown,
            mean: opts.name || !opts.played ? undefined : root?.mean,
            fallback: fallback.caption,
          }),
  };
}

/** Chip text names the missed question. The tap stays on the root quiz. */
function askedMissSamples(miss: {
  id: string;
  name: string;
  mean?: string;
  also?: string;
  alsoMean?: string;
  alsoId?: string;
}) {
  return missFacePeek(miss).map((sample) => ({
    root: sample.root,
    mean: sample.mean,
    ok: false as const,
    ...(sample.asked ? { asked: sample.asked } : {}),
  }));
}

/** Derive the detail-panel view model from the selected menu row + live progress.
 *  Rush mid-run peeks Daily · N of 5 · {root} and offers Continue Daily —
 *  Browse roots must not dump Bio while Chron is still waiting. Named
 *  peek chips are real taps (Remember / Continue Daily / Continue {root}).
 *  Last Rush recap chips Remember the real run — never a Bio / Geo / Photo
 *  teaser. Hits keep ✓; a miss stays unmarked. Mid-run Daily keeps that
 *  tile empty so Chron stays the hero. After Daily is banked and today's
 *  learn is still open, Continue {root} is the fat tap — Play again must
 *  not sit over Chron. Done lead recaps today's five — not a fresh-start
 *  pitch. Recap chips Remember owned / Meet unowned. After Daily + a
 *  learn, an owned miss names Remember on the Rush tile and on Daily's
 *  own done landing — Play again is the ghost. Home lands on today's
 *  Rush, so that fat tap must be Remember {Geo} — not Play again over
 *  the same coral miss Today / result / Daily already named. Done
 *  lead drops Streak banked while that miss is waiting. Rush result
 *  already drops the giant grade / NEW BEST (#76). The Home tile now
 *  matches that chrome — Root Rush / Best so far / the A ring must
 *  not sit over Geo. Rush start now matches — Test your roots /
 *  Best so far must not sit over Geo. Home Daily now matches —
 *  Daily / DONE / Done for today / the 🔥 streak must not sit
 *  over Geo. Boot Continue / the Home HERE tile now match —
 *  Continue {learn} / Next · Auto must not sit over Geo.
 *  Progress chrome + the Remember visit now match — Jump back
 *  in / Tap continue / You already own must not sit over Geo.
 *  Complete Starter now matches — every root owned / Remember
 *  Bio / Your progress must not sit over Geo. Later progress
 *  now matches — Play Bene / Your progress / Ask a grown-up
 *  must not sit over Geo. Progress peek chips now match —
 *  Play Bene / Remember Bio / a fake ✓ must not sit over Geo.
 *  Browse / All Roots now matches — 183 roots / Bio ✓ first
 *  / a Scholar eyebrow must not sit over Geo. Deck strip /
 *  nav now matches — Starter / Card 02 / 183 must not sit
 *  over Geo. Browse sections now match — Tier 1 — Starter
 *  must not sit over Geo. Deck card / Prev now match —
 *  prove you know it / Geo · ? / Prev → Bio must not sit
 *  over Geo. Home list row titles now match — Tier 1 ·
 *  Starter must not sit over Geo. Rush / Daily list
 *  titles now match — Root Rush / Daily Challenge must
 *  not sit over Geo. Daily peek chips now match —
 *  today's five ✓ / Chron / Photo / Aqua must not sit
 *  over Geo under a Remember title. Rush peek chips
 *  now match — last-run Photo ✓ / Bio ✓ must not sit
 *  over Geo under that same title. Overlay eyebrows
 *  now match — Root Rush / Daily Challenge / Starter
 *  / Choose your level must not sit over Geo under
 *  that same title. Home list hints / detail scene
 *  now match — tap again to start / Geo · earth /
 *  Choose what to play must not sit over Geo under
 *  that same Remember heading. Overlay close now
 *  matches — Close quiz / Close daily must not
 *  sit over Geo under that same heading. Daily
 *  Home ghost now matches — Home must not sit
 *  over Geo under that same heading. */
export function buildDetailVM(
  item: MenuItem,
  extra: {
    dailyRoots: Root[];
    dailyDone: boolean;
    /** Next unanswered Daily index when a mid-run is live. */
    dailyResumeQi?: number | null;
    /** Today's result chips — Biography, not Bio / life. Another day stays unset. */
    dailyAsked?: readonly (DailyAskedChip | null)[] | null;
    /** Question Continue will open. Absent — the lead stays on the root. */
    dailyNextFace?: { name: string; mean?: string } | null;
    dailyTotal?: number;
    streak: number;
    /** Stored streak that already lapsed. Zero or unset while it can still be kept. */
    streakEnded?: number;
    nextPlay: boolean;
    completed: Set<string>;
    entitled: boolean;
    /** Today ✓ — resume CTA is Keep going, not another Continue. */
    pathDone?: boolean;
    learnedToday?: boolean;
    rememberMissId?: string | null;
    rememberMissName?: string;
    rememberMissAsked?: string;
    rememberMissAskedMean?: string;
    rememberAlso?: string;
    rememberAlsoId?: string | null;
    rememberAlsoAsked?: string;
    rememberAlsoAskedMean?: string;
    rushRuns?: number;
    rushBestPct?: number;
    rushBestStars?: number;
    rushBestScore?: number;
    /** Last finished Rush — named Remember chips, not a Starter teaser. */
    rushRecap?: RushRecap | null;
  },
): DetailVM {
  if (item.kind === 'mode') {
    if (item.key === 'rush') {
      const played = (extra.rushRuns ?? 0) > 0;
      const bestPct = extra.rushBestPct ?? 0;
      const bestStars = extra.rushBestStars ?? 0;
      const bestScore = extra.rushBestScore ?? 0;
      const recap = rushBestLabel({
        runs: extra.rushRuns ?? 0,
        bestPct,
        bestStars,
        bestScore,
      });
      const nextDaily = dailyNextRoot(extra.dailyRoots, extra.dailyResumeQi);
      const waiting = dailyWaitingLine({
        dailyResumeQi: extra.dailyResumeQi,
        dailyTotal: extra.dailyRoots.length || extra.dailyTotal,
        dailyNextName: extra.dailyNextFace?.name ?? nextDaily?.root,
        dailyNextMean: extra.dailyNextFace?.mean ?? nextDaily?.mean,
      });
      const total = extra.dailyRoots.length || extra.dailyTotal || 5;
      const qi = extra.dailyResumeQi;
      const continueDaily =
        waiting &&
        typeof qi === 'number' &&
        Number.isInteger(qi) &&
        qi >= 1 &&
        qi < total
          ? continueDailyLabel(qi, total)
          : null;
      const missOpts = {
        dailyResumeQi: extra.dailyResumeQi,
        dailyTotal: extra.dailyRoots.length || extra.dailyTotal,
        dailyDone: extra.dailyDone,
        learnedToday: extra.learnedToday,
        rememberMissId: extra.rememberMissId,
        rememberMissName: extra.rememberMissName,
        rememberMissAsked: extra.rememberMissAsked,
        rememberMissAskedMean: extra.rememberMissAskedMean,
        rememberAlso: extra.rememberAlso,
        rememberAlsoId: extra.rememberAlsoId,
        rememberAlsoAsked: extra.rememberAlsoAsked,
        rememberAlsoAskedMean: extra.rememberAlsoAskedMean,
      };
      const miss = rushMissRememberReady(extra.completed, extra.entitled, missOpts);
      const learn = rushLearnReady(extra.completed, extra.entitled, missOpts);
      const learnRoot =
        learn?.rootId ? ROOTS_BY_ID[learn.rootId] : undefined;
      const missHero = Boolean(miss && !continueDaily);
      const missRoot = miss ? ROOTS_BY_ID[miss.id] : undefined;
      const missSamples = missHero && miss ? askedMissSamples(miss) : [];
      const rushPeek = missHero
        ? []
        : homeRushRecapPreview(extra.rushRecap, {
            dailyResume: Boolean(continueDaily),
          });
      const rushSamples = missHero
        ? missSamples
        : rushPeek.map((s) => {
            const open = s.asked ? askedChipOpen(s.id, extra.completed, s.asked) : null;
            return {
              ...s,
              owned: extra.completed.has(s.id),
              opensWord: open?.entry === 'asked',
            };
          });
      const rushMore = missHero
        ? 0
        : extra.rushRecap
          ? Math.max(0, extra.rushRecap.roots.length - rushSamples.length)
          : 0;
      const rushReplay = played ? 'Play again 🎯' : 'Start the run 🎯';
      const recapLine =
        !missHero && recap
          ? ` Best so far — ${recap}${bestScore > 0 ? ' combo' : ''}.`
          : '';
      return {
        jewel: item.jewel,
        animKey: item.key,
        eyebrow: missHero ? 'Remember' : 'Quiz Mode',
        big: missHero && miss ? `Remember ${miss.name}` : 'Root Rush',
        lead: missHero
          ? 'Play again is just for fun.'
          : `Match roots to meanings and rack up combos — every right answer in a row multiplies your score. Ten questions a run; beat your best.${recapLine}`,
        ring: !missHero && played
          ? { pct: bestPct, label: gradeForPct(bestPct) }
          : undefined,
        pmA: !missHero && played ? `${bestStars}★ best` : undefined,
        pmB: !missHero && played
          ? bestScore > 0
            ? `${bestScore.toLocaleString('en-US')} combo`
            : 'Ten questions a run'
          : undefined,
        samples: rushSamples,
        sampleLines: rushSamples.length > 0,
        samplesDone:
          !missHero &&
          rushSamples.length > 0 &&
          rushSamples.every((s) => peekChipDone({ ok: s.ok })),
        sampleTap: samplePeekTap({
          mode: 'rush',
          missHero,
          sampleCount: rushSamples.length,
        }),
        moreCount: rushMore,
        // Mid-run: Play again stays; Continue Daily is the ghost.
        // Path-done miss: Remember Geo is the fat tap — Play again
        // must not sit over the same miss Today already named.
        // Daily banked + Today still names Continue / Keep going: that
        // tap. Browse roots must not dump Bio over any of those.
        primary: {
          label: miss && missHero
            ? rememberMissCtaLabel(miss.name)
            : learn ? learn.label : rushReplay,
        },
        secondary: {
          label:
            continueDaily ??
            (missHero || learn
              ? played
                ? 'Play again ›'
                : 'Start the run ›'
              : 'Browse roots'),
        },
        waiting: continueDaily
          ? waiting
          : miss
            ? todayMissRecap(miss.name, miss.also)
            : learn
              ? [
                  learn.rootName,
                  learnRoot && lessonPlayed(rootId(learnRoot), extra.completed)
                    ? learnRoot.mean.replace(/\s+/g, ' ').trim()
                    : '',
                ]
                  .filter((part) => Boolean(part?.trim()))
                  .join(' · ')
              : waiting,
        waitingMiss: missHero,
        scene: sceneFrom(
          missRoot ?? learnRoot,
          { key: 'heat', palKey: 'fire', caption: 'Root Rush' },
          {
            missed: missHero,
            name: missHero ? miss?.name : undefined,
            played: playedRoot(missRoot ?? learnRoot, extra.completed),
          },
        ),
        heroCta: Boolean(learn || missHero),
      };
    }
    const dailyResume =
      extra.dailyResumeQi != null && extra.dailyResumeQi >= 1 ? extra.dailyResumeQi : null;
    const nextDaily = dailyNextRoot(extra.dailyRoots, dailyResume);
    const dailySamples = withHeldMean(
      applyDailyPendingPreview(
        applyDailyAskedPreview(
          extra.dailyDone
            ? dailyTilePreview(extra.dailyRoots)
            : dailyResume != null
              ? dailyResumePreview(extra.dailyRoots, dailyResume)
              : dailyTilePreview(extra.dailyRoots),
          extra.dailyAsked,
        ),
        nextDaily?.root,
        extra.dailyDone ? null : extra.dailyNextFace,
      ),
      extra.completed,
    );
    const remainingAfterPeek =
      extra.dailyDone || dailyResume == null
        ? extra.dailyRoots.length - dailySamples.length
        : extra.dailyRoots.length - dailyResume - dailySamples.length;
    const endedDays =
      !extra.dailyDone && extra.streak <= 0 && (extra.streakEnded ?? 0) > 0
        ? Math.max(0, Math.round(extra.streakEnded ?? 0))
        : 0;
    const endedPhrase = endedDays > 0 ? endedStreakPhrase(endedDays) : '';
    const streakLine =
      extra.streak > 0 && !extra.dailyDone
        ? ` You're on a 🔥 ${extra.streak}-day streak.`
        : '';
    const keepPitch = `Five fresh roots every day. See the animation, tap what it means, keep your streak.`;
    const freshLead = endedPhrase
      ? `Five fresh roots every day. ${endedPhrase} — today's five start a new one.`
      : `${keepPitch}${streakLine}`;
    const midLead = nextDaily
      ? `${dailyResumeSentence(nextDaily, extra.dailyNextFace, {
          revealMean: lessonPlayed(rootId(nextDaily), extra.completed),
        })} ${dailyResume} of ${extra.dailyRoots.length} already yours.`
      : endedPhrase
        ? freshLead
        : keepPitch;
    const resumeTail = nextDaily ? streakLine || (endedPhrase ? ` ${endedPhrase}.` : '') : streakLine;
    const missOpts = {
      dailyDone: extra.dailyDone,
      learnedToday: extra.learnedToday,
      rememberMissId: extra.rememberMissId,
      rememberMissName: extra.rememberMissName,
      rememberMissAsked: extra.rememberMissAsked,
      rememberMissAskedMean: extra.rememberMissAskedMean,
      rememberAlso: extra.rememberAlso,
      rememberAlsoId: extra.rememberAlsoId,
      rememberAlsoAsked: extra.rememberAlsoAsked,
      rememberAlsoAskedMean: extra.rememberAlsoAskedMean,
    };
    const miss = extra.dailyDone
      ? rushMissRememberReady(extra.completed, extra.entitled, missOpts)
      : null;
    const missSamples = miss ? askedMissSamples(miss) : [];
    const doneLead = extra.dailyDone
      ? dailyDoneLead(extra.streak, { missWaiting: Boolean(miss) })
      : null;
    const doneNext = extra.dailyDone
      ? dailyDonePrimary(extra.completed, extra.entitled, missOpts)
      : null;
    // Banked Daily + unfinished Today path: Continue {learn} / Rush is the
    // fat tap. Play again stays the ghost. Once today's learn is done,
    // Daily's own tap is Play again (Keep going lives on the HERE tier)
    // — unless a Rush miss is still waiting, then Remember is the hero.
    const doneHero = Boolean(doneNext && (miss || !extra.learnedToday));
    const nextLearnRoot =
      doneHero && doneNext?.kind === 'learn' && doneNext.rootId
        ? ROOTS_BY_ID[doneNext.rootId]
        : undefined;
    const missRoot = miss ? ROOTS_BY_ID[miss.id] : undefined;
    return {
      jewel: item.jewel,
      animKey: item.key,
      eyebrow: miss ? 'Remember' : 'Daily Challenge',
      big: miss ? `Remember ${miss.name}` : 'Daily',
      lead: doneLead ? doneLead : dailyResume == null ? freshLead : `${midLead}${resumeTail}`,
      samples: miss
        ? missSamples
        : extra.dailyDone
          ? dailySamples.map((s) => {
              const catalog = ROOTS.find((r) => r.root === s.root);
              const open =
                catalog && s.asked
                  ? askedChipOpen(rootId(catalog), extra.completed, s.asked)
                  : null;
              return {
                ...s,
                owned: Boolean(catalog && extra.completed.has(rootId(catalog))),
                opensWord: open?.entry === 'asked',
              };
            })
          : dailySamples,
      sampleLines: true,
      samplesDone: extra.dailyDone && dailySamples.length > 0 && !miss,
      samplesNext: Boolean(dailyResume != null && !extra.dailyDone && dailySamples.length > 0),
      sampleTap: samplePeekTap({
        mode: 'daily',
        dailyDone: extra.dailyDone,
        missHero: Boolean(miss),
        sampleCount: miss ? missSamples.length : dailySamples.length,
      }),
      moreCount: miss ? 0 : Math.max(0, remainingAfterPeek),
      primary: {
        label: extra.dailyDone
          ? doneHero && doneNext
            ? doneNext.label
            : 'Play again 📅'
          : dailyResume != null
            ? continueDailyLabel(dailyResume, extra.dailyRoots.length || extra.dailyTotal || 5)
            : 'Start daily 📅',
      },
        // Unfinished Today path / Remember miss: Play again is the ghost.
        // Otherwise Browse roots opens the catalog (Remember for owned) —
        // not Bio teach.
        secondary: { label: doneHero ? 'Play again ›' : 'Browse roots' },
      waiting: miss ? todayMissRecap(miss.name, miss.also) : undefined,
      waitingMiss: Boolean(miss),
      scene: sceneFrom(
        missRoot ?? nextLearnRoot ?? nextDaily ?? extra.dailyRoots[0],
        {
          key: 'stars',
          palKey: 'gold',
          caption: 'Daily',
        },
        {
          missed: Boolean(miss),
          name: miss?.name,
          played: playedRoot(
            missRoot ?? nextLearnRoot ?? nextDaily ?? extra.dailyRoots[0],
            extra.completed,
          ),
          caption:
            !miss && nextDaily
              ? dailyResumeCaption(nextDaily, extra.dailyNextFace, {
                  revealMean: lessonPlayed(rootId(nextDaily), extra.completed),
                })
              : undefined,
        },
      ),
      // Mid-run: park Continue Daily · N of 5 under the next-root scene —
      // same one-tap Rush / Today already name, so Aqua is not buried.
      // Path-done miss parks Remember Geo the same way.
      heroCta: Boolean(dailyResume != null && !extra.dailyDone) || Boolean(miss),
    };
  }

  const roots = rootsInTier(item.t);
  const teaser = roots.slice(0, TIER_TILE_PREVIEW_COUNT);
  const name = TIERS[item.t - 1]?.n ?? 'Starter';
  const rootName = entryRootName(item.t, extra.completed, extra.entitled);
  const entry = tierEntryRoot(item.t, extra.completed, extra.entitled);
  const reviewing = Boolean(entry && extra.completed.has(rootId(entry)));

  const miss = rushMissRememberReady(extra.completed, extra.entitled, {
    dailyDone: extra.dailyDone,
    learnedToday: extra.learnedToday,
    rememberMissId: extra.rememberMissId,
    rememberMissName: extra.rememberMissName,
    rememberMissAsked: extra.rememberMissAsked,
    rememberMissAskedMean: extra.rememberMissAskedMean,
    rememberAlso: extra.rememberAlso,
    rememberAlsoId: extra.rememberAlsoId,
    rememberAlsoAsked: extra.rememberAlsoAsked,
    rememberAlsoAskedMean: extra.rememberAlsoAskedMean,
  });
  const missHero = Boolean(miss);
  const missRoot = missHero && miss ? ROOTS_BY_ID[miss.id] : undefined;

  if (item.locked) {
    if (missHero && miss) {
      const missSamples = askedMissSamples(miss);
      return {
        jewel: item.jewel,
        animKey: item.key,
        eyebrow: 'Remember',
        big: `Remember ${miss.name}`,
        lead: 'Ask a grown-up is just for fun.',
        samples: missSamples,
        sampleLines: missSamples.length > 0,
        sampleTap: samplePeekTap({ missHero: true, sampleCount: missSamples.length }),
        moreCount: 0,
        primary: { label: rememberMissCtaLabel(miss.name) },
        secondary: { label: '🔓 Ask a grown-up to unlock' },
        waiting: todayMissRecap(miss.name, miss.also),
        waitingMiss: true,
        scene: sceneFrom(missRoot, { key: 'dna', palKey: item.jewel, caption: name }, { missed: true, name: miss.name }),
        heroCta: true,
      };
    }
    return {
      jewel: item.jewel,
      animKey: item.key,
      eyebrow: item.title,
      big: name,
      locked: true,
      lead: leadWithNames(`${name} unlocks the full curriculum — roots like `, teaser.slice(0, 3)),
      samples: teaser.map((r) => ({
        root: r.root,
        mean: lessonPlayed(rootId(r), extra.completed) ? r.mean : '',
      })),
      sampleTap: samplePeekTap({ locked: true, sampleCount: teaser.length }),
      moreCount: Math.max(0, item.total - teaser.length),
      primary: { label: '🔓 Ask a grown-up to unlock' },
      scene: sceneFrom(teaser[0], { key: 'dna', palKey: item.jewel, caption: name }, {
        played: playedRoot(teaser[0], extra.completed),
      }),
    };
  }

  const complete = item.pct === 100;
  const empty = item.done === 0;
  const firstPlay = extra.nextPlay;
  const resumeNow = !firstPlay && !complete;
  // First-run stays one Play {root} — no four-root dump. Returning dashboard
  // peeks the next unlearned roots, or recaps owned ones once the tier is done.
  // In-progress resume lifts Continue {root} to a hero tap so recap chrome
  // does not bury the one-tap. Path-done Rush miss: Remember Geo is that
  // tap — Continue {learn} / Next · Auto / the % ring must not sit over Geo.
  // Complete Starter matches — every root owned / Remember Bio / the
  // ✓ recap on Geo must not sit over that same miss. Later progress
  // matches — Play Bene / Your progress / Ask a grown-up must not
  // sit over that same miss. Peek chips now match — Play Bene /
  // Remember Bio / a fake ✓ must not sit over that same miss.
  // Browse / the Scholar eyebrow now match — All Roots / Bio ✓
  // / Tier 3 · Scholar must not sit over that same miss. Home
  // list row titles now match — Tier 1 · Starter must not sit
  // over Geo when the sub already says Missed · remember.
  const missSamples = missHero && miss ? askedMissSamples(miss) : [];
  const peek = firstPlay
    ? []
    : missHero
      ? missSamples
      : tierTilePreview(item.t, extra.completed, extra.entitled, { complete });
  const sceneRoot = missRoot
    ? missRoot
    : firstPlay
      ? entry
      : (roots.find((r) => r.root === peek[0]?.root) ?? entry ?? teaser[0]);
  const remaining = complete ? item.total - peek.length : item.total - item.done - peek.length;
  return {
    jewel: item.jewel,
    animKey: item.key,
    eyebrow: missHero ? 'Remember' : item.title,
    big: missHero && miss ? `Remember ${miss.name}` : name,
    lead: missHero
      ? complete
        ? `Remember ${rootName} is just for fun.`
        : empty
          ? `Play ${rootName} is just for fun.`
          : 'Keep going is just for fun.'
      : firstPlay
        ? `Play to meet ${rootName}.`
        : complete
          ? `${item.sub} — every root owned.`
          : empty
            ? `Play to meet ${rootName}.`
            : reviewing
              ? `${item.sub}.`
              : leadWithNames(`${item.sub} — next up `, peek),
    ring: firstPlay || missHero ? undefined : { pct: item.pct, label: complete ? '✓' : `${item.pct}%` },
    pmA: firstPlay || missHero ? undefined : `${item.done} of ${item.total} roots owned`,
    pmB:
      firstPlay || missHero
        ? undefined
        : complete
          ? 'Tier complete'
          : `${item.total - item.done} roots to go`,
    samples: missHero
      ? missSamples
      : peek.map((s) => (complete ? { ...s, ok: true } : s)),
    sampleLines: !firstPlay && peek.length > 0,
    samplesDone: complete && peek.length > 0 && !missHero,
    sampleTap: samplePeekTap({
      nextPlay: firstPlay,
      missHero,
      complete,
      empty,
      sampleCount: peek.length,
    }),
    moreCount: firstPlay || missHero ? 0 : Math.max(0, remaining),
    primary: {
      label: missHero && miss
        ? rememberMissCtaLabel(miss.name)
        : tierPrimaryLabel({
            nextPlay: firstPlay,
            complete,
            rootName,
            empty,
            owned: reviewing && !complete,
            keepGoing: Boolean(extra.pathDone && resumeNow),
          }),
    },
    secondary: missHero
      ? {
          label: complete
            ? `Remember ${rootName} ›`
            : empty
              ? `Play ${rootName} ›`
              : keepGoingLabel(rootName),
        }
      : complete
        ? { label: 'See all roots' }
        : undefined,
    waiting: missHero && miss ? todayMissRecap(miss.name, miss.also) : undefined,
    waitingMiss: missHero,
    scene: sceneFrom(
      sceneRoot,
      { key: 'dna', palKey: item.jewel, caption: name },
      {
        missed: missHero,
        name: missHero ? miss?.name : undefined,
        played: playedRoot(sceneRoot, extra.completed),
      },
    ),
    heroCta: firstPlay || resumeNow || missHero,
  };
}

function leadWithNames(prefix: string, samples: { root: string }[]): ReactNode {
  return (
    <>
      {prefix}
      {samples.map((r, i) => (
        <span key={r.root.toLowerCase()}>
          <b>{r.root}</b>
          {i < samples.length - 1 ? ', ' : '.'}
        </span>
      ))}
    </>
  );
}
