import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useWondralStore } from '../app/store';
import { useEntitledForDisplay } from '../app/hooks';
import { PALETTES, ROOTS, ROOTS_BY_ID, TIERS, rootId, isRootOpenable } from '../data/roots';
import {
  dailyNextRoot,
  dailySeed,
  liveDailyPending,
  localDayKey,
  pickDailyRoots,
  liveDailyResumeQi,
  shuffleWith,
} from '../core/daily';
import { dailyShownNext } from '../core/recall';
import { buildRushQuestion, type RushQuestion } from '../core/rush';
import { askedChipOpen, resultChipAria } from '../core/deckFlow';
import {
  homeRushRecapPreview,
  liveRushRecap,
  rushBuildMissLine,
  rushGlossMissLine,
  rushMissLine,
  rushAnswerKind,
  rushComboLabel,
  rushResultTallyLabel,
  RUSH_RETRY_LABEL,
  rushPartMissLine,
  rushAskedChip,
  rushRecapChipLabel,
  rushWordMissLine,
  rushRecapFromRun,
  rushShownYesLine,
  rushYesHoldMs,
  todayRushRecap,
} from '../core/rushRecap';
import type { RunResult } from '../core/stats';
import { answerLiveText } from './a11y/answerLive';
import { LiveStatus } from './a11y/LiveStatus';
import { quizShortcutOwnsKey } from './a11y/quizKeys';
import { useFocusTrap } from './a11y/useFocusTrap';
import { Scene } from './Scene';
import { sceneForRoot } from './sceneForRoot';
import { learnedRootToday, listRushMissAsked, listRushMissRemember, rootLabel } from './home/todayProgress';
import {
  buildModeEmpty,
  buildRushResultNext,
  buildRushStart,
  learnNextAction,
  overlayCloseLabel,
  type ModeCta,
} from './modes/modeHandoff';
import { samplePeekLabel } from './home/samplePeek';
import { wordBuilderForCorrectAnswer } from '../core/wordBuilder';
import { TactileCheckmark } from './components/TactileCheckmark';
import { WordBuilderMoment } from './components/WordBuilderMoment';
import { SegmentPillTrack } from './tactile/SegmentPillTrack';
import {
  missesFor,
  repeatMissHelp,
  repeatMissHint,
  repeatMissLesson,
  repeatQuestionKey,
} from '../core/repeatMiss';
import { useRepeatMiss } from './useRepeatMiss';
import { prefetchRootClips } from '../core/speak';

/**
 * Root Rush — the full-screen jewel-themed quiz overlay, ported from the design
 * package (rootwork/ui_kits/rootwork-app/roots-quiz.js). Three question types,
 * combo scoring up to 8×, per-question jewel re-theming, and a graded result
 * screen. Runs only over roots the learner can actually open (the free starter set;
 * everything once entitled) and banks stars / accuracy / XP / streak via the
 * store (core/stats) exactly once per finished run.
 *
 * A live Daily mid-run stays named: start peeks Daily · 2 of 5 · Chron ·
 * time and offers Continue Daily · 3 of 5 — same tap Home / result
 * already use. After Daily + a learn, an owned miss is Remember Geo —
 * Play again still starts Rush, but it is not the fat tap over Geo on
 * result, Home, or start (Change level), and start / result titles
 * are Remember Geo — not Test your roots / Best so far / a giant
 * grade / NEW BEST over that same miss. Start / result / Home
 * peek chips now match — last-run Photo ✓ / Bio ✓ must not sit
 * over Geo under that Remember title. Overlay eyebrows now
 * match — Root Rush / Starter / Choose your level must not
 * sit over Geo under that same title. Overlay close now
 * matches — Close quiz must not sit over Geo under
 * that same title. Daily Home ghost now matches —
 * Home must not sit over Geo under that same title.
 * Rush Home ghost now matches — Home → must not
 * sit over Geo under that same title.
 * After Daily is banked and Today still names Continue / Keep going,
 * that tap is the start / result hero — Play again stays the ghost
 * and the grade stays.
 *
 * A correct tap names the meaning (Yes — Chron means time) then keeps
 * the combo auto-advance. A short root Yes stays 1.6s. A school-word
 * Yes stays long enough to read that sentence. A miss names it too
 * (Nope — Chron means time)
 * and Try again asks that same question — not Next onto a different
 * word. A later correct tap names it without points; the first miss
 * still counts. The combo slot says Streak reset or No points on that
 * miss — not Combo ready over a tap that will not score. The result
 * tally says first try once any miss is on the board. A which-word
 * tap names that school word (Yes — Biology. Built from …), not Bio
 * means life. The result list names that same thing — Biography,
 * not Bio / life — and Home plus the next start peek use that stored
 * chip. A Remember miss still names the root. Tapping a school-word
 * chip opens that word, then Home. A root chip, a piece, and Remember
 * stay on the root.
 * Result + start recap this run as
 * Remember chips — hits keep ✓, misses stay Missed. Owned roots hold
 * meaning then Home, never Bio → Geo. A correct owned hit banks today's
 * Remember the same way Daily already does.
 */

const ROUND = 10;
const MAX_MULT = 8;

// ── accent (jewel re-theming) ─────────────────────────────────

interface Accent {
  qc: string;
  qgrad: string;
}

/** Brand accent for the start screen / non-S results (jade hero gradient). */
const HERO_ACCENT: Accent = { qc: 'var(--jewel-jade-rgb)', qgrad: 'var(--gradient-hero)' };
/** Grade-S celebration accent — gold over --gradient-fire, as the package. */
const FIRE_ACCENT: Accent = { qc: '255,194,77', qgrad: 'var(--gradient-fire)' };

function accentStyle(a: Accent): CSSProperties {
  return { '--qc': a.qc, '--qgrad': a.qgrad } as CSSProperties;
}

function rushTeach(q: RushQuestion): string {
  if (q.type === 'part' && q.part && q.partMean) return rushPartMissLine(q.part, q.partMean, q.partWord);
  if (q.type === 'gloss' && q.glossWord && q.gloss) return rushGlossMissLine(q.glossWord, q.gloss);
  if (q.type === 'build' && q.buildWord && q.buildSplit) return rushBuildMissLine(q.buildWord, q.buildSplit);
  if (q.type === 'word' && q.word) return rushWordMissLine(q.word, q.wordSplit);
  return rushMissLine(q.root.root, q.root.mean);
}

type Phase = 'start' | 'play' | 'result';

export function RootRush() {
  const entitled = useEntitledForDisplay();
  const setView = useWondralStore((s) => s.setView);
  const openAsk = useWondralStore((s) => s.openAsk);
  const openRoot = useWondralStore((s) => s.openRoot);
  const recordQuizRun = useWondralStore((s) => s.recordQuizRun);
  const rememberRushHit = useWondralStore((s) => s.rememberRushHit);
  const rushRecap = useWondralStore((s) => s.rushRecap);
  const stats = useWondralStore((s) => s.stats);
  const completed = useWondralStore((s) => s.completedRoots);
  const progress = useWondralStore((s) => s.progress);
  const dailyRun = useWondralStore((s) => s.dailyRun);
  const studentId = useWondralStore((s) => s.activeStudentId);

  const [phase, setPhase] = useState<Phase>('start');
  const [tier, setTier] = useState(0); // 0 = all (accessible) tiers
  const [runSeed, setRunSeed] = useState(0); // fresh question set per run
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<RunResult | null>(null);
  const [newBestScore, setNewBestScore] = useState(false);
  const [hits, setHits] = useState<boolean[]>([]);
  const hitsRef = useRef<boolean[]>([]);
  /** This miss broke a visible 🔥 streak. Cleared when the question changes. */
  const [comboBroke, setComboBroke] = useState(false);
  /** Try again already cleared this miss. A later miss on it is not a new streak break. */
  const [retriedMiss, setRetriedMiss] = useState(false);
  /** A question parked after a third miss, asked once the others are done. */
  const [extra, setExtra] = useState<RushQuestion | null>(null);
  const [onExtra, setOnExtra] = useState(false);
  const repeatMiss = useRepeatMiss(studentId);
  const recordedRunRef = useRef(-1); // runSeed of the last banked run

  // Every root the learner may open (free starter set, plus owned; all once entitled) — the
  // quiz never touches locked content, for prompts or distractors.
  const pool = useMemo(
    () => ROOTS.filter((r) => isRootOpenable(rootId(r), entitled, completed)),
    [entitled, completed],
  );
  const avail = useMemo(() => (tier > 0 ? pool.filter((r) => r.t === tier) : pool), [pool, tier]);
  const day = localDayKey();
  const dailyRoots = useMemo(
    () => pickDailyRoots(pool, dailySeed(day, studentId)),
    [pool, day, studentId],
  );
  const dailyResumeQi = liveDailyResumeQi(
    dailyRun,
    day,
    studentId,
    dailyRoots.length,
    stats.lastDailyDay,
  );
  const dailyNext = dailyNextRoot(dailyRoots, dailyResumeQi);
  const dailyFace = dailyShownNext({
    root: dailyNext,
    pool,
    pending: liveDailyPending(dailyRun, day, studentId),
    day,
    studentId,
    qi: dailyResumeQi,
  });
  const dailyResume = {
    dailyResumeQi,
    dailyTotal: dailyRoots.length,
    dailyNextName: dailyFace?.name ?? dailyNext?.root,
    dailyNextMean: dailyFace?.mean ?? dailyNext?.mean,
  };
  const dailyDone = stats.lastDailyDay === day;
  const learnedId = learnedRootToday(progress, day);
  const nextLearn = learnNextAction(completed, entitled);
  const rushToday = todayRushRecap(rushRecap, studentId, day);
  const rushMissExclude = [learnedId, nextLearn.rootId, ...dailyRoots.map((r) => rootId(r))];
  const rushMissIds = listRushMissRemember(rushToday, progress, day, {
    exclude: rushMissExclude,
  });
  const rushMissAsked = listRushMissAsked(rushToday, progress, day, {
    exclude: rushMissExclude,
  });
  const rushMissId = rushMissIds[0] ?? null;
  const missRemember = {
    rememberMissId: rushMissId,
    rememberMissName: rootLabel(rushMissId).name,
    rememberMissAsked: rushMissAsked[0]?.name,
    rememberMissAskedMean: rushMissAsked[0]?.mean,
    rememberAlso: rootLabel(rushMissIds[1]).name,
    rememberAlsoId: rushMissIds[1],
    rememberAlsoAsked: rushMissAsked[1]?.name,
    rememberAlsoAskedMean: rushMissAsked[1]?.mean,
    dailyDone,
    learnedToday: learnedId !== null,
  };
  const rushNext = buildRushResultNext(completed, entitled, { ...dailyResume, ...missRemember });

  // Question set for the current run — reseeded by `runSeed` so "Play again"
  // always deals a fresh round.
  const questions = useMemo<RushQuestion[]>(() => {
    const chosen = shuffleWith(avail).slice(0, Math.min(ROUND, avail.length));
    return chosen.map((d) => buildRushQuestion({ root: d, scoped: avail, all: pool }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runSeed reshuffles on purpose
  }, [avail, pool, runSeed]);

  const q = onExtra && extra ? extra : questions[qi];
  const upcomingRush = questions[qi + 1];

  useEffect(() => {
    if (q) prefetchRootClips(q.root.root);
    if (upcomingRush) prefetchRootClips(upcomingRush.root.root);
  }, [q, upcomingRush]);
  const answered = picked !== null;
  const answeredCorrect = answered && q ? (q.opts[picked!]?.ok ?? false) : false;
  const isLast = qi + 1 >= questions.length;
  const repeatKey = q ? repeatQuestionKey({ rootId: rootId(q.root), kind: q.type, ask: q.ask }) : '';
  const repeatMisses = missesFor(repeatMiss.book, repeatKey);
  const repeatHelp = repeatMissHelp(repeatMisses);
  const showReteach = answered && !answeredCorrect && repeatHelp === 'reteach';
  const repeatHasLater = !onExtra && qi + 1 < questions.length;
  const repeatLesson = q ? repeatMissLesson(rushTeach(q), repeatHasLater) : null;
  const repeatHint = q && picked === null && repeatMisses >= 2 ? repeatMissHint(rushTeach(q)) : null;
  const mult = Math.min(MAX_MULT, Math.max(1, streak));
  const yesLine =
    phase === 'play' && q && answeredCorrect
      ? rushShownYesLine(q, {
          practice: hits[qi] === false,
          points: 100 * mult,
          mult,
        })
      : '';
  const yesHoldMs = rushYesHoldMs(yesLine);
  const wordBuilder =
    answeredCorrect && q
      ? wordBuilderForCorrectAnswer({
          root: q.root,
          word: q.buildWord ?? q.word ?? q.glossWord ?? q.partWord,
          split: q.buildSplit ?? q.wordSplit,
          completed,
        })
      : null;

  function closeQuiz() {
    setView('home');
  }

  function goLearn(id?: string) {
    if (id) openRoot(id);
    else closeQuiz();
  }

  function openRecap(id: string, title?: string) {
    const open = askedChipOpen(id, completed, title);
    if (!open) return;
    openRoot(open.id, { entry: open.entry, focusWord: open.focusWord });
  }

  function goPrimary(kind: ModeCta['kind'], id?: string) {
    if (kind === 'daily') {
      setView('daily');
      return;
    }
    if (kind === 'remember') {
      if (id) openRoot(id, { entry: 'remember' });
      else closeQuiz();
      return;
    }
    if (kind === 'rush') {
      startRun();
      return;
    }
    goLearn(id);
  }

  function startRun() {
    setRunSeed((s) => s + 1);
    setQi(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setResult(null);
    setNewBestScore(false);
    setHits([]);
    hitsRef.current = [];
    setComboBroke(false);
    setRetriedMiss(false);
    setExtra(null);
    setOnExtra(false);
    setPhase('play');
  }

  function answer(idx: number) {
    if (picked !== null || phase !== 'play' || !q) return;
    const ok = q.opts[idx]?.ok ?? false;
    const key = repeatQuestionKey({ rootId: rootId(q.root), kind: q.type, ask: q.ask });
    if (ok) repeatMiss.clear(key);
    else repeatMiss.bump(key);
    if (onExtra) {
      setPicked(idx);
      return;
    }
    const kind = rushAnswerKind(hitsRef.current[qi] === false, ok);
    setPicked(idx);
    // A later tap on a miss stays practice: no points, no combo, miss stays.
    if (kind === 'practice-hit' || kind === 'practice-miss') return;
    setHits((prev) => {
      const next = prev.slice();
      next[qi] = ok;
      hitsRef.current = next;
      return next;
    });
    if (kind === 'score-hit') {
      const nextStreak = streak + 1;
      const m = Math.min(MAX_MULT, Math.max(1, nextStreak));
      setStreak(nextStreak);
      setMaxStreak((x) => Math.max(x, nextStreak));
      setScore((x) => x + 100 * m);
      setCorrectCount((x) => x + 1);
      rememberRushHit(rootId(q.root));
    } else {
      if (streak >= 2) setComboBroke(true);
      setStreak(0);
    }
  }

  function retry() {
    if (phase !== 'play' || picked === null || answeredCorrect) return;
    setRetriedMiss(true);
    setPicked(null);
  }

  function parkMiss() {
    if (phase !== 'play' || !q || answeredCorrect) return;
    if (!repeatHasLater) {
      retry();
      return;
    }
    setExtra(q);
    setComboBroke(false);
    setRetriedMiss(false);
    setPicked(null);
    setQi((x) => x + 1);
  }

  function advance() {
    if (phase !== 'play' || picked === null) return;
    setComboBroke(false);
    setRetriedMiss(false);
    if (!isLast && !onExtra) {
      setPicked(null);
      setQi((x) => x + 1);
      return;
    }
    if (extra && !onExtra) {
      setOnExtra(true);
      setPicked(null);
      return;
    }
    // End of the round — bank the run exactly once (state already reflects the
    // final answer by the time the Next click / auto-advance timer fires).
    if (recordedRunRef.current !== runSeed) {
      recordedRunRef.current = runSeed;
      const recap = rushRecapFromRun(
        questions.map((item, i) => {
          const chip = rushAskedChip(item);
          return {
            id: rootId(item.root),
            ok: hitsRef.current[i] === true,
            asked: chip.title,
            askedSub: chip.sub,
          };
        }),
        { day, studentId },
      );
      const run = recordQuizRun(correctCount, questions.length, score, recap?.roots);
      setResult(run);
      setNewBestScore(Boolean(run.isNewBestScore));
    }
    setPhase('result');
  }

  function handleKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      closeQuiz();
      return;
    }
    if (quizShortcutOwnsKey(e.target, e.key)) return;
    if (phase !== 'play') return;
    if (picked === null && /^[1-4]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (q && idx < q.opts.length) {
        e.preventDefault();
        answer(idx);
      }
    } else if (picked !== null && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (answeredCorrect) advance();
      else if (showReteach && repeatHasLater) parkMiss();
      else retry();
    }
  }

  // "Latest closure" refs — synced after every render so the stable listeners
  // and timers below always see fresh state.
  const advanceRef = useRef(advance);
  const keyRef = useRef(handleKey);
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef);
  useEffect(() => {
    advanceRef.current = advance;
    keyRef.current = handleKey;
  });

  // Auto-advance after a correct answer so kids aren't clicking Next on every
  // question. A short root Yes stays 1.6s. A longer school-word Yes stays
  // up long enough to read that same line. A miss stays on this question
  // (Try again). Enter/Space still moves on, or retries a miss.
  // A later correct tap auto-advances the same way, without adding points.
  useEffect(() => {
    if (phase !== 'play' || picked === null || !answeredCorrect) return;
    const t = window.setTimeout(() => advanceRef.current(), yesHoldMs);
    return () => window.clearTimeout(t);
  }, [phase, picked, qi, answeredCorrect, yesHoldMs]);

  useEffect(() => {
    if (phase !== 'play' || picked === null || answeredCorrect) return;
    document.querySelector('.q-play .q-next')?.scrollIntoView({ block: 'nearest' });
  }, [phase, picked, qi, answeredCorrect]);

  // Keyboard play: 1–4 answers, Enter/Space advances, Escape closes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Jewel re-theming: the overlay's --qc / --qgrad follow the current question's
  // palette (card, bloom, options and buttons all recolor per question).
  let accent: Accent = HERO_ACCENT;
  if (phase === 'play' && q) {
    const P = PALETTES[q.root.pal] ?? PALETTES.green!;
    accent = { qc: P.c1rgb, qgrad: P.grad };
  } else if (phase === 'result' && result?.grade === 'S' && rushNext.celebrateGrade) {
    accent = FIRE_ACCENT;
  }

  // Not enough accessible roots to quiz — graceful fallback.
  if (pool.length < 4) {
    const empty = buildModeEmpty('rush', completed, entitled);
    return (
      <div
        ref={dialogRef}
        className="q-rush ww-overlay-stage"
        style={accentStyle(HERO_ACCENT)}
        role="dialog"
        aria-modal="true"
        aria-label="Root Rush"
        tabIndex={-1}
      >
        <button className="q-x" onClick={closeQuiz} aria-label={overlayCloseLabel('rush')}>✕</button>
        <div className="q-stage">
          <div className="q-card q-empty">
            <div className="q-eyebrow"><span className="dot" /> Root Rush</div>
            <p>{empty.lead}</p>
            <button className="q-go q-next-learn" onClick={() => goLearn(empty.primary.rootId)}>
              {empty.primary.label}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const chips = [
    { t: 0, label: 'All tiers', locked: false },
    ...TIERS.map((tt, i) => ({
      t: i + 1,
      label: tt.n,
      // Same free/paid line the home menu enforces (menu.ts / roots gating).
      locked: (i + 1) !== 1 && !entitled,
    })),
  ];
  const lastRush = liveRushRecap(rushRecap, studentId);
  const rushStart = buildRushStart({
    ...stats,
    ...dailyResume,
    ...missRemember,
    completed,
    entitled,
  });
  const startPeek = rushStart.missWaiting
    ? (rushStart.peekChips ?? []).flatMap((s) => {
        const catalog = (s.id && ROOTS_BY_ID[s.id]) || ROOTS.find((r) => r.root === s.root);
        return catalog
          ? [{ id: rootId(catalog), root: s.root, mean: s.mean, ok: s.ok === true, asked: s.asked }]
          : [];
      })
    : homeRushRecapPreview(lastRush, { dailyResume: dailyResumeQi != null });
  const missDialog =
    (phase === 'start' && rushStart.missWaiting) || (phase === 'result' && rushNext.missWaiting);

  return (
    <div
      ref={dialogRef}
      className="q-rush ww-overlay-stage"
      style={accentStyle(accent)}
      role="dialog"
      aria-modal="true"
      aria-label={missDialog ? 'Remember' : 'Root Rush'}
      tabIndex={-1}
    >
      <LiveStatus
        text={answerLiveText({
          hint: repeatHint,
          lessonTitle: showReteach && repeatLesson ? repeatLesson.title : null,
          lessonBody: showReteach && repeatLesson ? repeatLesson.body : null,
          correct: yesLine || null,
          wrong: answered && !answeredCorrect && q ? rushTeach(q) : null,
        })}
      />
      <button
        className={`q-x${missDialog ? ' is-miss' : ''}`}
        onClick={closeQuiz}
        aria-label={
          phase === 'start'
            ? rushStart.closeLabel
            : phase === 'result'
              ? rushNext.closeLabel
              : overlayCloseLabel('rush')
        }
      >
        ✕
      </button>
      <div className="q-stage">
        {phase === 'start' ? (
          <div className="q-card q-start">
            <div className={`q-eyebrow${rushStart.missWaiting ? ' is-miss' : ''}`}>
              <span className="dot" /> {rushStart.eyebrow}
            </div>
            <h2 className={`q-title${rushStart.missWaiting ? ' is-miss' : ''}`}>
              {rushStart.title ? (
                rushStart.title
              ) : (
                <>
                  Test your <span className="g">roots.</span>
                </>
              )}
            </h2>
            <p className="q-sub">
              {rushStart.heroSub ?? (
                <>
                  {avail.length} roots. {Math.min(ROUND, avail.length)} questions a round. Build a combo —
                  every right answer in a row multiplies your score up to <b>{MAX_MULT}×</b>.
                </>
              )}
            </p>
            {rushStart.pickLevel ? (
              <>
                <div className="q-lvl-label">Choose your level</div>
                <SegmentPillTrack className="q-chips" signal={tier}>
                  {chips.map((c) =>
                    c.locked ? (
                      <button
                        key={c.label}
                        type="button"
                        className="q-chip locked"
                        onClick={() => openAsk()}
                        aria-label={`Ask a grown-up about ${c.label}`}
                      >
                        🔒 {c.label}
                      </button>
                    ) : (
                      <button
                        key={c.label}
                        className={`q-chip${tier === c.t ? ' on' : ''}`}
                        onClick={() => setTier(c.t)}
                        aria-pressed={tier === c.t}
                      >
                        {c.label}
                      </button>
                    ),
                  )}
                </SegmentPillTrack>
              </>
            ) : null}
            {rushStart.missWaiting && rushStart.rememberMiss ? (
              <div className="q-actions q-start-actions q-rush-remember">
                {rushStart.rememberPeek ? (
                  <div className="q-daily-wait is-miss" role="status">
                    {rushStart.rememberPeek}
                  </div>
                ) : null}
                <button
                  type="button"
                  className="q-go q-next-learn is-miss"
                  onClick={() => goPrimary('remember', rushStart.rememberMissId ?? undefined)}
                >
                  {rushStart.rememberMiss}
                </button>
                <button type="button" className="q-ghost" onClick={startRun}>
                  {rushStart.goLabel}
                </button>
                {rushStart.homeLabel ? (
                  <button type="button" className="q-ghost is-miss" onClick={closeQuiz}>
                    {rushStart.homeLabel}
                  </button>
                ) : null}
              </div>
            ) : rushStart.learnWaiting && rushStart.continueLearn ? (
              <div className="q-actions q-start-actions q-rush-learn">
                {rushStart.continueLearnPeek ? (
                  <div className="q-daily-wait" role="status">
                    {rushStart.continueLearnPeek}
                  </div>
                ) : null}
                <button
                  type="button"
                  className="q-go q-next-learn"
                  onClick={() => goPrimary('learn', rushStart.continueLearnId ?? undefined)}
                >
                  {rushStart.continueLearn}
                </button>
                <button type="button" className="q-ghost" onClick={startRun}>
                  {rushStart.goLabel}
                </button>
              </div>
            ) : (
              <>
                <button className="q-go" onClick={startRun}>
                  {rushStart.goLabel}
                </button>
                {rushStart.continueDaily && rushStart.waiting ? (
                  <button
                    type="button"
                    className="q-ghost q-daily-continue"
                    onClick={() => goPrimary('daily')}
                  >
                    <span>{rushStart.continueDaily}</span>
                    <em>{rushStart.waiting}</em>
                  </button>
                ) : rushStart.waiting ? (
                  <div className="q-daily-wait" role="status">
                    {rushStart.waiting}
                  </div>
                ) : null}
              </>
            )}
            {rushStart.recap ? (
              <div className="q-best" role="status">
                {rushStart.recap}
              </div>
            ) : null}
            {startPeek.length > 0 ? (
              <div className="q-daily-chips q-rush-recap q-rush-start-recap">
                {startPeek.map((s, i) => {
                  const owned = completed.has(s.id);
                  const chipMiss = s.ok === false || rushStart.missWaiting;
                  if (rushStart.missWaiting) {
                    const label = s.asked || s.root;
                    return (
                      <button
                        type="button"
                        className={`q-daily-chip is-miss${label.length >= 14 ? ' is-long' : ''}`}
                        key={`${s.id}-${s.asked ?? ''}-${i}`}
                        onClick={() => openRecap(s.id)}
                        aria-label={samplePeekLabel('remember', label, { ok: false })}
                      >
                        <span className="q-done-mark is-miss" aria-hidden="true">
                          !
                        </span>
                        {label}
                        {s.mean ? <em>{s.mean}</em> : null}
                      </button>
                    );
                  }
                  const name = s.asked || s.root;
                  const opened = askedChipOpen(s.id, completed, s.asked);
                  return (
                    <button
                      type="button"
                      className={`q-daily-chip${s.ok && !chipMiss ? ' is-done' : ''}${
                        chipMiss ? ' is-miss' : ''
                      }${name.length >= 14 ? ' is-long' : ''}`}
                      key={`${s.id}-${i}`}
                      onClick={() => openRecap(s.id, s.asked)}
                      aria-label={resultChipAria(
                        opened,
                        chipMiss
                          ? samplePeekLabel('remember', name, { ok: false })
                          : rushRecapChipLabel(name, owned, s.ok),
                        { missed: chipMiss },
                      )}
                    >
                      {s.ok && !chipMiss ? (
                        <span className="q-done-mark" aria-hidden="true">
                          ✓
                        </span>
                      ) : null}
                      {chipMiss ? (
                        <span className="q-done-mark is-miss" aria-hidden="true">
                          !
                        </span>
                      ) : null}
                      {s.asked || s.root}
                      <em>{s.mean}</em>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}

        {phase === 'play' && q ? (
          <div
            className="q-card q-play"
            key={onExtra ? `extra-${q.ask}` : `q-${qi}`}
            data-q-step=""
          >
            <div className="q-hud">
              <span className="q-count">
                Q {qi + 1} / {questions.length}
              </span>
              <span
                className={`q-combo${
                  hits[qi] === false ? ' is-practice' : streak >= 2 ? ' live' : ''
                }`}
              >
                {rushComboLabel({
                  streak,
                  mult,
                  missed: hits[qi] === false,
                  showingMiss: picked !== null && !answeredCorrect,
                  streakBroke: comboBroke,
                  retried: retriedMiss,
                })}
              </span>
              <span className="q-score">{score.toLocaleString()}</span>
            </div>
            <div
              className="q-prog"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={questions.length}
              aria-valuenow={qi}
              aria-label="Questions finished"
            >
              <span style={{ '--q-prog': qi / Math.max(questions.length, 1) } as CSSProperties} />
            </div>
            <div
              className={`q-ask${q.type === 'gloss' ? ' is-gloss' : ''}${
                q.type === 'part' ? ' is-part' : ''
              }${q.type === 'build' ? ' is-build' : ''}`}
            >
              {q.ask}
            </div>
            <div className="q-scene">
              <Scene
                scene={sceneForRoot(q.root)}
                pal={(PALETTES[q.root.pal] ?? PALETTES.green!).pal}
              />
            </div>
            <div className="q-prompt">
              <div
                className={`q-big${q.type === 'gloss' ? ' is-gloss' : ''}${
                  q.type === 'part' ? ' is-part' : ''
                }${q.type === 'build' ? ' is-build' : ''}${
                  (q.type === 'gloss' && q.big.length >= 14) ||
                  (q.type === 'part' && q.big.length >= 9) ||
                  (q.type === 'build' && q.big.length >= 14)
                    ? ' is-long'
                    : ''
                }`}
              >
                {q.big}
              </div>
              {q.say ? <div className="q-say">{q.say}</div> : null}
              {q.sub ? <div className="q-psub">{q.sub}</div> : null}
            </div>
            {repeatHint ? <p className="q-hint">{repeatHint}</p> : null}
            {showReteach && repeatLesson ? (
              <div className="q-reteach">
                <p className="q-reteach-title">{repeatLesson.title}</p>
                <p className="q-reteach-body">{repeatLesson.body}</p>
                <button className="q-next" onClick={repeatHasLater ? parkMiss : retry}>
                  {repeatLesson.action}
                </button>
              </div>
            ) : (
            <div className="q-options">
              {q.opts.map((o, idx) => {
                let cls = 'q-opt';
                if (q.type === 'gloss') cls += ' is-gloss';
                if (answered) {
                  cls += ' done';
                  if (o.ok) cls += ' correct';
                  else if (idx === picked) cls += ' wrong';
                }
                return (
                  <button key={o.label} className={cls} onClick={() => answer(idx)}>
                    <span className="q-key">{idx + 1}</span>
                    <span className="q-lbl">{o.label}</span>
                  </button>
                );
              })}
            </div>
            )}
            <div className="q-foot">
              {answered && answeredCorrect ? (
                <>
                  <div className="q-fb-panel is-good" role="status" aria-live="polite">
                    <span className="q-fb-icon" aria-hidden="true">
                      <TactileCheckmark />
                    </span>
                    <span
                      className={`q-fb good${q.type === 'gloss' ? ' is-gloss' : ''}${
                        q.type === 'build' ? ' is-build' : ''
                      }${q.type === 'word' ? ' is-word' : ''}`}
                    >
                      {yesLine}
                    </span>
                  </div>
                  {wordBuilder ? (
                    <WordBuilderMoment key={wordBuilder.word} moment={wordBuilder} />
                  ) : null}
                </>
              ) : null}
              {answered && !answeredCorrect && !showReteach ? (
                <>
                  <div className="q-fb-panel is-bad" role="status" aria-live="polite">
                    <span className="q-fb-icon" aria-hidden="true">
                      ✗
                    </span>
                    <span
                      className={`q-fb bad${q.type === 'gloss' ? ' is-gloss' : ''}${
                        q.type === 'build' ? ' is-build' : ''
                      }${q.type === 'word' ? ' is-word' : ''}`}
                    >
                      {rushTeach(q)}
                    </span>
                  </div>
                  <button className="q-next" onClick={retry}>
                    {RUSH_RETRY_LABEL}
                  </button>
                </>
              ) : null}
            </div>
          </div>
        ) : null}

        {phase === 'result' && result ? (
          <div className={`q-card q-result${rushNext.celebrateGrade ? ' is-celebrate' : ''}`} key="rush-result">
            <div className={`q-eyebrow${rushNext.missWaiting ? ' is-miss' : ''}`}>
              <span className="dot" /> {rushNext.eyebrow ?? (tier === 0 ? 'All tiers' : TIERS[tier - 1]?.n)}
            </div>
            {rushNext.celebrateGrade ? (
              <div className="q-grade" aria-label={`Grade ${result.grade}`}>
                {result.grade}
              </div>
            ) : null}
            {rushNext.title ? (
              <h2 className={`q-done-title${rushNext.missWaiting ? ' is-miss' : ''}`}>{rushNext.title}</h2>
            ) : rushNext.celebrateGrade ? (
              <p className="q-result-lead">Round complete</p>
            ) : null}
            <div className={`q-stars${rushNext.missWaiting ? ' is-miss' : ''}`} aria-label={`${result.stars} of 5 stars`}>
              {'★'.repeat(result.stars)}
              {'☆'.repeat(5 - result.stars)}
            </div>
            <div className="q-result-score">
              {score.toLocaleString()}
              {newBestScore && rushNext.celebrateGrade ? <span className="q-newbest">NEW BEST</span> : null}
            </div>
            <div className="q-stats">
              <div>
                <b>
                  {correctCount}/{questions.length}
                </b>
                <span>{rushResultTallyLabel(hits.some((ok) => ok === false))}</span>
              </div>
              <div>
                <b>{maxStreak}×</b>
                <span>best streak</span>
              </div>
            </div>
            {rushNext.peek ? (
              <div className={`q-daily-wait${rushNext.missWaiting ? ' is-miss' : ''}`} role="status">
                {rushNext.peek}
              </div>
            ) : null}
            <div className="q-daily-chips q-rush-recap">
              {rushNext.missWaiting && rushNext.recap
                ? rushNext.recap.map((chip, i) => {
                    const catalog =
                      (chip.id && ROOTS_BY_ID[chip.id]) || ROOTS.find((r) => r.root === chip.root);
                    if (!catalog) return null;
                    const id = rootId(catalog);
                    const label = chip.asked || chip.root || catalog.root;
                    const sub = chip.asked ? chip.mean : chip.mean || catalog.mean;
                    return (
                      <button
                        type="button"
                        className={`q-daily-chip is-miss${label.length >= 14 ? ' is-long' : ''}`}
                        key={`${id}-${label}-${i}`}
                        onClick={() => openRecap(id)}
                        aria-label={samplePeekLabel('remember', label, { ok: false })}
                      >
                        <span className="q-done-mark is-miss" aria-hidden="true">
                          !
                        </span>
                        {label}
                        {sub ? <em>{sub}</em> : null}
                      </button>
                    );
                  })
                : questions.map((item, i) => {
                    const id = rootId(item.root);
                    const owned = completed.has(id);
                    const hit = hits[i] === true;
                    const asked = rushAskedChip(item);
                    const opened = askedChipOpen(id, completed, asked.title);
                    return (
                      <button
                        type="button"
                        className={`q-daily-chip${hit ? ' is-done' : ' is-miss'}${
                          asked.title.length >= 14 ? ' is-long' : ''
                        }`}
                        key={`${item.root.root}-${i}`}
                        onClick={() => openRecap(id, asked.title)}
                        aria-label={resultChipAria(
                          opened,
                          rushRecapChipLabel(asked.title, owned, hit),
                          { missed: !hit },
                        )}
                      >
                        {hit ? (
                          <span className="q-done-mark" aria-hidden="true">
                            ✓
                          </span>
                        ) : null}
                        {asked.title}
                        {asked.sub ? <em>{asked.sub}</em> : null}
                      </button>
                    );
                  })}
            </div>
            <div className="q-actions">
              {rushNext.dailyResume || rushNext.missWaiting || rushNext.learnWaiting ? (
                <>
                  <button
                    className={`q-go q-next-learn${rushNext.missWaiting ? ' is-miss' : ''}`}
                    onClick={() => goPrimary(rushNext.primary.kind, rushNext.primary.rootId)}
                  >
                    {rushNext.primary.label}
                  </button>
                  <button className="q-ghost" onClick={startRun}>
                    {rushNext.replayLabel}
                  </button>
                  {rushNext.homeLabel ? (
                    <button type="button" className="q-ghost is-miss" onClick={closeQuiz}>
                      {rushNext.homeLabel}
                    </button>
                  ) : null}
                </>
              ) : (
                <>
                  <button className="q-go" onClick={startRun}>
                    {rushNext.replayLabel}
                  </button>
                  <button
                    className="q-go q-next-learn"
                    onClick={() => goPrimary(rushNext.primary.kind, rushNext.primary.rootId)}
                  >
                    {rushNext.primary.label}
                  </button>
                </>
              )}
              {rushNext.changeLabel ? (
                <button className="q-ghost" onClick={() => setPhase('start')}>
                  {rushNext.changeLabel}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
