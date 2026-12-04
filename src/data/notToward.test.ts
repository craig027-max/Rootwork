import { describe, expect, it } from 'vitest';
import { glossSaysMean } from '../core/distractors';
import {
  INTRO_CONTINUE_LABEL,
  introContainsAnswer,
  originLanguage,
  rootAnswerLesson,
  rootIntroCopy,
  wordAnswerLesson,
  wordIntroCopy,
} from '../core/cardIntro';
import { quizGloss } from '../core/wordDef';
import { HEAR_BEAT_PAUSE, speakablePronunciation, utteranceText, yesUtteranceText } from '../core/speak';
import { buildIndexBrowseSections, indexMatchCount } from '../ui/deck/indexSearch';
import { ROOTS, isRootFree, rootId } from './roots';

/**
 * Not & Toward — a locked Starter set for high-frequency affixes.
 * Negation prefixes share the meaning not; direction and suffix cards stay distinct.
 * In- ships only the "not" sense — into stays a note, not a second card.
 * An- and In- keep the hyphen so Rush prompts that say "meaning" do not spell the chip.
 * Trans, Sub, Pre, Re, and Dis already sit earlier in the catalog.
 * Over means too much (Hyper already owns over); Under means below (Sub owns under).
 */
const NOT_TOWARD = [
  'An-',
  'Ab',
  'Ad',
  'De',
  'Ex',
  'In-',
  'Un',
  'Non',
  'Pro',
  'Ante',
  'En',
  'Over',
  'Fore',
  'Mid',
  'Under',
  'Able',
  'Ous',
  'Less',
] as const;

const MEANINGS: Record<(typeof NOT_TOWARD)[number], string> = {
  'An-': 'not',
  Ab: 'away',
  Ad: 'toward',
  De: 'down',
  Ex: 'out',
  'In-': 'not',
  Un: 'not',
  Non: 'not',
  Pro: 'forward',
  Ante: 'before',
  En: 'into',
  Over: 'too much',
  Fore: 'before',
  Mid: 'middle',
  Under: 'below',
  Able: 'can be',
  Ous: 'full of',
  Less: 'without',
};

const SCENES: Record<(typeof NOT_TOWARD)[number], string> = {
  'An-': 'not',
  Ab: 'away',
  Ad: 'toward',
  De: 'down',
  Ex: 'out',
  'In-': 'not',
  Un: 'not',
  Non: 'not',
  Pro: 'forward',
  Ante: 'before',
  En: 'into',
  Over: 'lift',
  Fore: 'before',
  Mid: 'middle',
  Under: 'under',
  Able: 'able',
  Ous: 'full',
  Less: 'without',
};

/** First clause the feedback says after the kid answers. */
const WORD_INTRO: Record<string, string> = {
  Atypical: 'Atypical means different from the usual kind.',
  Anaerobic: 'Anaerobic means living with no air at all.',
  Achromatic: 'Achromatic means having no color at all.',
  Absent: 'Absent means gone from the room you belong in.',
  Abnormal: 'Abnormal means off from the usual pattern.',
  Abduct: 'Abduct means to carry a person off by force.',
  Advance: 'Advance means to move ahead on a path.',
  Adjacent: 'Adjacent means next door to something else.',
  Admit: 'Admit means to let someone in.',
  Demote: 'Demote means to move someone to a lower rank.',
  Depart: 'Depart means to leave a place behind.',
  Detour: 'Detour means a path that goes around something.',
  Exit: 'Exit means a door used to leave a place.',
  Export: 'Export means to send goods to another land.',
  Exhale: 'Exhale means to breathe air from your lungs.',
  Invisible: 'Invisible means hard to see at all.',
  Incomplete: 'Incomplete means missing some of its parts.',
  Incorrect: 'Incorrect means off from the right answer.',
  Unhappy: 'Unhappy means feeling low and blue.',
  Unable: 'Unable means stuck with no way to do it.',
  Unfair: 'Unfair means off from a square deal.',
  Nonfiction: 'Nonfiction means a true account of real events.',
  Nonsense: 'Nonsense means silly talk that goes nowhere.',
  Nonstop: 'Nonstop means going on with no pause.',
  Propose: 'Propose means to offer a plan for others to try.',
  Propel: 'Propel means to push something ahead.',
  Prologue: 'Prologue means the opening lines ahead of a story.',
  Anteroom: 'Anteroom means a small room you wait in first.',
  Antedate: 'Antedate means to happen at an earlier time.',
  Antecedent: 'Antecedent means something that came earlier.',
  Enrich: 'Enrich means to make something better or fuller.',
  Enlarge: 'Enlarge means to make something bigger.',
  Enclose: 'Enclose means to shut something in a box.',
  Overdo: 'Overdo means to do more than is needed.',
  Overflow: 'Overflow means to spill past the rim.',
  Overload: 'Overload means to pile on more than a thing can hold.',
  Forecast: 'Forecast means a guess at the weather ahead.',
  Foresee: 'Foresee means to know something will happen.',
  Foreword: 'Foreword means a short note at the start of a book.',
  Midpoint: 'Midpoint means the spot halfway across a line.',
  Midway: 'Midway means halfway along a path.',
  Midnight: "Midnight means twelve o'clock at night.",
  Underwater: 'Underwater means beneath the surface of the water.',
  Underground: 'Underground means beneath the soil.',
  Underline: 'Underline means to draw a line beneath a word.',
  Readable: 'Readable means easy for a person to read.',
  Breakable: 'Breakable means easy to snap into pieces.',
  Flexible: 'Flexible means easy to bend and not snap.',
  Joyous: 'Joyous means bright with glad feelings.',
  Famous: 'Famous means known by a great many people.',
  Dangerous: 'Dangerous means likely to cause harm.',
  Fearless: 'Fearless means brave in the face of a scare.',
  Endless: 'Endless means going on past any stop.',
  Spotless: 'Spotless means clean with no mark left.',
};

describe('Not & Toward starter set', () => {
  const by = Object.fromEntries(ROOTS.map((r) => [r.root, r]));

  it('adds eighteen locked Starter roots after Umbra and before Auto', () => {
    expect(NOT_TOWARD).toHaveLength(18);
    const umbra = ROOTS.findIndex((r) => r.root === 'Umbra');
    const auto = ROOTS.findIndex((r) => r.root === 'Auto');
    expect(umbra).toBeGreaterThan(0);
    expect(auto).toBeGreaterThan(umbra);
    let prev = umbra;
    for (const name of NOT_TOWARD) {
      const root = by[name];
      expect(root, name).toBeDefined();
      expect(root!.t, name).toBe(1);
      expect(isRootFree(rootId(root!)), name).toBe(false);
      expect(root!.mean, name).toBe(MEANINGS[name]);
      expect(root!.scene, name).toBe(SCENES[name]);
      expect(root!.words, name).toHaveLength(3);
      const i = ROOTS.findIndex((r) => r.root === name);
      expect(i, name).toBeGreaterThan(prev);
      expect(i, name).toBeLessThan(auto);
      prev = i;
    }
    expect(ROOTS.length).toBe(441);
  });

  it('keeps the classical origins and leaves the free starter at twenty-six', () => {
    expect(by['An-']!.org).toBe('Greek a-/an-');
    expect(by.Ab!.org).toBe('Latin ab-');
    expect(by.Ad!.org).toBe('Latin ad-');
    expect(by.De!.org).toBe('Latin de-');
    expect(by.Ex!.org).toBe('Latin ex-');
    expect(by['In-']!.org).toBe('Latin in-');
    expect(by.Un!.org).toBe('Old English un-');
    expect(by.Non!.org).toBe('Latin nōn');
    expect(by.Pro!.org).toBe('Latin prō-');
    expect(by.Ante!.org).toBe('Latin ante-');
    expect(by.En!.org).toBe('Latin in- · French en-');
    expect(by.Over!.org).toBe('Old English ofer-');
    expect(by.Fore!.org).toBe('Old English fore-');
    expect(by.Mid!.org).toBe('Old English mid-');
    expect(by.Under!.org).toBe('Old English under-');
    expect(by.Able!.org).toBe('Latin -ābilis');
    expect(by.Ous!.org).toBe('Latin -ōsus');
    expect(by.Less!.org).toBe('Old English -lēas');

    expect(by.Trans!.root).toBe('Trans');
    expect(by.Sub!.root).toBe('Sub');
    expect(by.Pre!.root).toBe('Pre');
    expect(by.Re!.root).toBe('Re');
    expect(by.Dis!.root).toBe('Dis');
    expect(by['In-']!.mean).toBe('not');
    expect(by['In-']!.lead.toLowerCase()).toContain('into');
    expect(ROOTS.filter((r) => isRootFree(rootId(r)))).toHaveLength(26);
  });

  it('keeps the everyday clause in the quiz and the affix meaning after the dash', () => {
    const atypical = by['An-']!.words.find((w) => w.w === 'Atypical')!;
    expect(quizGloss(atypical.d)).toBe('Different from the usual kind');
    expect(atypical.d).toContain('not');
    expect(quizGloss(atypical.d)!.toLowerCase()).not.toContain('not');

    const absent = by.Ab!.words.find((w) => w.w === 'Absent')!;
    expect(quizGloss(absent.d)).toBe('Gone from the room you belong in');
    expect(absent.d).toContain('away');
    expect(quizGloss(absent.d)!.toLowerCase()).not.toContain('away');

    const advance = by.Ad!.words.find((w) => w.w === 'Advance')!;
    expect(quizGloss(advance.d)).toBe('To move ahead on a path');
    expect(advance.d).toContain('toward');
    expect(quizGloss(advance.d)!.toLowerCase()).not.toContain('toward');

    const demote = by.De!.words.find((w) => w.w === 'Demote')!;
    expect(quizGloss(demote.d)).toBe('To move someone to a lower rank');
    expect(demote.d).toContain('down');
    expect(quizGloss(demote.d)!.toLowerCase()).not.toContain('down');

    const exit = by.Ex!.words.find((w) => w.w === 'Exit')!;
    expect(quizGloss(exit.d)).toBe('A door used to leave a place');
    expect(exit.d).toContain('out');
    expect(quizGloss(exit.d)!.toLowerCase()).not.toContain('out');

    const invisible = by['In-']!.words.find((w) => w.w === 'Invisible')!;
    expect(quizGloss(invisible.d)).toBe('Hard to see at all');
    expect(invisible.d).toContain('not');
    expect(quizGloss(invisible.d)!.toLowerCase()).not.toContain('not');

    const unhappy = by.Un!.words.find((w) => w.w === 'Unhappy')!;
    expect(quizGloss(unhappy.d)).toBe('Feeling low and blue');
    expect(unhappy.d).toContain('not');
    expect(quizGloss(unhappy.d)!.toLowerCase()).not.toContain('not');

    const nonfiction = by.Non!.words.find((w) => w.w === 'Nonfiction')!;
    expect(quizGloss(nonfiction.d)).toBe('A true account of real events');
    expect(nonfiction.d).toContain('not');
    expect(quizGloss(nonfiction.d)!.toLowerCase()).not.toContain('not');

    const propose = by.Pro!.words.find((w) => w.w === 'Propose')!;
    expect(quizGloss(propose.d)).toBe('To offer a plan for others to try');
    expect(propose.d).toContain('forward');
    expect(quizGloss(propose.d)!.toLowerCase()).not.toContain('forward');

    const anteroom = by.Ante!.words.find((w) => w.w === 'Anteroom')!;
    expect(quizGloss(anteroom.d)).toBe('A small room you wait in first');
    expect(anteroom.d).toContain('before');
    expect(quizGloss(anteroom.d)!.toLowerCase()).not.toContain('before');

    const enrich = by.En!.words.find((w) => w.w === 'Enrich')!;
    expect(quizGloss(enrich.d)).toBe('To make something better or fuller');
    expect(enrich.d).toContain('make');
    expect(quizGloss(enrich.d)!.toLowerCase()).not.toContain('into');

    const overdo = by.Over!.words.find((w) => w.w === 'Overdo')!;
    expect(quizGloss(overdo.d)).toBe('To do more than is needed');
    expect(overdo.d).toContain('too much');
    expect(quizGloss(overdo.d)!.toLowerCase()).not.toContain('too much');

    const forecast = by.Fore!.words.find((w) => w.w === 'Forecast')!;
    expect(quizGloss(forecast.d)).toBe('A guess at the weather ahead');
    expect(forecast.d).toContain('before');
    expect(quizGloss(forecast.d)!.toLowerCase()).not.toContain('before');

    const midpoint = by.Mid!.words.find((w) => w.w === 'Midpoint')!;
    expect(quizGloss(midpoint.d)).toBe('The spot halfway across a line');
    expect(midpoint.d).toContain('middle');
    expect(quizGloss(midpoint.d)!.toLowerCase()).not.toContain('middle');

    const underwater = by.Under!.words.find((w) => w.w === 'Underwater')!;
    expect(quizGloss(underwater.d)).toBe('Beneath the surface of the water');
    expect(underwater.d).toContain('below');
    expect(quizGloss(underwater.d)!.toLowerCase()).not.toContain('below');

    const readable = by.Able!.words.find((w) => w.w === 'Readable')!;
    expect(quizGloss(readable.d)).toBe('Easy for a person to read');
    expect(readable.d).toContain('can be');
    expect(quizGloss(readable.d)!.toLowerCase()).not.toContain('can be');

    const joyous = by.Ous!.words.find((w) => w.w === 'Joyous')!;
    expect(quizGloss(joyous.d)).toBe('Bright with glad feelings');
    expect(joyous.d).toContain('full of');
    expect(quizGloss(joyous.d)!.toLowerCase()).not.toContain('full of');

    const fearless = by.Less!.words.find((w) => w.w === 'Fearless')!;
    expect(quizGloss(fearless.d)).toBe('Brave in the face of a scare');
    expect(fearless.d).toContain('without');
    expect(quizGloss(fearless.d)!.toLowerCase()).not.toContain('without');
  });

  it('does not let another name of the meaning sit as a rival answer', () => {
    expect(glossSaysMean('not', 'Different from the usual kind')).toBe(false);
    expect(glossSaysMean('not', 'Hard to see at all')).toBe(false);
    expect(glossSaysMean('not', 'Feeling low and blue')).toBe(false);
    expect(glossSaysMean('not', 'A not')).toBe(true);
    expect(glossSaysMean('away', 'Gone from the room you belong in')).toBe(false);
    expect(glossSaysMean('away', 'Gone away')).toBe(true);
    expect(glossSaysMean('toward', 'To move ahead on a path')).toBe(false);
    expect(glossSaysMean('toward', 'Moving toward')).toBe(true);
    expect(glossSaysMean('down', 'To move someone to a lower rank')).toBe(false);
    expect(glossSaysMean('down', 'Going down')).toBe(true);
    expect(glossSaysMean('out', 'A door used to leave a place')).toBe(false);
    expect(glossSaysMean('out', 'Go out')).toBe(true);
    expect(glossSaysMean('forward', 'To offer a plan for others to try')).toBe(false);
    expect(glossSaysMean('forward', 'Step forward')).toBe(true);
    expect(glossSaysMean('before', 'A small room you wait in first')).toBe(false);
    expect(glossSaysMean('before', 'Come before')).toBe(true);
    expect(glossSaysMean('into', 'To make something better or fuller')).toBe(false);
    expect(glossSaysMean('into', 'Go into')).toBe(true);
    expect(glossSaysMean('too much', 'To do more than is needed')).toBe(false);
    expect(glossSaysMean('too much', 'Too much')).toBe(true);
    expect(glossSaysMean('middle', 'The spot halfway across a line')).toBe(false);
    expect(glossSaysMean('middle', 'In the middle')).toBe(true);
    expect(glossSaysMean('below', 'Beneath the surface of the water')).toBe(false);
    expect(glossSaysMean('below', 'Go below')).toBe(true);
    expect(glossSaysMean('can be', 'Easy for a person to read')).toBe(false);
    expect(glossSaysMean('can be', 'Easy to bend and not snap')).toBe(false);
    expect(glossSaysMean('can be', 'It can be')).toBe(true);
    expect(glossSaysMean('full of', 'Bright with glad feelings')).toBe(false);
    expect(glossSaysMean('full of', 'Full of joy')).toBe(true);
    expect(glossSaysMean('without', 'Brave in the face of a scare')).toBe(false);
    expect(glossSaysMean('without', 'Clean with no mark left')).toBe(false);
    expect(glossSaysMean('without', 'Without fear')).toBe(true);
  });

  it('keeps the meaning off the intro and teaches it after the answer', () => {
    for (const name of NOT_TOWARD) {
      const root = by[name]!;
      const intro = rootIntroCopy(root);
      const introText = intro.lines.join(' ');
      expect(intro.continueLabel).toBe(INTRO_CONTINUE_LABEL);
      expect(introContainsAnswer(introText, root.mean), name).toBe(false);
      expect(introText, name).toContain(name);
      for (const word of root.words) {
        expect(introContainsAnswer(introText, word.w), word.w).toBe(false);
      }
      const lesson = rootAnswerLesson(root);
      expect(lesson).toContain(`${name} means ${root.mean}.`);
      expect(lesson).toMatch(/It comes from /);
      const lang = originLanguage(root.org);
      for (const word of root.words) {
        const copy = wordIntroCopy({
          word: word.w,
          def: word.d,
          root: root.root,
          say: root.say,
          mean: root.mean,
          org: root.org,
        });
        const shown = copy.lines.join(' ');
        const gloss = WORD_INTRO[word.w]!.replace(/^.*?means /, '').replace(/\.$/, '');
        expect(copy.continueLabel, word.w).toBe('Show the questions');
        expect(shown, word.w).not.toContain('<');
        expect(introContainsAnswer(shown, gloss), word.w).toBe(false);
        expect(introContainsAnswer(shown, root.mean), word.w).toBe(false);
        expect(
          wordAnswerLesson({
            word: word.w,
            def: word.d,
            root: root.root,
            mean: root.mean,
            org: root.org,
          }),
          word.w,
        ).toBe(`${WORD_INTRO[word.w]} It comes from ${lang}, from ${root.root} — ${root.mean}.`);
      }
    }
  });

  it('speaks the new affixes as sounds a kid can hear, not the raw card spelling', () => {
    expect(speakablePronunciation('AN')).toBe('an');
    expect(speakablePronunciation('AB')).toBe('ab');
    expect(speakablePronunciation('AD')).toBe('ad');
    expect(speakablePronunciation('DEE')).toBe('dee');
    expect(speakablePronunciation('EKS')).toBe('eks');
    expect(speakablePronunciation('IN')).toBe('in');
    expect(speakablePronunciation('UN')).toBe('un');
    expect(speakablePronunciation('NON')).toBe('non');
    expect(speakablePronunciation('PROH')).toBe('pro');
    expect(speakablePronunciation('AN-teh')).toBe('an teh');
    expect(speakablePronunciation('EN')).toBe('en');
    expect(speakablePronunciation('OH-ver')).toBe('oh ver');
    expect(speakablePronunciation('FOR')).toBe('for');
    expect(speakablePronunciation('MID')).toBe('mid');
    expect(speakablePronunciation('UN-der')).toBe('un der');
    expect(speakablePronunciation('AY-bul')).toBe('ay bul');
    expect(speakablePronunciation('US')).toBe('us');
    expect(speakablePronunciation('LESS')).toBe('less');
    expect(utteranceText('Ex', 'EKS')).toBe(
      `Ex. ${HEAR_BEAT_PAUSE} eks. ${HEAR_BEAT_PAUSE} The letters E. X.`,
    );
    expect(utteranceText('An-', 'AN')).toBe(
      `An-. ${HEAR_BEAT_PAUSE} an. ${HEAR_BEAT_PAUSE} The letters A. N.`,
    );
    expect(utteranceText('Able', 'AY-bul')).toBe(
      `Able. ${HEAR_BEAT_PAUSE} ay bul. ${HEAR_BEAT_PAUSE} The letters A. B. L. E.`,
    );
    expect(yesUtteranceText('Un', 'not')).toBe('Yes — Un means not.');
    expect(yesUtteranceText('Able', 'can be')).toBe('Yes — Able means can be.');
  });

  it('lets a family find the new school words and the new meanings', () => {
    const uniqueHits: Array<[string, string]> = [
      ['atypical', 'An-'],
      ['anaerobic', 'An-'],
      ['achromatic', 'An-'],
      ['absent', 'Ab'],
      ['abnormal', 'Ab'],
      ['abduct', 'Ab'],
      ['advance', 'Ad'],
      ['adjacent', 'Ad'],
      ['admit', 'Ad'],
      ['demote', 'De'],
      ['depart', 'De'],
      ['detour', 'De'],
      ['exit', 'Ex'],
      ['export', 'Ex'],
      ['exhale', 'Ex'],
      ['invisible', 'In-'],
      ['incomplete', 'In-'],
      ['incorrect', 'In-'],
      ['unhappy', 'Un'],
      ['unable', 'Un'],
      ['unfair', 'Un'],
      ['nonfiction', 'Non'],
      ['nonsense', 'Non'],
      ['nonstop', 'Non'],
      ['propose', 'Pro'],
      ['propel', 'Pro'],
      ['prologue', 'Pro'],
      ['anteroom', 'Ante'],
      ['antedate', 'Ante'],
      ['antecedent', 'Ante'],
      ['enrich', 'En'],
      ['enlarge', 'En'],
      ['enclose', 'En'],
      ['overdo', 'Over'],
      ['overflow', 'Over'],
      ['overload', 'Over'],
      ['forecast', 'Fore'],
      ['foresee', 'Fore'],
      ['foreword', 'Fore'],
      ['midpoint', 'Mid'],
      ['midway', 'Mid'],
      ['midnight', 'Mid'],
      ['underwater', 'Under'],
      ['underground', 'Under'],
      ['underline', 'Under'],
      ['readable', 'Able'],
      ['breakable', 'Able'],
      ['flexible', 'Able'],
      ['joyous', 'Ous'],
      ['famous', 'Ous'],
      ['dangerous', 'Ous'],
      ['fearless', 'Less'],
      ['endless', 'Less'],
      ['spotless', 'Less'],
      ['can be', 'Able'],
      ['full of', 'Ous'],
    ];
    for (const [query, name] of uniqueHits) {
      const sections = buildIndexBrowseSections({ query });
      expect(indexMatchCount(sections), query).toBe(1);
      expect(sections.some((section) => section.roots.some((root) => root.root === name)), query).toBe(
        true,
      );
    }

    for (const [query, name] of [
      ['not', 'Un'],
      ['before', 'Ante'],
      ['middle', 'Mid'],
      ['below', 'Under'],
      ['away', 'Ab'],
      ['without', 'Less'],
      ['toward', 'Ad'],
      ['down', 'De'],
      ['out', 'Ex'],
      ['forward', 'Pro'],
      ['into', 'En'],
      ['too much', 'Over'],
      ['mid', 'Mid'],
      ['pro', 'Pro'],
      ['en', 'En'],
      ['un', 'Un'],
      ['de', 'De'],
      ['ab', 'Ab'],
      ['ad', 'Ad'],
      ['ex', 'Ex'],
      ['non', 'Non'],
      ['ante', 'Ante'],
      ['fore', 'Fore'],
      ['able', 'Able'],
      ['ous', 'Ous'],
      ['less', 'Less'],
      ['over', 'Over'],
    ] as const) {
      const sections = buildIndexBrowseSections({ query });
      expect(indexMatchCount(sections), query).toBeGreaterThanOrEqual(1);
      expect(sections.some((section) => section.roots.some((root) => root.root === name)), query).toBe(
        true,
      );
    }
  });
});
