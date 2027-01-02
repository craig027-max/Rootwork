import { describe, expect, it } from 'vitest';
import { ROOTS, neighborOpenable, rootId, rootsInTier } from '../data/roots';
import { hearBeatChips, hearBeatIndex, hearBeatLabels } from './hearBeats';
import { HEAR_BEAT_SPLITS } from './hearBeatTimes';
import {
  afterCorrectRecall,
  afterHearNextTap,
  afterYesNextLabel,
  hearHoldHidesMean,
  hearHoldWhileAsking,
  allowNextRootTap,
  allowWinNextTap,
  allDoneLine,
  clipListening,
  LISTENING_LINE,
  allowManualStep,
  commitCorrectAdvance,
  decideCorrectAdvance,
  askedChipOpen,
  browseOpenForId,
  deckEntryForOpen,
  isFindEntry,
  isSchoolWordEntry,
  resultChipAria,
  recapDeckEntry,
  recapOpenForId,
  recapOpenForRoot,
  rememberHintLine,
  rememberLeadLine,
  rememberMissLine,
  entryAfterSuccess,
  hearHoldLine,
  holdHearAfterClip,
  holdYesAfterClip,
  isRecallEntry,
  lessonAfterCorrect,
  showExampleWords,
  starterDoneLine,
  SUCCESS_BEAT_MS,
  SUCCESS_BEAT_WITH_CLIP_MS,
  successBeatMs,
  successLine,
  waitOutCorrectAdvance,
  winLineOnCard,
} from './deckFlow';

const bio = ROOTS.find((r) => r.root === 'Bio');
const geo = ROOTS.find((r) => r.root === 'Geo');
const photo = ROOTS.find((r) => r.root === 'Photo');
const aqua = ROOTS.find((r) => r.root === 'Aqua');
if (!bio || !geo || !photo || !aqua) {
  throw new Error('fixture: expected Bio then Geo then Photo then Aqua in starter');
}

const bioId = rootId(bio);
const geoId = rootId(geo);
const photoId = rootId(photo);
const aquaId = rootId(aqua);
const lastFree = rootsInTier(1).at(-1);
if (!lastFree) throw new Error('fixture: expected a last starter root');
const lastFreeId = rootId(lastFree);
const lastAll = ROOTS.at(-1);
if (!lastAll) throw new Error('fixture: expected a last curriculum root');
const lastAllId = rootId(lastAll);
const firstPaid = ROOTS.find((r) => r.t === 2);
if (!firstPaid) throw new Error('fixture: expected a paid root after starter');

describe('afterCorrectRecall', () => {
  it('advances Bio → Geo with the same neighborOpenable(+1) Next uses', () => {
    expect(neighborOpenable(bioId, 1, false)).toBe(geoId);
    expect(neighborOpenable(geoId, -1, false)).toBe(bioId);
    expect(afterCorrectRecall(bioId, false)).toEqual({
      kind: 'next',
      id: geoId,
      line: 'Yes — Bio means life.',
    });
  });

  it('skips locked paid roots for a free learner (same as Next)', () => {
    expect(neighborOpenable(lastFreeId, 1, false)).toBeNull();
    expect(afterCorrectRecall(lastFreeId, false)).toEqual({
      kind: 'home',
      line: starterDoneLine(),
    });
  });

  it('entitled learner on the last starter still goes to the next openable root', () => {
    const next = neighborOpenable(lastFreeId, 1, true);
    expect(next).toBe(rootId(firstPaid));
    expect(afterCorrectRecall(lastFreeId, true)).toEqual({
      kind: 'next',
      id: next,
      line: successLine(lastFree),
    });
  });

  it('goes home when there is no next openable root', () => {
    expect(neighborOpenable(lastAllId, 1, true)).toBeNull();
    expect(afterCorrectRecall(lastAllId, true)).toEqual({
      kind: 'home',
      line: allDoneLine(),
    });
  });

  it('names the school word on a gloss Yes and still opens the next root', () => {
    const biology = bio.words.find((w) => w.w === 'Biology')!;
    expect(
      afterCorrectRecall(bioId, false, { glossWord: 'Biology', glossDef: biology.d }),
    ).toEqual({
      kind: 'next',
      id: geoId,
      line: 'Yes — Biology. The science of living things',
    });
    expect(
      afterCorrectRecall(bioId, false, { glossWord: 'Biology', glossDef: biology.d }).line,
    ).not.toMatch(/Bio means life/);
  });

  it('names the school word the pieces build and still opens the next root', () => {
    expect(
      afterCorrectRecall(bioId, false, {
        buildWord: 'Biology',
        buildSplit: 'bio (life) + -logy (study of)',
      }),
    ).toEqual({
      kind: 'next',
      id: geoId,
      line: 'Yes — Biology. Built from bio (life) + -logy (study of).',
    });
    expect(
      afterCorrectRecall(bioId, false, {
        buildWord: 'Biology',
        buildSplit: 'bio (life) + -logy (study of)',
      }).line,
    ).not.toMatch(/Bio means life/);
  });

  it('names the school word on a which-word Yes and still opens the next root', () => {
    expect(
      afterCorrectRecall(bioId, false, {
        word: 'Biology',
        wordSplit: 'bio (life) + -logy (study of)',
      }),
    ).toEqual({
      kind: 'next',
      id: geoId,
      line: 'Yes — Biology. Built from bio (life) + -logy (study of).',
    });
    expect(
      afterCorrectRecall(bioId, false, {
        word: 'Biology',
        wordSplit: 'bio (life) + -logy (study of)',
      }).line,
    ).not.toMatch(/Bio means life/);
  });

  it('Remember which-word Yes names the school word, then Home', () => {
    expect(
      afterCorrectRecall(bioId, false, {
        entry: 'remember',
        word: 'Biology',
        wordSplit: 'bio (life) + -logy (study of)',
      }),
    ).toEqual({
      kind: 'home',
      line: 'Yes — Biology. Built from bio (life) + -logy (study of).',
    });
  });

  it('names the other piece on a part Yes and still opens the next root', () => {
    expect(
      afterCorrectRecall(bioId, false, { part: '-logy', partMean: 'study of' }),
    ).toEqual({
      kind: 'next',
      id: geoId,
      line: 'Yes — -logy means study of.',
    });
    expect(
      afterCorrectRecall(bioId, false, { part: '-logy', partMean: 'study of' }).line,
    ).not.toMatch(/Bio means life/);
  });

  it('success line is one kid-safe sentence', () => {
    expect(successLine(bio)).toBe('Yes — Bio means life.');
    expect(successLine(bio).toLowerCase()).not.toMatch(/wrong|fail|shame|stupid|nope|loser/);
    expect(starterDoneLine()).toBe(
      'You finished the free set — ask a grown-up to unlock more.',
    );
  });

  it('Remember Bio holds the meaning then Home — Geo does not open', () => {
    expect(afterCorrectRecall(bioId, false, { entry: 'remember' })).toEqual({
      kind: 'home',
      line: 'Yes — Bio means life.',
    });
    expect(afterCorrectRecall(bioId, true, { entry: 'remember' })).toEqual({
      kind: 'home',
      line: 'Yes — Bio means life.',
    });
    expect(commitCorrectAdvance(afterCorrectRecall(bioId, false, { entry: 'remember' }))).toEqual({
      kind: 'home',
    });
    expect(afterYesNextLabel({ kind: 'home', line: 'Yes — Bio means life.' }, 'remember')).toBe(
      'Home →',
    );
    expect(
      afterYesNextLabel({ kind: 'home', line: 'Yes — Geo means earth.' }, 'remember', {
        missed: true,
      }),
    ).toBe('← Remember');
    expect(
      afterYesNextLabel({ kind: 'home', line: 'Yes — Geo means earth.' }, 'remember', {
        missed: true,
      }),
    ).not.toMatch(/Home/);
    expect(afterYesNextLabel({ kind: 'next', id: geoId, line: 'Yes — Bio means life.' })).toBe(
      'Next →',
    );
  });

  it('done Daily / Learned recap opens owned roots as Remember — not teach/Geo', () => {
    expect(recapDeckEntry(true)).toBe('remember');
    expect(recapDeckEntry(false)).toBe('teach');
    expect(recapOpenForRoot('Bio', new Set([bioId]))).toEqual({
      id: bioId,
      entry: 'remember',
    });
    expect(recapOpenForRoot('Bio', new Set())).toEqual({ id: bioId, entry: 'teach' });
    expect(recapOpenForRoot('no-such-root', new Set([bioId]))).toBeNull();
    expect(recapOpenForRoot('  Bio  ', new Set([bioId]))?.entry).toBe('remember');
  });

  it('catalog / index id taps use the same Remember / teach split', () => {
    expect(recapOpenForId(bioId, new Set([bioId]))).toEqual({ id: bioId, entry: 'remember' });
    expect(recapOpenForId(bioId, new Set())).toEqual({ id: bioId, entry: 'teach' });
    expect(recapOpenForId(geoId, new Set([bioId]))).toEqual({ id: geoId, entry: 'teach' });
    expect(recapOpenForId('no-such-root', new Set([bioId]))).toBeNull();
  });

  it('a school-word find tap opens Find — not Remember quiz / Bio → Geo', () => {
    expect(browseOpenForId(bioId, new Set([bioId]), 'Biology')).toEqual({
      id: bioId,
      entry: 'find',
      focusWord: 'Biology',
    });
    expect(browseOpenForId(bioId, new Set(), 'biology')).toEqual({
      id: bioId,
      entry: 'find',
      focusWord: 'biology',
    });
    expect(browseOpenForId(bioId, new Set([bioId]))).toEqual({ id: bioId, entry: 'remember' });
    expect(browseOpenForId(bioId, new Set([bioId]), 'life')).toEqual({
      id: bioId,
      entry: 'remember',
    });
    expect(browseOpenForId(bioId, new Set([bioId]), 'Photograph')).toEqual({
      id: bioId,
      entry: 'remember',
    });
    expect(afterCorrectRecall(bioId, false, { entry: 'find' })).toEqual({
      kind: 'home',
      line: 'Yes — Bio means life.',
    });
    expect(afterCorrectRecall(bioId, true, { entry: 'find' })).toEqual({
      kind: 'home',
      line: 'Yes — Bio means life.',
    });
    expect(
      afterCorrectRecall(bioId, false, {
        entry: 'find',
        findWord: 'Biology',
        findDef: bio.words.find((w) => w.w === 'Biology')!.d,
      }).line,
    ).toMatch(/^Yes — Biology\./);
    expect(
      afterCorrectRecall(bioId, false, {
        entry: 'find',
        findWord: 'Biology',
        findDef: bio.words.find((w) => w.w === 'Biology')!.d,
      }).line,
    ).not.toMatch(/Bio means life/);
    expect(afterYesNextLabel({ kind: 'home', line: 'Yes — Bio means life.' }, 'find')).toBe(
      '← Find',
    );
    expect(
      afterHearNextTap({ nextPlay: false, hearFinished: false, entry: 'find', won: false }),
    ).toEqual({ showRush: false, showNextRoot: false });
    expect(isFindEntry('find')).toBe(true);
    expect(isFindEntry('remember')).toBe(false);
    expect(isRecallEntry('find')).toBe(false);
    expect(
      showExampleWords({
        recall: null,
        currentRootId: bioId,
        entry: 'find',
        correctAdvance: null,
      }),
    ).toBe(true);
    expect(deckEntryForOpen({ entry: 'find' })).toBe('find');
  });

  it('a result chip that names a school word opens that word, then Home', () => {
    const biology = bio.words.find((w) => w.w === 'Biology');
    if (!biology) throw new Error('fixture: Biology');
    expect(askedChipOpen(bioId, new Set([bioId]), 'Biology')).toEqual({
      id: bioId,
      entry: 'asked',
      focusWord: 'Biology',
    });
    expect(askedChipOpen(bioId, new Set(), '  biography ')).toEqual({
      id: bioId,
      entry: 'asked',
      focusWord: 'biography',
    });
    expect(askedChipOpen(bioId, new Set([bioId]), 'Bio')).toEqual({
      id: bioId,
      entry: 'remember',
    });
    expect(askedChipOpen(bioId, new Set(), 'bio')).toEqual({ id: bioId, entry: 'teach' });
    expect(askedChipOpen(bioId, new Set([bioId]), '-logy')).toEqual({
      id: bioId,
      entry: 'remember',
    });
    expect(askedChipOpen(bioId, new Set([bioId]))).toEqual({ id: bioId, entry: 'remember' });
    expect(askedChipOpen('no-such-root', new Set(), 'Biology')).toBeNull();
    expect(
      afterCorrectRecall(bioId, false, {
        entry: 'asked',
        findWord: 'Biology',
        findDef: biology.d,
      }).line,
    ).toMatch(/^Yes — Biology\./);
    expect(
      afterCorrectRecall(bioId, false, {
        entry: 'asked',
        findWord: 'Biology',
        findDef: biology.d,
      }).line,
    ).not.toMatch(/Bio means life/);
    expect(afterYesNextLabel({ kind: 'home', line: 'Yes — Biology.' }, 'asked')).toBe('Home →');
    expect(afterYesNextLabel({ kind: 'home', line: 'Yes — Biology.' }, 'find')).toBe('← Find');
    expect(
      afterHearNextTap({ nextPlay: false, hearFinished: false, entry: 'asked', won: false }),
    ).toEqual({ showRush: false, showNextRoot: false });
    expect(isFindEntry('asked')).toBe(false);
    expect(isSchoolWordEntry('asked')).toBe(true);
    expect(isSchoolWordEntry('find')).toBe(true);
    expect(isRecallEntry('asked')).toBe(false);
    expect(deckEntryForOpen({ entry: 'asked' })).toBe('asked');
    const wordOpen = askedChipOpen(bioId, new Set([bioId]), 'Biology');
    expect(resultChipAria(wordOpen, 'Remember Bio')).toBe('Open Biology');
    expect(resultChipAria(wordOpen, 'Remember Bio', { missed: true })).toBe('Missed Biology');
    expect(resultChipAria(askedChipOpen(bioId, new Set([bioId]), 'Bio'), 'Remember Bio')).toBe(
      'Remember Bio',
    );
    expect(
      showExampleWords({
        recall: null,
        currentRootId: bioId,
        entry: 'asked',
        correctAdvance: null,
      }),
    ).toBe(true);
    for (const root of ROOTS) {
      const id = rootId(root);
      expect(askedChipOpen(id, new Set([id]), root.root)?.entry).toBe('remember');
      for (const word of root.words) {
        if (word.w.replace(/\s+/g, ' ').trim().toLowerCase() === root.root.toLowerCase()) continue;
        expect(askedChipOpen(id, new Set([id]), word.w)?.entry).toBe('asked');
      }
    }
  });
});

describe('Remember one-beat: hold meaning, Home — not Geo', () => {
  it('opens as remember, quizzes, then Done is Home', () => {
    expect(deckEntryForOpen({ entry: 'remember' })).toBe('remember');
    expect(isRecallEntry('remember')).toBe(true);
    expect(isRecallEntry('recall')).toBe(true);
    expect(isRecallEntry('teach')).toBe(false);
    expect(
      showExampleWords({
        recall: null,
        currentRootId: bioId,
        entry: 'remember',
        correctAdvance: null,
      }),
    ).toBe(false);

    const path = lessonAfterCorrect(bioId, false, 'remember');
    expect(path.dest).toEqual({ kind: 'home', line: 'Yes — Bio means life.' });
    expect(path.duringYes.winLine).toBe('Yes — Bio means life.');
    expect(path.duringYes.showExamples).toBe(false);
    expect(path.afterClip).toEqual({
      currentRootId: bioId,
      winLine: 'Yes — Bio means life.',
      showExamples: false,
      nextReady: true,
      nextLabel: 'Home →',
    });
    expect(path.afterBeat).toEqual({
      action: 'home',
      currentRootId: null,
      entry: 'teach',
      showExamples: false,
    });
    expect(commitCorrectAdvance(path.dest)).toEqual({ kind: 'home' });
  });

  it('Remember miss names the meaning then Home — not a Try-again dump', () => {
    expect(rememberMissLine('Geo', 'earth')).toBe('Nope — Geo means earth.');
    expect(rememberMissLine('  Chron  ', '  time ')).toBe('Nope — Chron means time.');
    expect(rememberMissLine('', 'time')).toBe("Nope — that's okay.");
    expect(rememberMissLine('Geo', 'earth').toLowerCase()).not.toMatch(
      /try again|you've got this|shame|stupid|fail|loser/,
    );
  });

  it('Remember visit after a Rush miss is honest — not You already own', () => {
    expect(rememberLeadLine('Geo')).toBe(
      'You already own Geo. Tap what it means — or which word it builds. Then Home.',
    );
    expect(rememberLeadLine('Geo', { missed: true })).toBe(
      'You missed Geo in Rush. Tap what it means — then Home.',
    );
    expect(rememberLeadLine('  Chron  ', { missed: true })).toBe(
      'You missed Chron in Rush. Tap what it means — then Home.',
    );
    expect(rememberLeadLine('Geo', { missed: true })).not.toMatch(/You already own|builds/);
    expect(rememberHintLine('Geo')).toBe('Remember Geo — one tap. No shame if you miss.');
    expect(rememberHintLine('Geo', { missed: true })).toBe(
      'Remember Geo — you missed this in Rush.',
    );
    expect(rememberHintLine('Geo', { missed: true })).not.toMatch(/No shame|already own/);
  });

  it('hides Next and Rush so Remember cannot dump onto Geo', () => {
    expect(
      afterHearNextTap({ nextPlay: false, hearFinished: false, entry: 'remember', won: false }),
    ).toEqual({ showRush: false, showNextRoot: false });
    expect(
      afterHearNextTap({ nextPlay: true, hearFinished: false, entry: 'remember', won: false }),
    ).toEqual({ showRush: false, showNextRoot: false });
  });

  it('does not change the Yes Bio → Next Geo lesson loop', () => {
    const path = lessonAfterCorrect(bioId, false);
    expect(path.afterBeat).toEqual({
      action: 'open',
      currentRootId: geoId,
      entry: 'recall',
      showExamples: false,
    });
    expect(path.afterClip.nextLabel).toBe('Next →');
  });
});

describe('Craig path: correct Bio → Geo, recall not nulled into examples', () => {
  it('shows one Yes line, then opens Geo in recall — never the examples screen', () => {
    const path = lessonAfterCorrect(bioId, false);
    expect(path.dest).toEqual({
      kind: 'next',
      id: geoId,
      line: 'Yes — Bio means life.',
    });
    expect(path.duringYes.winLine).toBe('Yes — Bio means life.');
    expect(path.duringYes.showExamples).toBe(false);
    expect(path.afterClip).toEqual({
      currentRootId: bioId,
      winLine: 'Yes — Bio means life.',
      showExamples: false,
      nextReady: true,
      nextLabel: 'Next →',
    });
    expect(path.afterBeat).toEqual({
      action: 'open',
      currentRootId: geoId,
      entry: 'recall',
      showExamples: false,
    });
    expect(commitCorrectAdvance(path.dest)).toEqual({
      kind: 'open',
      id: geoId,
      entry: 'recall',
    });
    expect(entryAfterSuccess(path.dest)).toBe('recall');
  });

  it('the live #18 reset (null recall + teach entry) is the examples screen Craig saw', () => {
    expect(
      showExampleWords({
        recall: null,
        currentRootId: geoId,
        entry: 'teach',
        correctAdvance: null,
      }),
    ).toBe(true);
    expect(
      showExampleWords({
        recall: null,
        currentRootId: bioId,
        entry: 'teach',
        correctAdvance: null,
      }),
    ).toBe(true);
    expect(deckEntryForOpen()).toBe('teach');
    expect(deckEntryForOpen({ entry: 'recall' })).toBe('recall');
  });

  it('a remount mid-Yes does not null recall into examples', () => {
    const dest = afterCorrectRecall(bioId, false);
    const remounted = {
      recall: null,
      currentRootId: bioId,
      entry: 'teach' as const,
      correctAdvance: { fromId: bioId, dest },
    };
    expect(showExampleWords(remounted)).toBe(false);
    expect(winLineOnCard(remounted)).toBe('Yes — Bio means life.');
    expect(allowManualStep(remounted.correctAdvance)).toBe(false);
    expect(allowManualStep(null)).toBe(true);
  });

  it('wrong answers never produce an advance dest — they stay on this card', () => {
    expect(allowManualStep(null)).toBe(true);
    expect(
      showExampleWords({
        recall: { win: null, rootId: bioId },
        currentRootId: bioId,
        entry: 'teach',
        correctAdvance: null,
      }),
    ).toBe(false);
  });

  it('last starter still goes home after the Yes line — no examples flash', () => {
    const path = lessonAfterCorrect(lastFreeId, false);
    expect(path.dest.kind).toBe('home');
    expect(path.duringYes.showExamples).toBe(false);
    expect(path.afterClip.currentRootId).toBe(lastFreeId);
    expect(path.afterClip.nextReady).toBe(true);
    expect(path.afterClip.nextLabel).toBe('Done →');
    expect(path.afterBeat.action).toBe('home');
    expect(commitCorrectAdvance(path.dest)).toEqual({ kind: 'home' });
  });

  it('next tap still reaches the next root in recall mode when a Yes clip plays', () => {
    const path = lessonAfterCorrect(bioId, false);
    expect(successBeatMs(true)).toBe(SUCCESS_BEAT_WITH_CLIP_MS);
    expect(successBeatMs(false)).toBe(SUCCESS_BEAT_MS);
    expect(SUCCESS_BEAT_WITH_CLIP_MS).toBeGreaterThan(SUCCESS_BEAT_MS);
    expect(SUCCESS_BEAT_WITH_CLIP_MS).toBeLessThanOrEqual(2500);
    expect(path.afterClip.currentRootId).toBe(bioId);
    expect(path.afterClip.winLine).toBe('Yes — Bio means life.');
    expect(path.afterClip.nextReady).toBe(true);
    expect(path.afterBeat).toEqual({
      action: 'open',
      currentRootId: geoId,
      entry: 'recall',
      showExamples: false,
    });
    expect(commitCorrectAdvance(path.dest)).toEqual({
      kind: 'open',
      id: geoId,
      entry: 'recall',
    });
  });

  it('on-card say stays BY-oh / JEE-oh / FOH-toh', () => {
    expect(bio.say).toBe('BY-oh');
    expect(geo.say).toBe('JEE-oh');
    expect(photo.say).toBe('FOH-toh');
  });

  it('lengthens the Yes beat to the playing clip so a 3-beat Hear is not cut off', () => {
    expect(successBeatMs(true, 4200)).toBe(4200);
    expect(successBeatMs(true, 1900)).toBe(1900);
    expect(successBeatMs(true, 400)).toBe(SUCCESS_BEAT_MS);
    expect(successBeatMs(true, null)).toBe(SUCCESS_BEAT_WITH_CLIP_MS);
    expect(successBeatMs(false, 4200)).toBe(4200);
  });

  it('does not open Geo while Bio Hear/Yes is still playing past the old 2.2s beat', () => {
    expect(
      decideCorrectAdvance({
        elapsedMs: 0,
        hasYesClip: true,
        playing: true,
        remainingMs: 4200,
        playbackEnded: false,
      }),
    ).toEqual({ action: 'wait', ms: 4200 });

    expect(
      decideCorrectAdvance({
        elapsedMs: 2200,
        hasYesClip: true,
        playing: true,
        remainingMs: 2000,
        playbackEnded: false,
      }),
    ).toEqual({ action: 'wait', ms: 2000 });

    expect(
      decideCorrectAdvance({
        elapsedMs: 4200,
        hasYesClip: true,
        playing: false,
        remainingMs: 0,
        playbackEnded: true,
      }),
    ).toEqual({ action: 'fire' });
  });

  it('keeps the 900ms read beat when the clip is already done', () => {
    expect(
      decideCorrectAdvance({
        elapsedMs: 400,
        hasYesClip: true,
        playing: false,
        remainingMs: 0,
        playbackEnded: true,
      }),
    ).toEqual({ action: 'wait', ms: SUCCESS_BEAT_MS - 400 });

    expect(
      decideCorrectAdvance({
        elapsedMs: SUCCESS_BEAT_MS,
        hasYesClip: false,
        playing: false,
        remainingMs: null,
        playbackEnded: true,
      }),
    ).toEqual({ action: 'fire' });
  });

  it('uses the 2.2s fallback only when a Yes clip is listed and duration is unknown', () => {
    expect(
      decideCorrectAdvance({
        elapsedMs: 0,
        hasYesClip: true,
        playing: false,
        remainingMs: null,
        playbackEnded: false,
      }),
    ).toEqual({ action: 'wait', ms: SUCCESS_BEAT_WITH_CLIP_MS });

    expect(
      decideCorrectAdvance({
        elapsedMs: SUCCESS_BEAT_WITH_CLIP_MS,
        hasYesClip: true,
        playing: false,
        remainingMs: null,
        playbackEnded: false,
      }),
    ).toEqual({ action: 'fire' });
  });
});

describe('waitOutCorrectAdvance: Bio audio must finish before Geo can open', () => {
  async function flush(): Promise<void> {
    await Promise.resolve();
    await Promise.resolve();
  }

  it('does not fire while Bio is still playing after 2.2s; fires only after ended', async () => {
    let now = 0;
    let playing = true;
    let remaining: number | null = 4200;
    let resolveEnded: (() => void) | undefined;
    const ended = new Promise<void>((resolve) => {
      resolveEnded = resolve;
    });
    const pendingSleeps: Array<{ ms: number; resolve: () => void }> = [];

    let result: 'fire' | 'cancel' | null = null;
    void waitOutCorrectAdvance(
      { hasYesClip: true, startedAt: 0 },
      {
        now: () => now,
        sleep: (ms) =>
          new Promise<void>((resolve) => {
            pendingSleeps.push({ ms, resolve });
          }),
        isPlaying: () => playing,
        remainingMs: () => remaining,
        whenEnded: () => ended,
        cancelled: () => false,
      },
    ).then((value) => {
      result = value;
    });

    await flush();
    expect(result).toBeNull();
    expect(pendingSleeps[0]?.ms).toBe(4200);

    // Old 2.2s Yes beat would have opened Geo here — Bio Hear is still going.
    now = 2200;
    remaining = 2000;
    expect(result).toBeNull();

    now = 4200;
    remaining = 0;
    playing = false;
    resolveEnded?.();
    pendingSleeps[0]?.resolve();
    await flush();
    expect(result).toBe('fire');
  });

  it('after the wait, the next tap still opens Geo in recall — #19 loop is intact', async () => {
    const path = lessonAfterCorrect(bioId, false);
    expect(path.afterClip.currentRootId).toBe(bioId);
    expect(path.afterClip.winLine).toBe('Yes — Bio means life.');
    expect(path.afterClip.nextReady).toBe(true);
    expect(path.afterBeat.action).toBe('open');
    if (path.afterBeat.action !== 'open') throw new Error('expected open');
    expect(path.afterBeat.currentRootId).toBe(geoId);
    expect(path.afterBeat.entry).toBe('recall');
    expect(path.afterBeat.showExamples).toBe(false);
    expect(commitCorrectAdvance(path.dest)).toEqual({
      kind: 'open',
      id: geoId,
      entry: 'recall',
    });
  });
});

describe('after Yes clip: hold the win line until next is tapped', () => {
  function yesHoldView(fromId: typeof bioId, dest = afterCorrectRecall(fromId, false)) {
    return {
      recall: { win: dest.line, rootId: fromId },
      currentRootId: fromId,
      entry: 'teach' as const,
      correctAdvance: { fromId, dest },
    };
  }

  it('keeps the Yes win line after the clip — card is not blank', () => {
    const view = yesHoldView(bioId);
    const during = holdYesAfterClip(view, true);
    expect(during.winLine).toBe('Yes — Bio means life.');
    expect(during.blank).toBe(false);
    expect(during.nextReady).toBe(false);

    const after = holdYesAfterClip(view, false);
    expect(after.winLine).toBe('Yes — Bio means life.');
    expect(after.blank).toBe(false);
    expect(after.nextReady).toBe(true);
    expect(clipListening(false, null, true).yesNow).toBe(false);
    expect(clipListening(false, null, true).beats).toBeNull();
  });

  it('does not invent a three-beat Yes recap after the clip', () => {
    const after = clipListening(false, null, true);
    expect(after.line).toBeNull();
    expect(after.beats).toBeNull();
    expect(after.yesNow).toBe(false);
    expect(hearBeatChips(hearBeatLabels('Bio', 'BY-oh'), 0)).toHaveLength(3);
  });

  it('next tap opens Geo / Photo / Aqua on that path — not on clip end', () => {
    const hops = [
      [bioId, geoId, 'Yes — Bio means life.'],
      [geoId, photoId, 'Yes — Geo means earth.'],
      [photoId, aquaId, 'Yes — Photo means light.'],
    ] as const;

    for (const [from, to, line] of hops) {
      const path = lessonAfterCorrect(from, false);
      expect(path.afterClip.currentRootId).toBe(from);
      expect(path.afterClip.winLine).toBe(line);
      expect(path.afterClip.showExamples).toBe(false);
      expect(path.afterClip.nextReady).toBe(true);
      expect(path.afterClip.nextLabel).toBe('Next →');
      expect(path.afterBeat).toEqual({
        action: 'open',
        currentRootId: to,
        entry: 'recall',
        showExamples: false,
      });
      expect(commitCorrectAdvance(path.dest)).toEqual({
        kind: 'open',
        id: to,
        entry: 'recall',
      });
      expect(afterYesNextLabel(path.dest)).toBe('Next →');
    }
  });

  it('the old auto-open is the blank card — dest swapped in, win line gone', () => {
    const snapped = {
      recall: { win: null, rootId: geoId },
      currentRootId: geoId,
      entry: 'recall' as const,
      correctAdvance: null,
    };
    const hold = holdYesAfterClip(snapped, false);
    expect(hold.winLine).toBeNull();
    expect(hold.blank).toBe(true);
    expect(hold.nextReady).toBe(false);
  });

  it('closes the next tap while Listening… and re-enables it after the clip', () => {
    const dest = afterCorrectRecall(bioId, false);
    const advance = { fromId: bioId, dest };
    expect(allowWinNextTap(advance, true)).toBe(false);
    expect(allowWinNextTap(advance, false)).toBe(true);
    expect(allowWinNextTap(null, false)).toBe(false);
    expect(clipListening(true, null, true).disableNextRoot).toBe(true);
    expect(clipListening(false, null, true).disableNextRoot).toBe(false);
    expect(allowNextRootTap(advance, false)).toBe(false);
  });
});

describe('after Hear clip: hold spoken-sound + meaning until next tap', () => {
  function hearHold(root: typeof photo, extra: Partial<Parameters<typeof holdHearAfterClip>[0]> = {}) {
    return holdHearAfterClip({
      hearFinished: true,
      listening: false,
      won: false,
      say: root.say,
      mean: root.mean,
      ...extra,
    });
  }

  it('keeps spoken-sound + meaning after Photo / Aqua / Geo Hear — card is not blank', () => {
    const photoHold = hearHold(photo);
    expect(photoHold.line).toBe('foe toh · light');
    expect(photoHold.blank).toBe(false);
    expect(photoHold.beats).toBeNull();
    expect(photoHold.knowThisReady).toBe(true);
    expect(photoHold.line).not.toContain('FOH-toh');
    expect(photoHold.line).not.toContain('P. H. O. T. O.');

    const aquaHold = hearHold(aqua);
    expect(aquaHold.line).toBe('ah kwuh · water');
    expect(aquaHold.blank).toBe(false);
    expect(aquaHold.knowThisReady).toBe(true);

    const geoHold = hearHold(geo);
    expect(geoHold.line).toBe('jee oh · earth');
    expect(geoHold.blank).toBe(false);
    expect(geoHold.line).not.toContain('JEE-oh');

    const bioHold = hearHold(bio);
    expect(bioHold.line).toBe('bye oh · life');
    expect(bioHold.blank).toBe(false);
  });

  it('does not invent a three-beat Hear recap after the clip', () => {
    const after = hearHold(photo);
    expect(after.beats).toBeNull();
    expect(after.line).toBe('foe toh · light');
    expect(clipListening(false).line).toBeNull();
    expect(clipListening(false).beats).toBeNull();
    expect(hearBeatChips(hearBeatLabels('Photo', 'FOH-toh'), 2)).toHaveLength(3);
    expect(hearHoldLine('FOH-toh', 'light')).not.toMatch(/Photo|P\. H\. O/);
  });

  it('closes I-know-this while Listening… and re-enables it after Hear', () => {
    const during = hearHold(photo, { hearFinished: false, listening: true });
    expect(during.line).toBeNull();
    expect(during.knowThisReady).toBe(false);
    expect(clipListening(true).disableKnowThis).toBe(true);
    expect(clipListening(true).disableNextRoot).toBe(true);

    const after = hearHold(photo);
    expect(after.knowThisReady).toBe(true);
    expect(clipListening(false).disableKnowThis).toBe(false);
    expect(clipListening(false).disableNextRoot).toBe(false);
  });

  it('hides the Hear hold once Yes wins — Next stays the one tap', () => {
    const won = hearHold(photo, { won: true });
    expect(won.line).toBeNull();
    expect(won.knowThisReady).toBe(false);
    expect(won.blank).toBe(false);
  });

  it('a meaning question keeps the sound and drops the answer', () => {
    const base = {
      hearFinished: true,
      listening: false,
      won: false,
      say: photo.say,
      mean: photo.mean,
    };
    expect(hearHoldWhileAsking({ ...base, askingMean: false }).line).toBe('foe toh · light');
    expect(hearHoldWhileAsking({ ...base, askingMean: true }).line).toBe('foe toh');
    expect(hearHoldWhileAsking({ ...base, askingMean: true }).line).not.toContain('light');
    expect(hearHoldWhileAsking({ ...base, askingMean: true }).line).not.toMatch(/ · /);

    const bioAsk = hearHoldWhileAsking({
      hearFinished: true,
      listening: false,
      won: false,
      say: bio.say,
      mean: bio.mean,
      askingMean: true,
    });
    expect(bioAsk.line).toBe('bye oh');
    expect(bioAsk.line).not.toContain('life');

    expect(
      hearHoldWhileAsking({ ...base, askingMean: true, hearFinished: false }).line,
    ).toBeNull();
    expect(hearHoldWhileAsking({ ...base, askingMean: true, won: true }).line).toBeNull();
    // While the clip plays, Deck shows Listening… and does not render this line.
    expect(hearHoldWhileAsking({ ...base, askingMean: true, listening: true }).line).toBe('foe toh');
    expect(
      hearHoldWhileAsking({ ...base, askingMean: true, say: '', mean: 'light' }).line,
    ).toBeNull();
  });

  it('a which-word question drops the meaning when that word is the tile', () => {
    const equ = {
      hearFinished: true,
      listening: false,
      won: false,
      say: 'EK-wuh',
      mean: 'equal',
    };
    const equal = hearHoldWhileAsking({
      ...equ,
      askingMean: hearHoldHidesMean({ kind: 'word', mean: 'equal', answer: 'Equal' }),
    });
    expect(hearHoldHidesMean({ kind: 'word', mean: 'equal', answer: 'Equal' })).toBe(true);
    expect(equal.line).toBe('eck wuh');
    expect(equal.line).not.toMatch(/equal/i);

    const equator = hearHoldWhileAsking({
      ...equ,
      askingMean: hearHoldHidesMean({ kind: 'word', mean: 'equal', answer: 'Equator' }),
    });
    expect(hearHoldHidesMean({ kind: 'word', mean: 'equal', answer: 'Equator' })).toBe(false);
    expect(equator.line).toBe('eck wuh · equal');

    expect(hearHoldHidesMean({ finding: true, kind: 'mean', mean: 'life', answer: 'life' })).toBe(
      false,
    );
    expect(hearHoldHidesMean({ kind: 'gloss', mean: 'life', answer: 'Biology' })).toBe(false);
  });

  it('a school-word question drops a meaning that sits in the gloss', () => {
    const biography = bio.words.find((w) => w.w === 'Biography')!;
    const biology = bio.words.find((w) => w.w === 'Biology')!;
    const lifeStory = biography.d.split('—')[0]?.trim() ?? biography.d;
    const living = biology.d.split('—')[0]?.trim() ?? biology.d;
    const leaked = hearHoldWhileAsking({
      hearFinished: true,
      listening: false,
      won: false,
      say: bio.say,
      mean: bio.mean,
      askingMean: hearHoldHidesMean({ kind: 'gloss', mean: bio.mean, answer: lifeStory }),
      answer: lifeStory,
    });
    expect(leaked.line).toBe('bye oh');
    expect(leaked.line).not.toContain('life');
    const kept = hearHoldWhileAsking({
      hearFinished: true,
      listening: false,
      won: false,
      say: bio.say,
      mean: bio.mean,
      askingMean: hearHoldHidesMean({ kind: 'gloss', mean: bio.mean, answer: living }),
      answer: living,
    });
    expect(kept.line).toBe('bye oh · life');

    const sun = photo.words.find((w) => w.w === 'Photosynthesis')!;
    const sunlight = sun.d.split('—')[0]?.trim() ?? sun.d;
    const tucked = hearHoldWhileAsking({
      hearFinished: true,
      listening: false,
      won: false,
      say: photo.say,
      mean: photo.mean,
      askingMean: hearHoldHidesMean({ kind: 'gloss', mean: photo.mean, answer: sunlight }),
      answer: sunlight,
    });
    expect(sunlight.toLowerCase()).toContain('sunlight');
    expect(tucked.line).toBe('foe toh');
    expect(tucked.line).not.toContain('light');
  });

  it('drops a spoken sound that is the tile', () => {
    const air = hearHoldWhileAsking({
      hearFinished: true,
      listening: false,
      won: false,
      say: 'AIR-oh',
      mean: 'air',
      askingMean: true,
      answer: 'air',
    });
    expect(air.line).toBeNull();

    const pyre = hearHoldWhileAsking({
      hearFinished: true,
      listening: false,
      won: false,
      say: 'PYRE',
      mean: 'fire',
      askingMean: false,
      answer: 'Pyre',
    });
    expect(pyre.line).toBe('fire');
    expect(pyre.line).not.toMatch(/pyre/i);

    expect(rememberLeadLine('Fort', { missed: true, askedKind: 'word', answer: 'Fort' })).toBe(
      'You missed this root in Rush. Tap which word it builds — then Home.',
    );
    expect(rememberHintLine('Fort', { missed: true, askedKind: 'word', answer: 'Fort' })).toBe(
      'Remember — tap the word you missed.',
    );
    expect(rememberLeadLine('Bio', { missed: true, askedKind: 'word', answer: 'Biology' })).toBe(
      'You missed Bio in Rush. Tap which word it builds — then Home.',
    );
  });

  it('drops the leftover root Hear line on a piece, pieces, or school-word question', () => {
    const aqua = {
      hearFinished: true,
      listening: false,
      won: false,
      say: 'AH-kwuh',
      mean: 'water',
      askingMean: false,
    };
    expect(hearHoldWhileAsking(aqua).line).toBe('ah kwuh · water');
    expect(hearHoldWhileAsking({ ...aqua, askingOther: true }).line).toBeNull();
    expect(hearHoldWhileAsking({ ...aqua, askingMean: true }).line).toBe('ah kwuh');
  });

  it('I-know-this then continues Geo → Photo → Aqua — no Rush dump', () => {
    const hops = [
      [geo, photo, 'jee oh · earth', 'Yes — Geo means earth.'],
      [photo, aqua, 'foe toh · light', 'Yes — Photo means light.'],
    ] as const;

    for (const [from, to, hold, yes] of hops) {
      const fromId = rootId(from);
      const toId = rootId(to);
      const afterHear = hearHold(from);
      expect(afterHear.line).toBe(hold);
      expect(afterHear.knowThisReady).toBe(true);
      expect(
        afterHearNextTap({ nextPlay: true, hearFinished: true, entry: 'teach', won: false }),
      ).toEqual({ showRush: false, showNextRoot: false });

      const path = lessonAfterCorrect(fromId, false);
      expect(path.afterClip.currentRootId).toBe(fromId);
      expect(path.afterClip.winLine).toBe(yes);
      expect(path.afterClip.nextReady).toBe(true);
      expect(path.afterBeat).toEqual({
        action: 'open',
        currentRootId: toId,
        entry: 'recall',
        showExamples: false,
      });
    }
  });
});

describe('afterHearNextTap: one next tap, no Rush/Daily dump', () => {
  it('keeps Next on first-run teach until Hear finishes', () => {
    expect(
      afterHearNextTap({ nextPlay: true, hearFinished: false, entry: 'teach', won: false }),
    ).toEqual({ showRush: false, showNextRoot: true });
  });

  it('after Hear finishes on teach, only I know this remains — no Next or Rush', () => {
    expect(
      afterHearNextTap({ nextPlay: true, hearFinished: true, entry: 'teach', won: false }),
    ).toEqual({ showRush: false, showNextRoot: false });
  });

  it('after Hear/Yes opens the next root in recall, quiz is the one tap', () => {
    expect(
      afterHearNextTap({ nextPlay: true, hearFinished: false, entry: 'recall', won: false }),
    ).toEqual({ showRush: false, showNextRoot: false });
  });

  it('returning dashboard still offers Next and Rush', () => {
    expect(
      afterHearNextTap({ nextPlay: false, hearFinished: true, entry: 'teach', won: false }),
    ).toEqual({ showRush: true, showNextRoot: true });
    expect(
      afterHearNextTap({ nextPlay: false, hearFinished: false, entry: 'recall', won: false }),
    ).toEqual({ showRush: true, showNextRoot: true });
  });

  it('hides Next during the Yes beat even before the clip ends', () => {
    expect(
      afterHearNextTap({ nextPlay: true, hearFinished: false, entry: 'teach', won: true }),
    ).toEqual({ showRush: false, showNextRoot: false });
  });
});

describe('clipListening: visible wait, next-root closed while playing', () => {
  it('shows Listening… and disables I know this / next while a clip plays', () => {
    expect(clipListening(true)).toEqual({
      line: LISTENING_LINE,
      hearActive: true,
      disableKnowThis: true,
      disableNextRoot: true,
      beats: null,
      yesNow: false,
    });
    expect(LISTENING_LINE).toBe('Listening…');
    expect(LISTENING_LINE).not.toMatch(/while (Hear|Yes|you listen)/i);
    expect(LISTENING_LINE).not.toMatch(/starts during/i);
  });

  it('re-enables I know this / next when the clip ends', () => {
    expect(clipListening(false)).toEqual({
      line: null,
      hearActive: false,
      disableKnowThis: false,
      disableNextRoot: false,
      beats: null,
      yesNow: false,
    });
  });

  it('keeps Next visible on first-run teach while Hear is still playing — disable is separate from #33 hide', () => {
    expect(
      afterHearNextTap({ nextPlay: true, hearFinished: false, entry: 'teach', won: false }),
    ).toEqual({ showRush: false, showNextRoot: true });
    expect(clipListening(true).disableNextRoot).toBe(true);
  });

  it('blocks next-root taps while listening, and during the Yes beat', () => {
    expect(allowNextRootTap(null, true)).toBe(false);
    expect(allowNextRootTap(null, false)).toBe(true);
    expect(
      allowNextRootTap({ fromId: bioId, dest: afterCorrectRecall(bioId, false) }, false),
    ).toBe(false);
  });

  it('shows a moving Hear beat highlight; Yes stays Listening… without three beats', () => {
    const labels = hearBeatLabels('Bio', 'BY-oh');
    const splits = HEAR_BEAT_SPLITS.bio!;
    const at = (t: number) =>
      clipListening(true, hearBeatChips(labels, hearBeatIndex(t, splits)));

    expect(at(0).beats?.map((b) => [b.kind, b.active])).toEqual([
      ['name', true],
      ['sound', false],
      ['letters', false],
    ]);
    expect(at(1.241).beats?.find((b) => b.active)?.kind).toBe('sound');
    expect(at(2.563).beats?.find((b) => b.active)?.kind).toBe('letters');
    expect(at(1.241).line).toBe(LISTENING_LINE);
    expect(at(1.241).disableKnowThis).toBe(true);
    expect(at(1.241).disableNextRoot).toBe(true);

    expect(clipListening(true).beats).toBeNull();
    expect(clipListening(true, null).beats).toBeNull();
    expect(clipListening(true).yesNow).toBe(false);
    expect(clipListening(true, hearBeatChips(labels, 0)).yesNow).toBe(false);
  });

  it('highlights the Yes win line as one beat while Listening — no three-beat row', () => {
    const labels = hearBeatLabels('Bio', 'BY-oh');
    const hearChips = hearBeatChips(labels, 0);
    const yes = clipListening(true, null, true);

    expect(yes.line).toBe(LISTENING_LINE);
    expect(yes.yesNow).toBe(true);
    expect(yes.beats).toBeNull();
    expect(yes.hearActive).toBe(true);
    expect(yes.disableKnowThis).toBe(true);
    expect(yes.disableNextRoot).toBe(true);

    // Even if Hear chips leak in, Yes stays one beat — never a fake 3-row.
    expect(clipListening(true, hearChips, true).beats).toBeNull();
    expect(clipListening(true, hearChips, true).yesNow).toBe(true);
    expect(hearChips).toHaveLength(3);

    // Clip end drops the highlight; win line stays; next tap opens Geo.
    expect(clipListening(false, null, true).yesNow).toBe(false);
    expect(clipListening(false, null, true).line).toBeNull();
    const path = lessonAfterCorrect(bioId, false);
    expect(path.duringYes.winLine).toBe('Yes — Bio means life.');
    expect(path.afterClip.winLine).toBe('Yes — Bio means life.');
    expect(path.afterClip.currentRootId).toBe(bioId);
    expect(path.afterClip.nextReady).toBe(true);
    expect(path.afterBeat).toEqual({
      action: 'open',
      currentRootId: geoId,
      entry: 'recall',
      showExamples: false,
    });
    expect(commitCorrectAdvance(path.dest)).toEqual({
      kind: 'open',
      id: geoId,
      entry: 'recall',
    });
  });
});
