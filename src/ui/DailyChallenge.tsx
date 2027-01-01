import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useWondralStore } from '../app/store';
import { useEntitledForDisplay } from '../app/hooks';
import { PALETTES, ROOTS, ROOTS_BY_ID, rootId, isRootOpenable, type Root } from '../data/roots';
import {
  DAILY_COUNT,
  afterDailyNextLabel,
  continueDailyLabel,
  dailyHoldContinueLine,
  dailyHoldKeepGoingLine,
  dailyHoldLine,
  dailyHoldNextLine,
  dailyHoldRememberLine,
  dailyRecapChipLabel,
  dailySeed,
  layoutDailyAsked,
  dailyFreshStartLead,
  dailyResumeSentence,
  liveDailyResumeQi,
  localDayKey,
  pendingFromBeat,
  pickDailyRoots,
  sameDailyPending,
  stampDailyAsked,
  type DailyAskedChip,
} from '../core/daily';
import { dailyNextPeekFace } from '../core/dailyNextPeek';
import { buildRecall, dailyResumeBeat, type RecallBeat } from '../core/recall';
import { glossQuietLine, meaningPrompt, whichWordPrompt } from '../core/promptFace';
import { answerLiveText } from './a11y/answerLive';
import { LiveStatus } from './a11y/LiveStatus';
import { quizShortcutOwnsKey } from './a11y/quizKeys';
import { useFocusTrap } from './a11y/useFocusTrap';
import { Scene } from './Scene';
import { sceneForRoot } from './sceneForRoot';
import { askedChipOpen, findSuccessLine, resultChipAria } from '../core/deckFlow';
import { buildBig, buildYesLine, partYesLine, wordYesLine } from '../core/wordParts';
import { questionHudName } from './deck/deckQuizHero';
import { recallAskedChip, todayRushRecap } from '../core/rushRecap';
import {
  buildDailyDone,
  buildModeEmpty,
  learnNextAction,
  overlayCloseLabel,
  rushMissRememberReady,
  type ModeCta,
} from './modes/modeHandoff';
import { learnedRootToday, listRushMissAsked, listRushMissRemember, rootLabel } from './home/todayProgress';
import { samplePeekLabel } from './home/samplePeek';
import { lessonPlayed, shownLineMean } from '../core/playedMean';
import { prefetchRootClips } from '../core/speak';
import { wordBuilderForCorrectAnswer } from '../core/wordBuilder';
import { TactileCheckmark } from './components/TactileCheckmark';
import { WordBuilderMoment } from './components/WordBuilderMoment';
import {
  missesFor,
  repeatMissHelp,
  repeatMissHint,
  repeatMissLesson,
  repeatQuestionKey,
} from '../core/repeatMiss';
import { useRepeatMiss } from './useRepeatMiss';

type Phase = 'start' | 'play' | 'result';

function palOf(root: Root) {
  return PALETTES[root.pal] ?? PALETTES.green!;
}

function askedChipFor(root: Root, beat: RecallBeat): DailyAskedChip {
  const asked = recallAskedChip(root, beat);
  return { root: root.root, title: asked.title, sub: asked.sub };
}

/**
 * Daily Challenge — five openable roots for today's local date. Kid-fast:
 * scene on screen, one-beat recall, retry on a miss (teach, don't shame).
 * Try again asks that same question again — not a different word.
 * A correct tap holds the meaning until Next — no 800ms dump onto Photo —
 * and peeks the question Next will open (Next · -graph · in Photograph,
 * or Next · Aqua · water on a meaning beat) so Next is not unnamed.
 * Leaving mid-run persists the next unanswered question so Home can
 * name it and Continue opens that same question — not a new coin-flip. An owned hit is today's Remember; the first
 * hit banks play-today. Last hold peeks Continue · next learn — or Keep
 * going when today's learn is already done. Done copy recaps today's
 * five — not a fresh-start pitch. Recap chips Remember owned roots and
 * Meet unowned ones — not the Geo quiz loop. The done fat tap matches
 * Today: Continue {learn}, Keep going, Rush, or Remember {miss} when
 * a Rush miss is still waiting. Last hold peeks that same Remember —
 * Keep going must not sit over Geo. Done title / Home Daily lead
 * match that same name — Done for today / Streak banked / the giant
 * ✓ must not sit over Geo. Home Daily now matches — Daily / DONE /
 * Done for today / the 🔥 streak must not sit over Geo. Daily peek
 * chips now match — today's five ✓ / Chron / Photo / Aqua must
 * not sit over Geo under a Remember title. Overlay eyebrows now
 * match — Daily Challenge must not sit over Geo under that same
 * title. Rush peek chips now match — last-run Photo ✓ / Bio ✓
 * must not sit over Geo under that same title. Overlay close
 * now matches — Close daily must not sit over Geo under
 * that same title. Daily Home ghost now matches —
 * Home must not sit over Geo under that same title.
 * Rush / Deck Home now matches — Home → must not
 * sit over Geo under that same title.
 * The result list names the question — Biography, not Bio / life.
 * Opening Daily again today keeps that list. Tapping a school-word
 * chip opens that word, then Home. A root chip, a piece, and
 * Remember stay on the root. Home names that same question on
 * the Daily tile and the Today row — not Bio / life over Biography.
 * A root chip and a Remember miss stay on the root.
 * Finishing banks Daily XP; replays are free.
 */
export function DailyChallenge() {
  const entitled = useEntitledForDisplay();
  const setView = useWondralStore((s) => s.setView);
  const openRoot = useWondralStore((s) => s.openRoot);
  const recordDailyComplete = useWondralStore((s) => s.recordDailyComplete);
  const saveDailyRun = useWondralStore((s) => s.saveDailyRun);
  const saveDailyPending = useWondralStore((s) => s.saveDailyPending);
  const clearDailyRun = useWondralStore((s) => s.clearDailyRun);
  const dailyRun = useWondralStore((s) => s.dailyRun);
  const rushRecap = useWondralStore((s) => s.rushRecap);
  const stats = useWondralStore((s) => s.stats);
  const completed = useWondralStore((s) => s.completedRoots);
  const progress = useWondralStore((s) => s.progress);
  const studentId = useWondralStore((s) => s.activeStudentId);

  const day = localDayKey();
  const doneToday = stats.lastDailyDay === day;

  const pool = useMemo(
    () => ROOTS.filter((r) => isRootOpenable(rootId(r), entitled, completed)),
    [entitled, completed],
  );
  const deal = useMemo(
    () => pickDailyRoots(pool, dailySeed(day, studentId)),
    [pool, day, studentId],
  );
  const resumeQi = liveDailyResumeQi(dailyRun, day, studentId, deal.length, stats.lastDailyDay);

  const [boot] = useState(() => {
    const resumeAt = resumeQi;
    const stored =
      dailyRun && dailyRun.day === day && (dailyRun.studentId ?? null) === (studentId ?? null)
        ? dailyRun.pending ?? null
        : null;
    let currentBeat: RecallBeat | null = null;
    let current: DailyAskedChip | null = null;
    let upcoming: RecallBeat | null = null;
    if (resumeAt != null) {
      const r = deal[resumeAt];
      if (r) {
        currentBeat = dailyResumeBeat({
          root: r,
          pool,
          pending: stored,
          day,
          studentId,
          qi: resumeAt,
        });
        current = askedChipFor(r, currentBeat);
      }
      const upcomingRoot = deal[resumeAt + 1];
      if (upcomingRoot) upcoming = buildRecall({ root: upcomingRoot, pool, choices: 3 });
    }
    const saved = dailyRun?.day === day ? dailyRun.asked : undefined;
    return {
      beat: currentBeat,
      upcoming,
      asked: layoutDailyAsked(deal.length, {
        saved,
        resumeAt,
        current,
        done: doneToday && resumeAt == null,
      }),
    };
  });
  const [phase, setPhase] = useState<Phase>(() => (resumeQi != null ? 'play' : 'start'));
  const [qi, setQi] = useState(() => resumeQi ?? 0);
  const [beat, setBeat] = useState<RecallBeat | null>(boot.beat);
  /** The question Next will open — the hold peek names this same beat. */
  const [queuedNext, setQueuedNext] = useState<RecallBeat | null>(boot.upcoming);
  const [played, setPlayed] = useState<(DailyAskedChip | null)[]>(boot.asked);
  const [picked, setPicked] = useState<number | null>(null);
  /** A question parked after a third miss, asked once the others are done. */
  const [extra, setExtra] = useState<{ root: Root; beat: RecallBeat } | null>(null);
  const [onExtra, setOnExtra] = useState(false);
  const repeatMiss = useRepeatMiss(studentId);
  const bankedRef = useRef(false);

  const root = onExtra && extra ? extra.root : deal[qi];
  const upcomingDaily = deal[qi + 1];

  useEffect(() => {
    if (root) prefetchRootClips(root.root);
    if (upcomingDaily) prefetchRootClips(upcomingDaily.root);
  }, [root, upcomingDaily]);
  const wordFace =
    root && beat?.kind === 'word'
      ? whichWordPrompt(root, beat.opts.find((o) => o.ok)?.label ?? beat.word ?? '')
      : null;
  const meanFace = root && beat?.kind === 'mean' ? meaningPrompt(root) : null;
  const playHud =
    root && beat
      ? questionHudName({
          root: root.root,
          mean: root.mean,
          kind: beat.kind,
          word: beat.word,
          part: beat.part,
          split: beat.split,
        })
      : null;
  const promptBig =
    beat?.kind === 'gloss' && beat.word
      ? beat.word
      : beat?.kind === 'part' && beat.part
        ? beat.part
        : beat?.kind === 'build' && beat.split
          ? buildBig(beat.split)
          : wordFace
            ? wordFace.big
            : root?.root ?? '';
  const resumeRoot = resumeQi != null ? deal[resumeQi] : undefined;
  const answered = picked !== null;
  const answeredCorrect = answered && beat ? (beat.opts[picked!]?.ok ?? false) : false;
  const repeatKey =
    root && beat ? repeatQuestionKey({ rootId: rootId(root), kind: beat.kind, ask: beat.ask }) : '';
  const repeatMisses = missesFor(repeatMiss.book, repeatKey);
  const repeatHelp = repeatMissHelp(repeatMisses);
  const showReteach = answered && !answeredCorrect && repeatHelp === 'reteach';
  const repeatHasLater = !onExtra && qi + 1 < deal.length;
  const repeatLesson = beat ? repeatMissLesson(beat.teach, repeatHasLater) : null;
  const repeatHint =
    beat && picked === null && repeatMisses >= 2 ? repeatMissHint(beat.teach) : null;
  const wordBuilder =
    answeredCorrect && root && beat
      ? wordBuilderForCorrectAnswer({
          root,
          word: beat.word,
          split: beat.split,
          completed,
        })
      : null;
  const correctLine =
    answeredCorrect && root && beat
      ? beat.kind === 'part' && beat.part && beat.partMean
        ? partYesLine(beat.part, beat.partMean)
        : beat.kind === 'gloss' && beat.word && beat.gloss
          ? findSuccessLine(beat.word, beat.gloss)
          : beat.kind === 'build' && beat.word && beat.split
            ? buildYesLine(beat.word, beat.split)
            : beat.kind === 'word' && beat.word
              ? wordYesLine(beat.word, beat.split)
              : dailyHoldLine(root.root, root.mean)
      : '';
  const moreInDeal = !onExtra && qi + 1 < deal.length;
  const isLast = !moreInDeal && (onExtra || extra == null);
  const nextHold = !isLast ? deal[qi + 1] : undefined;
  const nextPeek = nextHold ? dailyNextPeekFace(nextHold, queuedNext) : null;
  const nextPeekLine = nextPeek ? dailyHoldNextLine(nextPeek.name, nextPeek.mean) : '';
  const nextLearn = learnNextAction(completed, entitled);
  const learnedId = learnedRootToday(progress, day);
  const learnedToday = learnedId !== null;
  const rushToday = todayRushRecap(rushRecap, studentId, day);
  const rushMissExclude = [learnedId, nextLearn.rootId, ...deal.map((r) => rootId(r))];
  const rushMissIds = listRushMissRemember(rushToday, progress, day, {
    exclude: rushMissExclude,
  });
  const rushMissAsked = listRushMissAsked(rushToday, progress, day, {
    exclude: rushMissExclude,
  });
  const rushMissId = rushMissIds[0] ?? null;
  const remember = rootLabel(rushMissId);
  const rememberAlso = rootLabel(rushMissIds[1]).name;
  const missAsk = {
    rememberMissAsked: rushMissAsked[0]?.name,
    rememberMissAskedMean: rushMissAsked[0]?.mean,
    rememberAlsoId: rushMissIds[1],
    rememberAlsoAsked: rushMissAsked[1]?.name,
    rememberAlsoAskedMean: rushMissAsked[1]?.mean,
  };
  const nextLearnMean = nextLearn.rootId ? ROOTS_BY_ID[nextLearn.rootId]?.mean : undefined;
  const lastHoldMiss = !nextHold
    ? rushMissRememberReady(completed, entitled, {
        rememberMissId: rushMissId,
        rememberMissName: remember.name,
        rememberAlso,
        ...missAsk,
        dailyDone: true,
        learnedToday,
      })
    : null;
  const continueHold = lastHoldMiss
    ? dailyHoldRememberLine(
        lastHoldMiss.name,
        lastHoldMiss.mean !== undefined ? lastHoldMiss.mean : remember.mean,
      )
    : !nextHold && nextLearn.kind === 'learn' && nextLearn.rootName
      ? learnedToday
        ? dailyHoldKeepGoingLine(nextLearn.rootName, nextLearnMean)
        : dailyHoldContinueLine(nextLearn.rootName, nextLearnMean)
      : null;

  function close() {
    setView('home');
  }

  function goLearn(id?: string) {
    if (id) openRoot(id);
    else close();
  }

  function goPrimary(cta: ModeCta) {
    if (cta.kind === 'rush') {
      setView('quiz');
      return;
    }
    if (cta.kind === 'daily') {
      setView('daily');
      return;
    }
    if (cta.kind === 'remember' && cta.rootId) {
      openRoot(cta.rootId, { entry: 'remember' });
      return;
    }
    goLearn(cta.rootId);
  }

  function openRecap(r: Root, title?: string) {
    const open = askedChipOpen(rootId(r), completed, title);
    if (!open) return;
    openRoot(open.id, { entry: open.entry, focusWord: open.focusWord });
  }

  function dealBeat(r: Root, index: number, opts?: { reset?: boolean; beat?: RecallBeat | null }) {
    const next = opts?.beat ?? buildRecall({ root: r, pool, choices: 3 });
    const chip = askedChipFor(r, next);
    setBeat(next);
    setPicked(null);
    setPlayed((prev) => stampDailyAsked(opts?.reset ? [] : prev, index, chip, deal.length));
    const upcomingRoot = deal[index + 1];
    setQueuedNext(upcomingRoot ? buildRecall({ root: upcomingRoot, pool, choices: 3 }) : null);
  }

  function startRun() {
    const startAt = resumeQi ?? 0;
    const first = deal[startAt];
    if (!first) return;
    bankedRef.current = false;
    setExtra(null);
    setOnExtra(false);
    setQi(startAt);
    dealBeat(first, startAt, { reset: true });
    setPhase('play');
  }

  function bankIfNeeded() {
    if (bankedRef.current || doneToday) return;
    bankedRef.current = true;
    clearDailyRun();
    recordDailyComplete(undefined, played);
  }

  function finish() {
    bankIfNeeded();
    setPhase('result');
  }

  function answer(idx: number) {
    if (picked !== null || phase !== 'play' || !beat) return;
    setPicked(idx);
    const ok = beat.opts[idx]?.ok ?? false;
    if (root) {
      const key = repeatQuestionKey({ rootId: rootId(root), kind: beat.kind, ask: beat.ask });
      if (ok) repeatMiss.clear(key);
      else repeatMiss.bump(key);
    }
    if (!ok || doneToday || !root) return;
    const hitId = rootId(root);
    const nextAsked = stampDailyAsked(played, qi, askedChipFor(root, beat), deal.length);
    setPlayed(nextAsked);
    if (qi + 1 >= deal.length) {
      if (!bankedRef.current) {
        bankedRef.current = true;
        recordDailyComplete(hitId, nextAsked);
      }
      return;
    }
    saveDailyRun(qi + 1, hitId, nextAsked, pendingFromBeat(queuedNext));
  }

  useEffect(() => {
    if (resumeQi == null || !boot.beat) return;
    const pending = pendingFromBeat(boot.beat);
    if (!pending) return;
    const cur = useWondralStore.getState().dailyRun;
    if (!cur || cur.day !== day || (cur.studentId ?? null) !== (studentId ?? null)) return;
    if (cur.qi !== resumeQi) return;
    if (sameDailyPending(cur.pending, pending)) return;
    saveDailyPending(pending);
    // Resume only. A correct tap writes the question Next will open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function retry() {
    setPicked(null);
  }

  function parkMiss() {
    if (phase !== 'play' || !root || !beat) return;
    if (!repeatHasLater) {
      retry();
      return;
    }
    setExtra({ root, beat });
    const next = qi + 1;
    setQi(next);
    const n = deal[next];
    if (n) dealBeat(n, next, { beat: queuedNext });
  }

  function advance() {
    if (phase !== 'play' || picked === null || !answeredCorrect) return;
    if (moreInDeal) {
      const next = qi + 1;
      setQi(next);
      const n = deal[next];
      if (n) dealBeat(n, next, { beat: queuedNext });
      return;
    }
    if (extra && !onExtra) {
      setOnExtra(true);
      setBeat(extra.beat);
      setPicked(null);
      return;
    }
    finish();
  }

  const keyRef = useRef<(e: KeyboardEvent) => void>(() => undefined);
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef);

  function handleKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      close();
      return;
    }
    if (quizShortcutOwnsKey(e.target, e.key)) return;
    if (phase !== 'play' || !beat) return;
    if (picked === null && /^[1-4]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < beat.opts.length) {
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

  useEffect(() => {
    keyRef.current = handleKey;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (deal.length === 0) {
    const empty = buildModeEmpty('daily', completed, entitled);
    return (
      <div
        ref={dialogRef}
        className="q-rush q-daily ww-overlay-stage"
        role="dialog"
        aria-modal="true"
        aria-label="Daily Challenge"
        tabIndex={-1}
      >
        <button className="q-x" onClick={close} aria-label={overlayCloseLabel('daily')}>
          ✕
        </button>
        <div className="q-stage">
          <div className="q-card q-empty">
            <div className="q-eyebrow">
              <span className="dot" /> Daily Challenge
            </div>
            <p>{empty.lead}</p>
            <button className="q-go" onClick={() => goLearn(empty.primary.rootId)}>
              {empty.primary.label}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const p = root ? palOf(root) : palOf(deal[0]!);
  const showDoneLanding = (phase === 'start' && doneToday) || phase === 'result';
  const done = buildDailyDone({
    deal,
    streak: stats.streakCurrent,
    justFinished: phase === 'result',
    completed,
    entitled,
    learnedToday,
    rememberMissId: rushMissId,
    rememberMissName: remember.name,
    rememberAlso,
    ...missAsk,
  });
  const showAsked =
    showDoneLanding && !done.missWaiting && played.some((chip) => Boolean(chip?.title));

  return (
    <div
      ref={dialogRef}
      className="q-rush q-daily ww-overlay-stage"
      style={{ '--qc': p.c1rgb, '--qgrad': p.grad } as CSSProperties}
      role="dialog"
      aria-modal="true"
      aria-label={done.missWaiting && showDoneLanding ? 'Remember' : 'Daily Challenge'}
      tabIndex={-1}
    >
      <LiveStatus
        text={answerLiveText({
          hint: repeatHint,
          lessonTitle: showReteach && repeatLesson ? repeatLesson.title : null,
          lessonBody: showReteach && repeatLesson ? repeatLesson.body : null,
          correct: correctLine || null,
          wrong: answered && !answeredCorrect && beat ? beat.teach : null,
        })}
      />
      <button
        className={`q-x${done.missWaiting && showDoneLanding ? ' is-miss' : ''}`}
        onClick={close}
        aria-label={done.missWaiting && showDoneLanding ? done.closeLabel : overlayCloseLabel('daily')}
      >
        ✕
      </button>
      <div className="q-stage">
        {phase === 'start' && !doneToday ? (
          <div className="q-card q-start">
            <div className="q-eyebrow">
              <span className="dot" /> Daily Challenge
            </div>
            <h2 className="q-title">
              Today&rsquo;s <span className="g">{resumeQi != null ? 'next.' : 'five.'}</span>
            </h2>
            <p className="q-sub">
              {resumeQi != null && resumeRoot
                ? `${resumeQi} of ${deal.length} already yours. ${dailyResumeSentence(
                    resumeRoot,
                    boot.beat ? dailyNextPeekFace(resumeRoot, boot.beat) : null,
                    { revealMean: lessonPlayed(rootId(resumeRoot), completed) },
                  )}`
                : dailyFreshStartLead(deal.length, day, stats)}
            </p>
            <div className="q-daily-chips">
              {(resumeQi != null ? deal.slice(resumeQi) : deal).map((r) => {
                const mean = shownLineMean(r.root, r.mean, completed);
                return (
                  <span className="q-daily-chip" key={r.root}>
                    {r.root}
                    {mean ? <em>{mean}</em> : null}
                  </span>
                );
              })}
            </div>
            <button className="q-go" onClick={startRun}>
              {resumeQi != null
                ? continueDailyLabel(resumeQi, deal.length)
                : `Start daily · ${Math.min(DAILY_COUNT, deal.length)} roots ›`}
            </button>
          </div>
        ) : null}

        {phase === 'play' && root && beat ? (
          <div className="q-card q-play" key={`daily-${qi}-${beat.ask}`} data-q-step="">
            <div className="q-hud">
              <span className="q-count">
                {qi + 1} / {deal.length}
              </span>
              <span className="q-combo">Daily</span>
              <span
                className={`q-score${playHud?.quiz ? ' is-quiz' : ''}${playHud?.long ? ' is-long' : ''}`}
              >
                {wordFace?.namedByMeaning ? wordFace.big : (playHud?.name ?? root.root)}
              </span>
            </div>
            <div
              className="q-prog"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={deal.length}
              aria-valuenow={qi}
              aria-label="Questions finished"
            >
              <span style={{ '--q-prog': qi / Math.max(deal.length, 1) } as CSSProperties} />
            </div>
            <div className="q-scene">
              <Scene scene={sceneForRoot(root)} pal={p.pal} />
            </div>
            <div
              className={`q-ask${beat.kind === 'gloss' ? ' is-gloss' : ''}${
                beat.kind === 'part' ? ' is-part' : ''
              }${beat.kind === 'build' ? ' is-build' : ''}`}
            >
              {beat.ask}
            </div>
            <div className="q-prompt">
              <div
                className={`q-big${beat.kind === 'gloss' ? ' is-gloss' : ''}${
                  beat.kind === 'part' ? ' is-part' : ''
                }${beat.kind === 'build' ? ' is-build' : ''}${
                  promptBig.length >= 14 ||
                  (beat.kind === 'part' && (beat.part?.length ?? 0) >= 9)
                    ? ' is-long'
                    : ''
                }`}
              >
                {promptBig}
              </div>
              {beat.kind === 'gloss' ? (
                <div className="q-psub">{glossQuietLine(root.root, root.mean, beat.gloss)}</div>
              ) : beat.kind === 'part' && beat.word ? (
                <div className="q-psub">in {beat.word}</div>
              ) : beat.kind === 'build' ? null : wordFace ? (
                <>
                  {wordFace.namedByMeaning && wordFace.hint ? (
                    <div className="q-psub">{wordFace.hint}</div>
                  ) : null}
                  {wordFace.say ? <div className="q-say">{wordFace.say}</div> : null}
                  {wordFace.origin ? <div className="q-psub">{wordFace.origin}</div> : null}
                </>
              ) : (
                <>
                  {meanFace?.say ? <div className="q-say">{meanFace.say}</div> : null}
                  {meanFace?.origin ? <div className="q-psub">{meanFace.origin}</div> : null}
                </>
              )}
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
              {beat.opts.map((o, idx) => {
                let cls = 'q-opt';
                if (beat.kind === 'gloss') cls += ' is-gloss';
                if (answered) {
                  cls += ' done';
                  if (o.ok) cls += ' correct';
                  else if (idx === picked && !o.ok) cls += ' wrong';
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
                  <div className="q-hold">
                    <div className="q-fb-panel is-good" role="status" aria-live="polite">
                      <span className="q-fb-icon" aria-hidden="true">
                        <TactileCheckmark />
                      </span>
                      <span
                        className={`q-fb good${beat.kind === 'gloss' ? ' is-gloss' : ''}${
                          beat.kind === 'build' ? ' is-build' : ''
                        }${beat.kind === 'word' ? ' is-word' : ''}`}
                      >
                        {correctLine}
                      </span>
                    </div>
                    {wordBuilder ? (
                      <WordBuilderMoment key={wordBuilder.word} moment={wordBuilder} />
                    ) : null}
                    {nextHold && nextPeekLine ? (
                      <span
                        className={`q-fb q-next-peek${nextPeekLine.length >= 26 ? ' is-long' : ''}`}
                      >
                        {nextPeekLine}
                      </span>
                    ) : continueHold ? (
                      <span className="q-fb q-next-peek">{continueHold}</span>
                    ) : null}
                  </div>
                  <button className="q-next" onClick={advance}>
                    {afterDailyNextLabel(isLast)}
                  </button>
                </>
              ) : null}
              {answered && !answeredCorrect && !showReteach ? (
                <>
                  <div className="q-fb-panel is-bad" role="status" aria-live="polite">
                    <span className="q-fb-icon" aria-hidden="true">
                      ✗
                    </span>
                    <span className="q-fb bad q-teach">{beat.teach}</span>
                  </div>
                  <button className="q-next" onClick={retry}>
                    Try again ›
                  </button>
                </>
              ) : null}
            </div>
          </div>
        ) : null}

        {showDoneLanding ? (
          <div className="q-card q-result">
            <div className={`q-eyebrow${done.missWaiting ? ' is-miss' : ''}`}>
              <span className="dot" /> {done.eyebrow}
            </div>
            {done.celebrateDone ? (
              <div className="q-grade" aria-label="Daily complete">
                ✓
              </div>
            ) : null}
            {done.title ? (
              <h2 className={`q-done-title${done.missWaiting ? ' is-miss' : ''}`}>{done.title}</h2>
            ) : null}
            {done.streakLine ? (
              <div className={`q-stars${done.missWaiting ? ' is-miss' : ''}`} aria-label={done.streakLine}>
                {done.streakLine}
              </div>
            ) : null}
            <p className="q-sub" role="status" style={{ margin: '18px auto 0', textAlign: 'center' }}>
              {done.sub}
            </p>
            {done.peek ? (
              <div className={`q-daily-wait${done.missWaiting ? ' is-miss' : ''}`} role="status">
                {done.peek}
              </div>
            ) : null}
            <div
              className={`q-daily-chips${showAsked ? ' q-daily-asked' : ''}`}
            >
              {done.recap.map((chip, i) => {
                const r =
                  (chip.id && ROOTS_BY_ID[chip.id]) ||
                  ROOTS.find((root) => root.root === chip.root);
                if (!r) return null;
                const chipMiss = chip.ok === false;
                const playedAsked = showAsked ? played.find((item) => item?.root === r.root) : null;
                const title = chip.asked || playedAsked?.title || r.root;
                const sub = chip.asked ? chip.mean : playedAsked?.sub || chip.mean || r.mean;
                const opened = askedChipOpen(
                  rootId(r),
                  completed,
                  showAsked ? title : undefined,
                );
                return (
                  <button
                    type="button"
                    className={`q-daily-chip${done.recapDone && !chipMiss ? ' is-done' : ''}${
                      chipMiss ? ' is-miss' : ''
                    }${title.length >= 14 ? ' is-long' : ''}`}
                    key={`${r.root}-${chip.asked ?? ''}-${i}`}
                    onClick={() => openRecap(r, showAsked ? title : undefined)}
                    aria-label={resultChipAria(
                      opened,
                      chipMiss
                        ? samplePeekLabel('remember', title, { ok: false })
                        : dailyRecapChipLabel(title, completed.has(rootId(r))),
                      { missed: chipMiss },
                    )}
                  >
                    {done.recapDone && !chipMiss ? (
                      <span className="q-done-mark" aria-hidden="true">
                        ✓
                      </span>
                    ) : null}
                    {chipMiss ? (
                      <span className="q-done-mark is-miss" aria-hidden="true">
                        !
                      </span>
                    ) : null}
                    {title}
                    {sub ? <em>{sub}</em> : null}
                  </button>
                );
              })}
            </div>
            <div className="q-actions">
              <button
                className={`q-go q-next-learn${done.missWaiting ? ' is-miss' : ''}`}
                onClick={() => goPrimary(done.primary)}
              >
                {done.primary.label}
              </button>
              <button className="q-ghost" onClick={startRun}>
                {done.replayLabel}
              </button>
              <button
                className={`q-ghost${done.missWaiting ? ' is-miss' : ''}`}
                onClick={close}
              >
                {done.homeLabel}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}