import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useWondralStore } from '../app/store';
import { useEntitledForDisplay } from '../app/hooks';
import { answerLiveText } from './a11y/answerLive';
import { LiveStatus } from './a11y/LiveStatus';
import { quizShortcutOwnsKey } from './a11y/quizKeys';
import { AskGrownup } from './AskGrownup';
import { HowRootsWork } from './HowRootsWork';
import { howRootsLabel } from '../core/cardIntro';
import {
  ROOTS,
  ROOTS_BY_ID,
  TIERS,
  PALETTES,
  rootId,
  isRootOpenable,
  neighborOpenable,
  type Root,
} from '../data/roots';
import {
  cardAnswerLesson,
  cardIntroSurface,
  INTRO_CONTINUE_LABEL,
  introIsShowing,
} from '../core/cardIntro';
import {
  afterCorrectRecall,
  afterHearNextTap,
  afterYesNextLabel,
  allowManualStep,
  allowNextRootTap,
  allowWinNextTap,
  clipListening,
  commitCorrectAdvance,
  hearHoldHidesMean,
  hearHoldWhileAsking,
  isLessonStudying,
  isRecallEntry,
  browseOpenForId,
  isFindEntry,
  isSchoolWordEntry,
  rememberAskedTeach,
  rememberedAskName,
  rememberHintLine,
  rememberLeadLine,
  showExampleWords,
  winLineOnCard,
  type AfterCorrectRecall,
} from '../core/deckFlow';
import { buildWordRecall } from '../core/wordRecall';
import { localDayKey } from '../core/daily';
import {
  buildQueuedStudyNext,
  studyHoldPeekLine,
  studyNextPeekLong,
  studyRecallToOpen,
} from '../core/studyNextPeek';
import { isOwnedRushMiss, listOwnedRushMissIds, ownedRushMissAsked, todayRushRecap } from '../core/rushRecap';
import { buildRecall, recallForMissedAsk, type RecallBeat } from '../core/recall';
import { meaningPrompt, whichWordPrompt } from '../core/promptFace';
import { deckQuizHero, deckStudyLead } from './deck/deckQuizHero';
import {
  hearBeatChips,
  hearBeatIndex,
  hearBeatLabels,
  hearBeatSplits,
} from '../core/hearBeats';
import {
  currentClipTime,
  hasActiveClip,
  isClipPlaying,
  prefetchRootClips,
  speakRoot,
  speakYes,
  stopSpeaking,
  whenCurrentClipEnds,
} from '../core/speak';
import { hasChosenMode, isNextPlayHome } from './home/menu';
import { paletteVars } from './components/styleVars';
import { Scene } from './Scene';
import { SCENE_EMOJI } from './scenes';
import { sceneForRoot } from './sceneForRoot';
import { wordBuilderForCorrectAnswer } from '../core/wordBuilder';
import { Badge } from './components/Badge';
import { Button } from './components/Button';
import {
  REPEAT_HINT_AT,
  missesFor,
  repeatMissHelp,
  repeatMissHint,
  repeatMissLesson,
  repeatQuestionKey,
} from '../core/repeatMiss';
import { useRepeatMiss } from './useRepeatMiss';
import { WordBuilderMoment } from './components/WordBuilderMoment';
import {
  deckBackLabel,
  deckCaption,
  introCaption,
  deckEyebrow,
  deckFindTitle,
  deckMeansAlt,
  deckMeansWord,
  deckNavMeaning,
  deckNavRoot,
  deckShowPrev,
  deckStripCount,
  deckStripTier,
  rememberLeaveLabel,
} from './deck/deckChrome';
import { DeckNav } from './deck/DeckNav';
import { RootIndex } from './deck/RootIndex';
import {
  openChipAria,
  openChipLesson,
  openWordForFind,
  splitForOpenWord,
  toggleOpenWord,
} from './wordSplit';
import {
  findAlsoNote,
  findAlsoTapLabel,
  findBackOpensIndex,
  findHintLine,
  findKnowLabel,
  findLeadLine,
  findMeanLine,
  findMissLine,
  otherRootsForWord,
  wordDefForOpen,
  wordRootHearHold,
  wordRootHearLabel,
  wordRootListeningLine,
  wordRootSayLine,
} from './wordFind';

function palOf(root: Root) {
  return PALETTES[root.pal] ?? PALETTES.green!;
}

/** Render an example word with its root letters wrapped in the jewel-gradient .hl span. */
function highlight(word: string, hl: string): ReactNode {
  if (!hl) return word;
  const i = word.toLowerCase().indexOf(hl.toLowerCase());
  if (i < 0) return word;
  return (
    <>
      {word.slice(0, i)}
      <span className="hl">{word.slice(i, i + hl.length)}</span>
      {word.slice(i + hl.length)}
    </>
  );
}

export function Deck() {
  const currentRootId = useWondralStore((s) => s.currentRootId);
  const completed = useWondralStore((s) => s.completedRoots);
  const progress = useWondralStore((s) => s.progress);
  const rushRecap = useWondralStore((s) => s.rushRecap);
  const activeStudentId = useWondralStore((s) => s.activeStudentId);
  const repeatMiss = useRepeatMiss(activeStudentId);
  const stats = useWondralStore((s) => s.stats);
  const completeRoot = useWondralStore((s) => s.completeRoot);
  const openRoot = useWondralStore((s) => s.openRoot);
  const closeRoot = useWondralStore((s) => s.closeRoot);
  const dismissCelebration = useWondralStore((s) => s.dismissCelebration);
  const setView = useWondralStore((s) => s.setView);
  const openAsk = useWondralStore((s) => s.openAsk);
  const deckEntry = useWondralStore((s) => s.deckEntry);
  const deckFocusWord = useWondralStore((s) => s.deckFocusWord);
  const correctAdvance = useWondralStore((s) => s.correctAdvance);
  const queuedStudyRecall = useWondralStore((s) => s.queuedStudyRecall);
  const beginCorrectAdvance = useWondralStore((s) => s.beginCorrectAdvance);
  const entitled = useEntitledForDisplay();

  const [indexOpen, setIndexOpen] = useState(false);
  /** A double-tap on Home Play lands on ☰ after the lesson opens. Ignore that leftover tap. */
  const indexOpenGuardUntil = useRef(0);
  const [openWord, setOpenWord] = useState<string | null>(null);
  const [hearFinished, setHearFinished] = useState(false);
  const [listening, setListening] = useState(false);
  const [listenKind, setListenKind] = useState<'hear' | 'yes' | null>(null);
  const [hearBeat, setHearBeat] = useState<0 | 1 | 2>(0);
  /** This visit only. A remount before the tap shows the intro again — never a quiz with no question. */
  const [introDismissed, setIntroDismissed] = useState(false);
  const hearGen = useRef(0);
  /** Scene tap: replay counter (restarts the canvas story), bounce flip-flop, and a debounce stamp. */
  const [sceneReplay, setSceneReplay] = useState(0);
  const [sceneBounce, setSceneBounce] = useState(0);
  const [sceneHint, setSceneHint] = useState(false);
  const lastSceneTap = useRef(-1000);
  const missRememberVisit = useRef<string | null>(null);
  const quizKeyRef = useRef<(e: KeyboardEvent) => void>(() => undefined);
  const [recall, setRecall] = useState<{
    beat: RecallBeat;
    picked: number | null;
    win: string | null;
    rootId: string;
    /** This beat replays the stored Rush miss — not a root coin-flip. */
    pinnedAsk?: boolean;
  } | null>(null);
  const pool = useMemo(
    () => ROOTS.filter((r) => isRootOpenable(rootId(r), entitled, completed)),
    [entitled, completed],
  );
  const poolRef = useRef(pool);
  // Latest openable pool for the layout effect. An effect write would be stale
  // for the same commit's recall build.
  poolRef.current = pool; // eslint-disable-line react-hooks/refs -- latest pool for this commit

  function fireAdvance(dest: AfterCorrectRecall) {
    // Cut leftover Yes audio so Geo/Photo cannot speak over Bio.
    if (isClipPlaying()) stopSpeaking();
    useWondralStore.getState().clearCorrectAdvance();
    if (findBackOpensIndex(isFindEntry(useWondralStore.getState().deckEntry))) {
      setRecall(null);
      setIndexOpen(true);
      return;
    }
    const next = commitCorrectAdvance(dest);
    if (next.kind === 'open') useWondralStore.getState().openRoot(next.id, { entry: next.entry });
    else useWondralStore.getState().closeRoot();
  }

  useEffect(() => {
    const opened = currentRootId ? ROOTS_BY_ID[currentRootId] : undefined;
    // Card change resets the open word and the Hear beat. This is the reset,
    // not a derived render value — a kid's tap still owns openWord until then.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset on root change
    setOpenWord(opened ? openWordForFind(opened.words, deckFocusWord) : null);
    hearGen.current += 1;
    setHearFinished(false);
    setListening(false);
    setListenKind(null);
    setHearBeat(0);
    setIntroDismissed(false);
    setSceneReplay(0);
    setSceneBounce(0);
    setSceneHint(false);
    indexOpenGuardUntil.current = Date.now() + 450;
  }, [currentRootId, deckFocusWord, deckEntry]);

  function openIndex() {
    if (Date.now() < indexOpenGuardUntil.current) return;
    setIndexOpen(true);
  }

  // After the scene has played once, the chip says "tap the scene".
  useEffect(() => {
    const t = window.setTimeout(() => setSceneHint(true), 4000);
    return () => window.clearTimeout(t);
  }, [currentRootId, deckFocusWord, deckEntry]);

  useEffect(() => {
    if (recall?.picked == null || recall.win) return;
    document.querySelector('.ww-recall-teach')?.scrollIntoView({ block: 'end' });
  }, [recall?.picked, recall?.win]);

  useEffect(() => {
    if (!listening || listenKind !== 'hear' || !currentRootId) return;
    const opened = ROOTS_BY_ID[currentRootId];
    if (!opened) return;
    const splits = hearBeatSplits(opened.root);
    if (!splits) return;
    const gen = hearGen.current;
    const tick = () => {
      if (hearGen.current !== gen) return;
      const t = currentClipTime();
      if (t == null) return;
      setHearBeat(hearBeatIndex(t, splits));
    };
    tick();
    const interval = window.setInterval(tick, 200);
    return () => window.clearInterval(interval);
  }, [listening, listenKind, currentRootId]);

  function queueUpcoming(dest: AfterCorrectRecall | null) {
    const state = useWondralStore.getState();
    const next = dest
      ? buildQueuedStudyNext(dest, state.queuedStudyRecall, poolRef.current)
      : null;
    if (next !== state.queuedStudyRecall) state.setQueuedStudyRecall(next);
  }

  useLayoutEffect(() => {
    const opened = currentRootId ? ROOTS_BY_ID[currentRootId] : undefined;
    if (!opened || !currentRootId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear recall when the card closes
      setRecall(null);
      queueUpcoming(null);
      return;
    }
    const live = useWondralStore.getState().correctAdvance;
    if (live && live.fromId === currentRootId) {
      // Remount mid-Yes: rebuild only if the named beat was lost.
      queueUpcoming(live.dest);
      setRecall((prev) =>
        prev?.win && prev.rootId === currentRootId
          ? prev
          : {
              beat: prev?.beat ?? { kind: 'mean', ask: '', opts: [], teach: '' },
              picked: prev?.picked ?? 0,
              win: live.dest.line,
              rootId: currentRootId,
            },
      );
      return;
    }
    if (isRecallEntry(deckEntry)) {
      const state = useWondralStore.getState();
      // Remember must not open the study beat Next had named.
      const openedBeat =
        deckEntry === 'recall'
          ? studyRecallToOpen(state.queuedStudyRecall, currentRootId)
          : null;
      if (openedBeat) {
        setRecall((prev) =>
          prev && prev.rootId === currentRootId
            ? prev
            : {
                beat: openedBeat,
                picked: null,
                win: null,
                rootId: currentRootId,
              },
        );
        return;
      }
      queueUpcoming(null);
      const day = localDayKey();
      const missedAsk =
        deckEntry === 'remember'
          ? ownedRushMissAsked(
              currentRootId,
              todayRushRecap(state.rushRecap, state.activeStudentId, day),
              state.progress,
              day,
            )
          : null;
      // Replay -graph / Photograph. Otherwise Remember stays mean | word
      // so a Geo visit cannot invent a Geography gloss.
      const pinned = missedAsk
        ? recallForMissedAsk({
            root: opened,
            pool: poolRef.current,
            asked: missedAsk,
            choices: 3,
          })
        : null;
      setRecall((prev) =>
        prev && prev.rootId === currentRootId
          ? prev
          : {
              beat:
                pinned ??
                buildRecall({
                  root: opened,
                  pool: poolRef.current,
                  choices: 3,
                  kinds: deckEntry === 'remember' ? ['mean', 'word'] : undefined,
                }),
              picked: null,
              win: null,
              rootId: currentRootId,
              pinnedAsk: Boolean(pinned),
            },
      );
      return;
    }
    queueUpcoming(null);
    setRecall(null);
  }, [currentRootId, deckEntry]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => quizKeyRef.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Warm this card and the next openable neighbor so Hear/Yes can start on tap.
  useEffect(() => {
    if (!currentRootId) return;
    const opened = ROOTS_BY_ID[currentRootId];
    if (opened) prefetchRootClips(opened.root);
    const nextId = neighborOpenable(currentRootId, 1, entitled, completed);
    const next = nextId ? ROOTS_BY_ID[nextId] : undefined;
    if (next) prefetchRootClips(next.root);
  }, [currentRootId, entitled, completed]);

  const root = currentRootId ? ROOTS_BY_ID[currentRootId] : undefined;
  if (!root) {
    // eslint-disable-next-line react-hooks/refs -- listener is registered above this return
    quizKeyRef.current = () => undefined;
    return (
      <div className="ww-center ww-stack">
        <p className="ww-muted">No root selected.</p>
        <Button onClick={closeRoot}>Back to home</Button>
      </div>
    );
  }

  const id = rootId(root);
  const openable = isRootOpenable(id, entitled, completed);
  const p = palOf(root);

  // A locked root never opens the lesson and never opens checkout.
  if (!openable) {
    // eslint-disable-next-line react-hooks/refs -- listener is registered above this return
    quizKeyRef.current = () => undefined;
    return <AskGrownup onBack={closeRoot} />;
  }

  const done = completed.has(id);
  const position = ROOTS.findIndex((r) => rootId(r) === id) + 1;
  const tierName = TIERS[root.t - 1]?.n ?? 'Starter';
  const lang = root.org.split(' ')[0] ?? '';
  const sceneKey = sceneForRoot(root);
  const emoji = SCENE_EMOJI[sceneKey] ?? '🔤';
  const lesson = { recall, currentRootId: id, entry: deckEntry, correctAdvance };
  const winLine = winLineOnCard(lesson);
  const won = Boolean(winLine);
  const wordBuilder = won
    ? wordBuilderForCorrectAnswer({
        root,
        word: recall?.beat.word,
        split: recall?.beat.split,
        completed,
      })
    : null;
  const studying = isLessonStudying(lesson);
  // New teach / find / recall: origin and a hook first, never the answer.
  // Remember, asked, a learned root, and a Yes remount stay on the beat
  // they already had.
  const introducing = introIsShowing({
    entry: deckEntry,
    learned: done,
    won,
    dismissed: introDismissed,
  });
  const faceStudying = studying && !introducing;
  const examples = showExampleWords(lesson);
  const nextPlay = isNextPlayHome(completed, entitled, { choseMode: hasChosenMode(stats) });
  const nextTap = afterHearNextTap({
    nextPlay,
    hearFinished,
    entry: deckEntry,
    won,
    intro: introducing,
  });
  const card = root;
  const hearBeats =
    listenKind === 'hear' && hearBeatSplits(card.root)
      ? hearBeatChips(hearBeatLabels(card.root, card.say), hearBeat)
      : null;
  const listen = clipListening(listening, hearBeats, listenKind === 'yes');
  const quizRecall = recall && recall.rootId === id && !won ? recall : null;
  const peekDest = won && correctAdvance?.fromId === id ? correctAdvance.dest : null;
  const peekRoot = peekDest?.kind === 'next' ? ROOTS_BY_ID[peekDest.id] : undefined;
  const nextPeekLine = peekDest ? studyHoldPeekLine(peekDest, queuedStudyRecall, peekRoot) : '';
  const openSplit = splitForOpenWord(root.words, openWord);
  const remembering = deckEntry === 'remember';
  const browseFind = isFindEntry(deckEntry);
  const askedVisit = deckEntry === 'asked';
  const finding = isSchoolWordEntry(deckEntry);
  // Meaning question: Hear must not leave "life" on screen over "?".
  // A find card asks the school word and keeps its own hold.
  const quizAnswer = quizRecall?.beat.opts.find((o) => o.ok)?.label ?? '';
  const wordPrompt =
    !finding && !introducing && quizRecall?.beat.kind === 'word'
      ? whichWordPrompt(root, quizAnswer || quizRecall.beat.word || '')
      : null;
  const meanPromptFace =
    !finding && !introducing && quizRecall?.beat.kind === 'mean' ? meaningPrompt(root) : null;
  const quizPron = wordPrompt
    ? {
        say: wordPrompt.say,
        origin: wordPrompt.origin,
        hint: wordPrompt.namedByMeaning ? wordPrompt.hint : undefined,
      }
    : meanPromptFace
      ? { say: meanPromptFace.say, origin: meanPromptFace.origin, hint: undefined }
      : null;
  const hearHold = hearHoldWhileAsking({
    hearFinished,
    listening,
    won,
    say: card.say,
    mean: card.mean,
    askingMean: introducing
      ? false
      : hearHoldHidesMean({
          finding,
          kind: quizRecall?.beat.kind,
          mean: card.mean,
          answer: quizAnswer,
        }),
    askingOther:
      !introducing &&
      !finding &&
      (quizRecall?.beat.kind === 'gloss' ||
        quizRecall?.beat.kind === 'part' ||
        quizRecall?.beat.kind === 'build'),
    answer: finding || introducing ? undefined : quizAnswer,
  });
  const cardRecall = recall && recall.rootId === id ? recall : null;
  const quizHero = finding || introducing
    ? null
    : deckQuizHero({
        root: root.root,
        mean: root.mean,
        kind: cardRecall?.beat.kind,
        word: cardRecall?.beat.word,
        gloss: cardRecall?.beat.gloss,
        part: cardRecall?.beat.part,
        split: cardRecall?.beat.split,
      });
  const findWord = finding ? openWordForFind(root.words, deckFocusWord) : null;
  const findDef = finding ? wordDefForOpen(root.words, findWord) : null;
  const recallTeach =
    quizRecall == null
      ? ''
      : remembering
        ? rememberAskedTeach(root.root, root.mean, quizRecall.beat)
        : finding && findWord && findDef
          ? findMissLine(findWord, findDef)
          : quizRecall.beat.teach;
  const recallKey = quizRecall
    ? repeatQuestionKey({ rootId: id, kind: quizRecall.beat.kind, ask: quizRecall.beat.ask })
    : '';
  const recallMisses = missesFor(repeatMiss.book, recallKey);
  const showReteach =
    !remembering &&
    quizRecall != null &&
    quizRecall.picked !== null &&
    repeatMissHelp(recallMisses) === 'reteach';
  const recallHint =
    !remembering && quizRecall != null && quizRecall.picked === null && recallMisses >= REPEAT_HINT_AT
      ? repeatMissHint(recallTeach)
      : null;
  const recallLesson = repeatMissLesson(recallTeach, false);
  const answerLive = answerLiveText({
    hint: recallHint,
    lessonTitle: showReteach ? recallLesson.title : null,
    lessonBody: showReteach ? recallLesson.body : null,
    correct: winLine || null,
    wrong:
      quizRecall && quizRecall.picked !== null && !quizRecall.win && !showReteach ? recallTeach : null,
  });
  const findSplit = findWord ? splitForOpenWord(root.words, findWord) : null;
  const alsoRoots = findWord ? otherRootsForWord(findWord, id) : [];
  const introSurface = cardIntroSurface({
    entry: deckEntry,
    root: root.root,
    say: root.say,
    mean: root.mean,
    org: root.org,
    words: root.words,
    word: findWord,
    def: findDef,
    tier: root.t,
    tierName,
    position,
    total: ROOTS.length,
  });
  const introCopy = {
    lines: introSurface.lines,
    continueLabel: introSurface.continueLabel,
  };
  const answerLesson =
    !introducing &&
    (deckEntry === 'teach' || deckEntry === 'find' || deckEntry === 'recall') &&
    (won || quizRecall?.picked != null)
      ? cardAnswerLesson({
          entry: deckEntry,
          root: root.root,
          mean: root.mean,
          org: root.org,
          words: root.words,
          word: findWord,
          def: findDef,
        })
      : '';
  const holdText = !hearHold.line
    ? null
    : introducing
      ? introSurface.hearLine || null
      : finding && findWord
        ? wordRootHearHold(root.root, root.say, root.mean)
        : hearHold.line;
  const shownFindWord =
    introducing && findWord && introSurface.title !== findWord ? undefined : (findWord ?? undefined);
  // Study tap — name Biology, not Bio means life. Find already has its line.
  const chipLesson =
    finding || !openWord
      ? null
      : openChipLesson(openWord, wordDefForOpen(root.words, openWord) ?? '');
  const day = localDayKey();
  const missRememberLive =
    remembering &&
    isOwnedRushMiss(id, todayRushRecap(rushRecap, activeStudentId, day), progress, day);
  // Hold the miss lead for this visit — a correct tap stamps review and
  // must not flip the card to You already own over Geo. The ref is the visit
  // latch; state would re-render the card mid-answer.
  /* eslint-disable react-hooks/refs -- visit latch, read on this render */
  if (remembering && missRememberLive) missRememberVisit.current = id;
  else if (!remembering || missRememberVisit.current !== id) missRememberVisit.current = null;
  /** The cards where the speaker button names the root (an intro that would give the answer away stays quiet). */
  const sceneTapOn =
    !remembering && !quizHero && (introducing ? !introSurface.blocksHear : !finding);
  const missRemember = remembering && (missRememberLive || missRememberVisit.current === id);
  /* eslint-enable react-hooks/refs */
  const askedReplay = rememberedAskName(
    cardRecall?.beat,
    Boolean(missRemember && cardRecall?.pinnedAsk),
  );
  const askedKind = missRemember && cardRecall?.pinnedAsk ? cardRecall.beat.kind : undefined;
  const labelRoot = wordPrompt?.namedByMeaning
    ? missRemember
      ? ''
      : wordPrompt.big
    : root.root;
  const backLabel = deckBackLabel({
    remembering,
    missed: missRemember,
    finding: browseFind,
    asked: askedVisit,
  });
  const stripTier = deckStripTier({
    missed: missRemember,
    finding: browseFind,
    asked: askedVisit,
    rootName: root.root,
    tier: root.t,
    tierName,
  });
  const stripCount = deckStripCount({
    missed: missRemember,
    missName: askedReplay || labelRoot,
    findWord: findWord ?? undefined,
    position,
    total: ROOTS.length,
  });

  function onDeckBack() {
    if (findBackOpensIndex(browseFind)) {
      setIndexOpen(true);
      return;
    }
    closeRoot();
  }

  function go(dir: 1 | -1) {
    if (!allowManualStep(useWondralStore.getState().correctAdvance)) return;
    if (dir === 1 && !allowNextRootTap(useWondralStore.getState().correctAdvance, listening)) {
      return;
    }
    const next = neighborOpenable(id, dir, entitled, completed);
    if (next) openRoot(next);
    else if (dir === 1) closeRoot();
  }

  function onWinNext() {
    if (!allowWinNextTap(useWondralStore.getState().correctAdvance, listening)) return;
    const live = useWondralStore.getState().correctAdvance;
    const dest = live?.dest ?? afterCorrectRecall(id, entitled, { entry: deckEntry, owned: completed });
    fireAdvance(dest);
  }

  function watchCurrentClip(markHearFinished: boolean, kind: 'hear' | 'yes') {
    const gen = ++hearGen.current;
    if (!hasActiveClip()) {
      setListening(false);
      setListenKind(null);
      return;
    }
    setListening(true);
    setListenKind(kind);
    setHearBeat(0);
    void whenCurrentClipEnds().then(() => {
      if (hearGen.current !== gen) return;
      setListening(false);
      setListenKind(null);
      if (markHearFinished) setHearFinished(true);
    });
  }

  function onHear() {
    if (introducing && introSurface.blocksHear) return;
    speakRoot(card.root, card.say);
    watchCurrentClip(true, 'hear');
  }

  /**
   * Tap the scene: replay it from the start with a small bounce and say the root
   * through the same path as the speaker button. Reduced motion keeps the still
   * frame and only speaks. Two taps inside the debounce window count as one.
   */
  function onSceneTap(e: { timeStamp: number }) {
    const now = e.timeStamp;
    if (now - lastSceneTap.current < 250) return;
    lastSceneTap.current = now;
    setSceneHint(true);
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      setSceneReplay((n) => n + 1);
      setSceneBounce((n) => n + 1);
    }
    onHear();
  }

  function retryRecall() {
    setRecall((cur) => {
      if (!cur || cur.rootId !== id || cur.win) return cur;
      return { ...cur, picked: null };
    });
  }

  function askAgainAfterCard() {
    retryRecall();
  }

  function continueFromIntro() {
    if (listen.disableKnowThis) return;
    // Recall already dealt this question (the Yes peek named it). Revealing
    // it must not roll a new one. Teach and find deal on this tap.
    if (isRecallEntry(deckEntry)) {
      if (!recall || recall.rootId !== id || recall.win) return;
      setIntroDismissed(true);
      return;
    }
    startRecall();
    setIntroDismissed(true);
  }

  function startRecall() {
    if (listen.disableKnowThis) return;
    const wordBeat =
      finding && findWord && findDef
        ? buildWordRecall({
            word: findWord,
            def: findDef,
            split: findSplit ?? '',
            pool,
            choices: 3,
          })
        : buildRecall({ root: card, pool, choices: 3 });
    setRecall({
      beat: wordBeat,
      picked: null,
      win: null,
      rootId: id,
    });
  }

  function pickRecall(idx: number) {
    if (!recall || recall.rootId !== id || recall.picked !== null || recall.win) return;
    const opt = recall.beat.opts[idx];
    const key = repeatQuestionKey({
      rootId: id,
      kind: recall.beat.kind,
      ask: recall.beat.ask,
    });
    if (opt?.ok) {
      if (!remembering) repeatMiss.clear(key);
      // Don't setRecall(null) — that parked kids on a ✓ Learned card
      // hunting for Next. Quiet Yes line stays on this card until Next;
      // that tap opens neighborOpenable(+1) as recall so Geo never
      // flashes the examples screen. A find visit must not stamp Bio
      // learned just because they proved Biology.
      if (!finding) completeRoot(id, { celebrate: false });
      dismissCelebration();
      const glossBeat = recall.beat.kind === 'gloss';
      const partBeat = recall.beat.kind === 'part';
      const buildBeat = recall.beat.kind === 'build';
      const wordBeat = recall.beat.kind === 'word';
      const dest = afterCorrectRecall(id, entitled, {
        entry: deckEntry,
        owned: completed,
        findWord: findWord ?? undefined,
        findDef: findDef ?? undefined,
        glossWord: glossBeat ? recall.beat.word : undefined,
        glossDef: glossBeat ? recall.beat.gloss : undefined,
        part: partBeat ? recall.beat.part : undefined,
        partMean: partBeat ? recall.beat.partMean : undefined,
        buildWord: buildBeat ? recall.beat.word : undefined,
        buildSplit: buildBeat ? recall.beat.split : undefined,
        word: wordBeat ? recall.beat.word : undefined,
        wordSplit: wordBeat ? recall.beat.split : undefined,
      });
      beginCorrectAdvance(id, dest);
      // Name this beat under Yes, then open the same object on Next.
      queueUpcoming(dest);
      setRecall({ beat: recall.beat, picked: idx, win: dest.line, rootId: id });
      // Root Yes clip says "Bio means life". A school-word card, gloss,
      // piece, pieces, or which-word beat names that word — don't speak
      // the root over it. buildWordRecall is kind "mean", so the card
      // has to opt out itself.
      if (!finding && !glossBeat && !partBeat && !buildBeat && !wordBeat) {
        speakYes(card.root, card.mean);
        watchCurrentClip(true, 'yes');
      }
      return;
    }
    if (!remembering) repeatMiss.bump(key);
    setRecall({ ...recall, picked: idx });
  }

  // The listener is registered above the locked-root return. This keeps it current.
  // eslint-disable-next-line react-hooks/refs -- same latest-handler ref as the index Escape key
  quizKeyRef.current = (e: KeyboardEvent) => {
    if (quizShortcutOwnsKey(e.target, e.key)) return;
    if (introducing || !quizRecall) return;
    if (quizRecall.picked === null && /^[1-4]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < quizRecall.beat.opts.length) {
        e.preventDefault();
        pickRecall(idx);
      }
      return;
    }
    if (quizRecall.picked !== null && !quizRecall.win && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (showReteach) askAgainAfterCard();
      else retryRecall();
    }
  };

  return (
    <>
      <div className="ww-deck-wrap">
        <article
          key={id}
          className={`ww-card2${remembering ? ' is-remember' : ''}${introducing ? ' is-intro' : ''}${finding ? ' is-find' : ''} ww-lesson-enter`}
          style={paletteVars(p.c1rgb, p.grad)}
        >
          <LiveStatus text={answerLive} />
          <div className={`ww-strip${missRemember ? ' is-miss' : ''}${finding ? ' is-find' : ''}`}>
            <button
              type="button"
              className={`ww-deck-back${missRemember ? ' is-miss' : ''}${finding ? ' is-find' : ''}`}
              onClick={onDeckBack}
            >
              {introducing ? introSurface.backLabel : backLabel}
            </button>
            <span className="badge2" aria-hidden="true">
              {emoji}
            </span>
            <span className="title">Wondral Words</span>
            <span className={`tier${missRemember ? ' is-miss' : ''}${finding ? ' is-find' : ''}`}>
              {introducing ? introSurface.strip : stripTier}
            </span>
            <span className={`count${missRemember ? ' is-miss' : ''}${finding ? ' is-find' : ''}`}>
              {introducing ? introSurface.count : stripCount}
            </span>
          </div>

          <div className="ww-hero">
            <div
              className={`ww-scene2${sceneBounce === 0 ? '' : sceneBounce % 2 === 1 ? ' is-bounce-a' : ' is-bounce-b'}`}
            >
              <Scene scene={sceneKey} pal={p.pal} reveal={done} replayToken={sceneReplay} />
              {sceneTapOn ? (
                <button
                  type="button"
                  className="ww-scene-tap"
                  aria-label={`Replay the scene and hear ${root.root}`}
                  onClick={onSceneTap}
                />
              ) : null}
              <span
                className={`ww-caption${remembering ? ' is-remember' : ''}${
                  missRemember ? ' is-remember-miss' : ''
                }${quizHero ? ' is-quiz' : ''}`}
              >
                {introducing
                  ? introCaption(emoji, introSurface.caption, sceneTapOn && sceneHint)
                  : deckCaption({
                      emoji,
                      root: labelRoot,
                      mean: root.mean,
                      alt: root.alt,
                      remembering,
                      missed: missRemember,
                      studying: faceStudying,
                      findWord: findWord ?? undefined,
                      quizTitle: quizHero?.title,
                      missAsked: askedReplay,
                      tapHint: sceneTapOn && sceneHint,
                    })}
              </span>
            </div>
            <div className="ww-hero-text">
              <span
                className={`ww-eyebrow2${remembering ? ' is-remember' : ''}${
                  missRemember ? ' is-remember-miss' : ''
                }${quizHero ? ' is-quiz' : ''}`}
              >
                <span className="ww-eyebrow-dot" aria-hidden="true" />
                {introducing
                  ? introSurface.eyebrow
                  : deckEyebrow({
                      root: labelRoot,
                      lang,
                      remembering,
                      missed: missRemember,
                      findWord: findWord ?? undefined,
                      asked: askedVisit,
                      quizKind: quizHero?.kind,
                      missAsked: askedReplay,
                    })}
              </span>
              <div
                className={`ww-root${finding ? ' is-find' : ''}${quizHero ? ` ${quizHero.titleClass}` : ''}${
                  !quizHero && wordPrompt && wordPrompt.big.length >= 14 ? ' is-long' : ''
                }`}
              >
                {quizHero
                  ? quizHero.title
                  : introducing
                    ? introSurface.title
                    : wordPrompt
                      ? wordPrompt.big
                      : deckFindTitle({ root: root.root, findWord: findWord ?? undefined })}
              </div>
              {quizHero ? null : (
                <div className="ww-pron">
                  {introducing && introSurface.blocksHear ? null : (
                  <button
                    type="button"
                    className={`ww-hear${listen.hearActive ? ' is-listening' : ''}`}
                    aria-label={
                      introducing
                        ? 'Hear this root'
                        : finding && findWord
                          ? wordRootHearLabel(root.root)
                          : wordPrompt?.namedByMeaning
                            ? 'Hear this root'
                            : `Hear ${root.root}`
                    }
                    aria-pressed={listen.hearActive}
                    onClick={onHear}
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M4 9v6h4l5 4V5L8 9H4zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM16 6.3a7 7 0 0 1 0 11.4v-2.2a5 5 0 0 0 0-7z"
                      />
                    </svg>
                  </button>
                  )}
                  <span>
                    {introducing ? (
                      <>
                        {introSurface.say ? introSurface.say : null}
                        {introSurface.say && introSurface.origin ? <>&nbsp;·&nbsp;</> : null}
                        {introSurface.origin ? (
                          <span className="origin">{introSurface.origin}</span>
                        ) : null}
                      </>
                    ) : finding && findWord ? (
                      <>
                        {wordRootSayLine(root.root, root.say)}
                        {' · '}
                        <span className="origin">from {root.org}</span>
                      </>
                    ) : quizPron ? (
                      <>
                        {quizPron.hint ?? null}
                        {quizPron.hint && (quizPron.say || quizPron.origin) ? <>&nbsp;·&nbsp;</> : null}
                        {quizPron.say ?? null}
                        {quizPron.say && quizPron.origin ? <>&nbsp;·&nbsp;</> : null}
                        {quizPron.origin ? <span className="origin">{quizPron.origin}</span> : null}
                      </>
                    ) : (
                      <>
                        {root.say} &nbsp;·&nbsp; <span className="origin">from {root.org}</span>
                      </>
                    )}
                  </span>
                </div>
              )}
              {listen.line ? (
                <div className="ww-listen" role="status" aria-live="polite">
                  <p className="ww-listen-line">
                    {finding && findWord && listenKind === 'hear'
                      ? wordRootListeningLine()
                      : listen.line}
                  </p>
                  {listen.beats ? (
                    <p className="ww-listen-beats">
                      {listen.beats.map((beat) => (
                        <span
                          key={beat.kind}
                          className={`ww-listen-beat${beat.active ? ' is-now' : ''}`}
                        >
                          {beat.label}
                        </span>
                      ))}
                    </p>
                  ) : null}
                </div>
              ) : holdText ? (
                <div className="ww-listen ww-listen-hold" role="status" aria-live="polite">
                  <p className="ww-listen-line">{holdText}</p>
                </div>
              ) : null}
              {introducing ? null : quizHero ? (
                quizHero.hint ? (
                  <div className="ww-means is-quiz">
                    <span className="alt">{quizHero.hint}</span>
                  </div>
                ) : null
              ) : (
                <div className={`ww-means${missRemember ? ' is-miss' : ''}${finding ? ' is-find' : ''}`}>
                  <span className="arrow" aria-hidden="true">
                    →
                  </span>
                  <span className="word">
                    {deckMeansWord({
                      mean: root.mean,
                      studying,
                      findWord: findWord ?? undefined,
                      findDef: findDef ?? undefined,
                    })}
                  </span>
                  <span className="alt">
                    {deckMeansAlt({
                      alt: root.alt,
                      studying,
                      missed: missRemember,
                      findWord: findWord ?? undefined,
                      findRoot: finding ? root.root : undefined,
                    })}
                  </span>
                </div>
              )}
              {introducing ? (
                <div className="ww-intro">
                  <p>{introCopy.lines[0]}</p>
                  {introSurface.sayLine ? <p>{introSurface.sayLine}</p> : null}
                  {introSurface.explain ? (
                    <HowRootsWork
                      key={root.root}
                      text={introSurface.explain}
                      label={howRootsLabel(root.root, root.org)}
                    />
                  ) : null}
                </div>
              ) : finding && findWord ? (
                <p className="ww-lead2 is-find">
                  {findLeadLine(findWord, findSplit ?? openSplit ?? '')}
                </p>
              ) : studying && !quizHero ? (
                <p className={`ww-lead2${missRemember ? ' is-remember-miss' : ''}`}>
                  {remembering
                    ? rememberLeadLine(root.root, {
                        missed: missRemember,
                        asked: askedReplay,
                        askedKind,
                        answer: quizRecall?.beat.kind === 'word' ? quizAnswer : undefined,
                      })
                    : deckStudyLead(root.root, quizRecall?.beat.kind)}
                </p>
              ) : quizHero ? null : (
                /* `lead` is static, authored curriculum content (only our own <b>
                    tags in roots.data.ts) — never user input, so no XSS surface. */
                <p className="ww-lead2" dangerouslySetInnerHTML={{ __html: root.lead }} />
              )}
            </div>
          </div>

          {!introducing && examples ? (
            <div className="ww-examples">
              <div className="ww-words">
                {root.words.map((w) => (
                  <button
                    type="button"
                    className={`ww-word${openWord === w.w ? ' is-open' : ''}${
                      finding && openWord === w.w ? ' is-find' : ''
                    }`}
                    key={w.w}
                    title={`${w.b} — ${w.d}`}
                    aria-label={openChipAria(w.w, w.d)}
                    aria-expanded={openWord === w.w}
                    aria-controls="ww-word-split"
                    onClick={() => setOpenWord((cur) => toggleOpenWord(cur, w.w))}
                  >
                    <span className="ico" aria-hidden="true">
                      {w.i}
                    </span>
                    <div className="ww-word-body">
                      <h3>{highlight(w.w, w.hl)}</h3>
                      <p>{w.d}</p>
                    </div>
                  </button>
                ))}
              </div>
              {openSplit ? (
                <p className="ww-word-split" id="ww-word-split">
                  {openSplit}
                </p>
              ) : null}
              {finding && findDef ? <p className="ww-word-def">{findDef}</p> : null}
              {finding && alsoRoots.length > 0 ? (
                <div className="ww-word-also">
                  {alsoRoots.map((half) =>
                    isRootOpenable(half.id, entitled, completed) ? (
                      <button
                        key={half.id}
                        type="button"
                        className="ww-word-also-tap"
                        onClick={() =>
                          openRoot(half.id, { entry: 'find', focusWord: findWord })
                        }
                      >
                        {findAlsoTapLabel(half.root)}
                      </button>
                    ) : (
                      <span key={half.id} className="ww-word-also-note">
                        {findAlsoNote(half.root, half.mean)}
                      </span>
                    ),
                  )}
                </div>
              ) : null}
              {/* Phone chips hide per-word glosses. An open chip names that
                  school word; a closed card still names the root. */}
              <p
                className={`ww-mean-line${finding ? ' is-find' : ''}${chipLesson ? ' is-word' : ''}`}
                role={chipLesson ? 'status' : undefined}
              >
                {finding && findWord && findDef ? (
                  findMeanLine(findWord, findDef)
                ) : chipLesson ? (
                  <>
                    <strong>{chipLesson.word}</strong>
                    {' — '}
                    {chipLesson.gloss}
                  </>
                ) : (
                  <>
                    <strong>{root.root}</strong> means {root.mean}
                  </>
                )}
              </p>
            </div>
          ) : null}

          {!introducing && quizRecall ? (
            <div className="ww-recall">
              <div
                className={`ww-recall-ask${quizRecall.beat.kind === 'gloss' ? ' is-gloss' : ''}${
                  quizRecall.beat.kind === 'part' ? ' is-part' : ''
                }${quizRecall.beat.kind === 'build' ? ' is-build' : ''}`}
              >
                {quizRecall.beat.ask}
              </div>
              {recallHint ? <p className="ww-recall-hint">{recallHint}</p> : null}
              {showReteach ? (
                <div className="ww-recall-reteach">
                  <p className="ww-recall-reteach-title">{recallLesson.title}</p>
                  <p>{recallLesson.body}</p>
                  <Button onClick={askAgainAfterCard} block size="lg">
                    {recallLesson.action}
                  </Button>
                </div>
              ) : (
              <div className="ww-recall-opts">
                {quizRecall.beat.opts.map((o, idx) => {
                  let cls = 'ww-recall-opt';
                  if (quizRecall.beat.kind === 'gloss') cls += ' is-gloss';
                  if (quizRecall.picked !== null) {
                    cls += ' done';
                    if (o.ok) cls += ' correct';
                    else if (idx === quizRecall.picked) cls += ' wrong';
                  }
                  return (
                    <button key={o.label} type="button" className={cls} onClick={() => pickRecall(idx)}>
                      <span className="k">{idx + 1}</span>
                      {o.label}
                    </button>
                  );
                })}
              </div>
              )}
              {quizRecall.picked !== null && !showReteach ? (
                <div
                  className={`ww-recall-teach is-feedback${remembering ? ' is-remember' : ''}${missRemember ? ' is-miss' : ''}`}
                  role="status"
                  aria-live="polite"
                >
                  <p>
                    {remembering
                      ? rememberAskedTeach(root.root, root.mean, quizRecall.beat)
                      : finding && findWord && findDef
                        ? findMissLine(findWord, findDef)
                        : quizRecall.beat.teach}
                  </p>
                  {answerLesson ? <p className="ww-answer-lesson">{answerLesson}</p> : null}
                  {remembering ? (
                    <Button
                      onClick={closeRoot}
                      block
                      size="lg"
                      className={missRemember ? 'is-miss' : ''}
                    >
                      {rememberLeaveLabel({ missed: missRemember })}
                    </Button>
                  ) : (
                    <Button onClick={retryRecall}>Try again ›</Button>
                  )}
                </div>
              ) : null}
            </div>
          ) : null}

          {won ? (
            <div className={`ww-recall ww-recall-win${listen.yesNow ? ' is-now' : ''}`}>
              <p
                className={
                  [
                    listen.yesNow ? 'is-now' : undefined,
                    recall?.beat.kind === 'gloss' ? 'is-gloss' : undefined,
                    recall?.beat.kind === 'build' ? 'is-build' : undefined,
                    recall?.beat.kind === 'word' ? 'is-word' : undefined,
                  ]
                    .filter(Boolean)
                    .join(' ') || undefined
                }
              >
                {winLine}
              </p>
              {wordBuilder ? (
                <WordBuilderMoment key={wordBuilder.word} moment={wordBuilder} />
              ) : null}
              {answerLesson ? <p className="ww-answer-lesson">{answerLesson}</p> : null}
              {nextPeekLine ? (
                <p className={`ww-next-peek${studyNextPeekLong(nextPeekLine) ? ' is-long' : ''}`}>
                  {nextPeekLine}
                </p>
              ) : null}
            </div>
          ) : null}

          {introducing ||
          won ||
          !quizRecall ||
          quizRecall.picked !== null ||
          remembering ||
          finding ||
          (done && !remembering && !finding) ? (
          <div className="ww-card-actions">
            {introducing ? (
              <Button
                onClick={continueFromIntro}
                disabled={listen.disableKnowThis || (isRecallEntry(deckEntry) && quizRecall == null)}
                block
                size="lg"
                className="ww-intro-go"
              >
                {INTRO_CONTINUE_LABEL}
              </Button>
            ) : won ? (
              <Button
                onClick={onWinNext}
                disabled={!allowWinNextTap(correctAdvance, listening)}
                block
                size="lg"
                className={missRemember ? 'is-miss' : ''}
              >
                {afterYesNextLabel(
                  correctAdvance?.dest ??
                    afterCorrectRecall(id, entitled, { entry: deckEntry, owned: completed }),
                  deckEntry,
                  { missed: missRemember },
                )}
              </Button>
            ) : quizRecall && quizRecall.picked === null ? (
              remembering || (finding && findWord) ? (
                <span className={`ww-muted${missRemember ? ' is-remember-miss' : ''}${finding ? ' is-find' : ''}`}>
                  {remembering
                    ? rememberHintLine(root.root, {
                        missed: missRemember,
                        asked: askedReplay,
                        askedKind,
                        answer: quizRecall?.beat.kind === 'word' ? quizAnswer : undefined,
                      })
                    : findHintLine(findWord!)}
                </span>
              ) : null
            ) : quizRecall ? null : done && !remembering && !finding ? (
              <Badge variant="solid" jewel="jade">
                ✓ Learned
              </Badge>
            ) : (
              <Button
                onClick={startRecall}
                disabled={listen.disableKnowThis}
                block={!nextTap.showNextRoot}
                size={!nextTap.showNextRoot ? 'lg' : 'md'}
              >
                {finding ? findKnowLabel() : 'I know this ✓'}
              </Button>
            )}
            {won ||
            !nextTap.showNextRoot ||
            (quizRecall && quizRecall.picked !== null) ||
            (quizRecall && quizRecall.picked === null && !remembering && !finding) ? null : (
              <Button variant="ghost" onClick={() => go(1)} disabled={listen.disableNextRoot}>
                Next root →
              </Button>
            )}
          </div>
          ) : null}
        </article>
      </div>

      <DeckNav
        rootLabel={
          introducing
            ? introSurface.title
            : deckNavRoot({
                root: labelRoot,
                missed: missRemember,
                findWord: findWord ?? undefined,
                quizTitle: quizHero?.title,
                missAsked: askedReplay,
              })
        }
        meaning={
          introducing
            ? ''
            : deckNavMeaning({
                meaning: faceStudying ? '?' : root.mean,
                missed: missRemember,
                findWord: findWord ?? undefined,
                findDef: findDef ?? undefined,
                studying: faceStudying,
                quizTitle: quizHero?.title,
              })
        }
        tierName={tierName}
        position={position}
        total={ROOTS.length}
        onPrev={() => go(-1)}
        onNext={() => go(1)}
        onQuiz={() => setView('quiz')}
        onIndex={openIndex}
        showRush={nextTap.showRush}
        showNext={nextTap.showNextRoot}
        showPrev={deckShowPrev({ remembering, finding })}
        nextDisabled={listen.disableNextRoot}
        missed={missRemember}
        missName={askedReplay || labelRoot}
        finding={finding}
        findWord={shownFindWord}
        meta={introducing ? introSurface.navMeta : undefined}
        asked={askedVisit}
        fromRoot={root.root}
        quizzing={Boolean(quizHero)}
        quizLong={Boolean(quizHero?.titleClass.includes('is-long'))}
      />

      {indexOpen ? (
        <RootIndex
          entitled={entitled}
          completed={completed}
          rememberMissIds={listOwnedRushMissIds(
            todayRushRecap(rushRecap, activeStudentId, day),
            progress,
            day,
          )}
          onPick={(pickId, focusWord) => {
            if (!allowNextRootTap(useWondralStore.getState().correctAdvance, listening)) return;
            if (!isRootOpenable(pickId, entitled, completed)) {
              openAsk();
              return;
            }
            const recap = browseOpenForId(pickId, completed, focusWord);
            setIndexOpen(false);
            if (recap) openRoot(recap.id, { entry: recap.entry, focusWord: recap.focusWord });
          }}
          onClose={() => setIndexOpen(false)}
        />
      ) : null}
    </>
  );
}
