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
 * SAT / ACT core roots — paid Builder (Tier 2) and Scholar (Tier 3) batch.
 * Slash pairs ship as one card (Syn covers syn/sym, Tend covers tend/tens, etc.).
 * Nothing from the add list already existed; Mono (one) stays separate from Mon (warn).
 * Free starter stays exactly 26.
 */
const SAT_CORE_T2 = [
  'Per',
  'Ob',
  'Syn',
  'Intra',
  'Retro',
  'Se',
  'Dia',
  'Peri',
  'Tend',
  'Fus',
  'Cis',
  'Her',
  'Cresc',
  'Fug',
  'Alt',
  'Tempor',
  'Liter',
  'Verb',
  'Son',
  'Dorm',
  'Act',
  'Alter',
  'Oper',
  'Pet',
  'Pot',
  'Prox',
  'Radi',
  'Surg',
  'Quint',
  'Ist',
  'Ate',
] as const;

const SAT_CORE_T3 = [
  'Para',
  'Meta',
  'Epi',
  'Ultra',
  'Apo',
  'Mon',
  'Cern',
  'Tox',
  'Andro',
  'Gyn',
  'Hol',
  'Icon',
  'Vice',
] as const;

const SAT_CORE = [...SAT_CORE_T2, ...SAT_CORE_T3] as const;

const MEANINGS: Record<(typeof SAT_CORE)[number], string> = {
  Per: 'through',
  Ob: 'against',
  Syn: 'together',
  Intra: 'within',
  Retro: 'back',
  Se: 'apart',
  Dia: 'across',
  Peri: 'around',
  Tend: 'stretch',
  Fus: 'pour',
  Cis: 'cut',
  Her: 'stick',
  Cresc: 'grow',
  Fug: 'flee',
  Alt: 'high',
  Tempor: 'time',
  Liter: 'letter',
  Verb: 'word',
  Son: 'sound',
  Dorm: 'sleep',
  Act: 'do',
  Alter: 'other',
  Oper: 'work',
  Pet: 'seek',
  Pot: 'power',
  Prox: 'near',
  Radi: 'ray',
  Surg: 'rise',
  Quint: 'five',
  Ist: 'one who',
  Ate: 'make',
  Para: 'beside',
  Meta: 'beyond',
  Epi: 'upon',
  Ultra: 'beyond',
  Apo: 'away',
  Mon: 'warn',
  Cern: 'separate',
  Tox: 'poison',
  Andro: 'man',
  Gyn: 'woman',
  Hol: 'whole',
  Icon: 'image',
  Vice: 'in place of',
};

const SCENES: Record<(typeof SAT_CORE)[number], string> = {
  Per: 'through',
  Ob: 'against',
  Syn: 'together',
  Intra: 'within',
  Retro: 'back',
  Se: 'apart',
  Dia: 'across',
  Peri: 'circle',
  Tend: 'stretch',
  Fus: 'pour',
  Cis: 'cut',
  Her: 'stick',
  Cresc: 'grow',
  Fug: 'flee',
  Alt: 'high',
  Tempor: 'clock',
  Liter: 'letter',
  Verb: 'speak',
  Son: 'sound',
  Dorm: 'sleep',
  Act: 'do',
  Alter: 'other',
  Oper: 'work',
  Pet: 'search',
  Pot: 'power',
  Prox: 'near',
  Radi: 'ray',
  Surg: 'rise',
  Quint: 'five',
  Ist: 'oneWho',
  Ate: 'make',
  Para: 'beside',
  Meta: 'beyond',
  Epi: 'upon',
  Ultra: 'beyond',
  Apo: 'away',
  Mon: 'warn',
  Cern: 'separate',
  Tox: 'poison',
  Andro: 'man',
  Gyn: 'woman',
  Hol: 'whole',
  Icon: 'image',
  Vice: 'deputy',
};

/** First clause the feedback says after the kid answers. */
const WORD_INTRO: Record<string, string> = {
  Permeate: 'Permeate means to soak into every part of something.',
  Persist: 'Persist means to keep going no matter what.',
  Perfect: 'Perfect means complete in every way.',
  Obstacle: 'Obstacle means something that stands in your path.',
  Object: 'Object means a thing you can see or touch.',
  Obstruct: 'Obstruct means to block a path so nothing can pass.',
  Symphony: 'Symphony means many instruments making music as one.',
  Synonym: 'Synonym means a word that shares nearly the same meaning.',
  Synchronize: 'Synchronize means to make things happen at the same moment.',
  Intramural: 'Intramural means a contest held inside one school.',
  Intranet: 'Intranet means a private network used inside one group.',
  Intravenous: 'Intravenous means going into a vein inside the body.',
  Retrospect: 'Retrospect means a review of what already happened.',
  Retrogress: 'Retrogress means to slip into an older, worse state.',
  Retrofire: 'Retrofire means firing engines to slow a spacecraft.',
  Separate: 'Separate means to split things so each stands alone.',
  Secret: 'Secret means something kept hidden from others.',
  Select: 'Select means to pick one thing out from the rest.',
  Diameter: 'Diameter means the measure straight from one side of a circle to the other.',
  Dialogue: 'Dialogue means a talk that goes back and forth.',
  Diagram: 'Diagram means a drawing that explains with lines.',
  Periscope: 'Periscope means a tube that lets you peek over a wall or wave.',
  Perimeter: 'Perimeter means the distance that traces the edge of a shape.',
  Perigee: 'Perigee means the closest point of an orbit to Earth.',
  Extend: 'Extend means to make something reach farther than before.',
  Tension: 'Tension means a tight, pulled feeling in a rope or a room.',
  Attend: 'Attend means to give your mind to something carefully.',
  Diffuse: 'Diffuse means to spread out the way a liquid fills a space.',
  Infusion: 'Infusion means a drink made by steeping leaves in hot water.',
  Fuse: 'Fuse means to melt things until they become one.',
  Incision: 'Incision means a careful slice made by a doctor or maker.',
  Precise: 'Precise means exact and carefully measured.',
  Pesticide: 'Pesticide means a spray that clears garden pests.',
  Adhere: 'Adhere means to cling firmly to a surface.',
  Coherent: 'Coherent means ideas that hang together clearly.',
  Hesitate: 'Hesitate means to pause because a choice feels hard.',
  Crescent: 'Crescent means the moon shape when the lit part is getting larger.',
  Accretion: 'Accretion means a gradual buildup as layers add on.',
  Concrete: 'Concrete means a hard building mix that sets as one.',
  Refuge: 'Refuge means a safe place you run to for shelter.',
  Fugitive: 'Fugitive means someone on the run from capture.',
  Centrifuge: 'Centrifuge means a spinner that flings things outward.',
  Altitude: 'Altitude means how far up something sits from the ground.',
  Alto: 'Alto means a singing voice in the upper middle range.',
  Altimeter: 'Altimeter means a tool that measures elevation from sea level.',
  Temporary: 'Temporary means lasting only for a short while.',
  Contemporary: 'Contemporary means living or happening in the same age.',
  Tempo: 'Tempo means the speed of a piece of music.',
  Literature: 'Literature means stories, poems, and books people study.',
  Literal: 'Literal means taking words exactly as they say, with no twist.',
  Alliteration: 'Alliteration means repeating the same starting sound in nearby words.',
  Verbal: 'Verbal means said out loud instead of written down.',
  Adverb: 'Adverb means a modifier that tells how an action happens.',
  Verbose: 'Verbose means using more talk than needed.',
  Sonic: 'Sonic means having to do with waves you can hear.',
  Resonate: 'Resonate means to ring or echo with a deep tone.',
  Unison: 'Unison means a choir matched on one pitch.',
  Dormitory: 'Dormitory means a building where many students rest at night.',
  Dormant: 'Dormant means resting and inactive for a while.',
  Dormouse: 'Dormouse means a tiny mouse famous for long naps.',
  Action: 'Action means something someone does.',
  React: 'React means to answer with a move of your own.',
  Agent: 'Agent means a person who does work for someone else.',
  Alteration: 'Alteration means a change into a new form.',
  Alternative: 'Alternative means a second option you can choose instead.',
  Alternate: 'Alternate means to take turns, first one then the next.',
  Operate: 'Operate means to run a machine or do a careful job.',
  Cooperate: 'Cooperate means to join efforts with others toward one goal.',
  Opera: 'Opera means a staged musical drama with singers.',
  Petition: 'Petition means a formal ask signed by many people.',
  Compete: 'Compete means to go after the same prize against others.',
  Appetite: 'Appetite means a strong wish for food or more.',
  Potent: 'Potent means strong enough to cause a big effect.',
  Potential: 'Potential means ability that could show up later.',
  Potency: 'Potency means the strength something can put out.',
  Proximity: 'Proximity means how close one thing sits to another.',
  Approximate: 'Approximate means close to the real amount, but not exact.',
  Proximal: 'Proximal means closer to the center of the body.',
  Radiate: 'Radiate means to send out beams from a center.',
  Radio: 'Radio means a device that sends signals out through the air.',
  Radiant: 'Radiant means shining brightly as if lit from inside.',
  Surge: 'Surge means a sudden swell of water, sound, or feeling.',
  Resurrection: 'Resurrection means coming alive again after a fall.',
  Insurgent: 'Insurgent means someone pushing up against a rule.',
  Quintet: 'Quintet means a group of singers or players in a set of that count.',
  Quintuple: 'Quintuple means multiplied by that many copies.',
  Quintessential: 'Quintessential means the purest, most perfect example.',
  Artist: 'Artist means a person who makes art.',
  Scientist: 'Scientist means a person who studies nature with tests.',
  Pianist: 'Pianist means a person who plays the piano.',
  Activate: 'Activate means to start something so it begins working.',
  Create: 'Create means to bring something new into being.',
  Hydrate: 'Hydrate means to add water or take water in.',
  Parachute: 'Parachute means a canopy that slows a fall from the sky.',
  Paragraph: 'Paragraph means a block of sentences about one idea.',
  Parallel: 'Parallel means lines that run side by side and never meet.',
  Metamorphosis: 'Metamorphosis means a change of shape into a brand-new form.',
  Metaphor: 'Metaphor means a figure of speech that carries a meaning past the plain sense.',
  Metadata: 'Metadata means data about other data.',
  Epidemic: 'Epidemic means a disease that spreads among many people.',
  Epilogue: 'Epilogue means a closing speech added at the end of a story.',
  Epidermis: 'Epidermis means the outer layer sitting on top of the skin.',
  Ultrasound: 'Ultrasound means sound pitched past what ears can hear.',
  Ultraviolet: 'Ultraviolet means light past the violet end of the rainbow.',
  Ultralight: 'Ultralight means extremely light in weight.',
  Apogee: 'Apogee means the farthest point of an orbit from Earth.',
  Apology: 'Apology means words that own a fault and ask pardon.',
  Apostrophe: 'Apostrophe means a mark that stands in where letters left a gap.',
  Monitor: 'Monitor means a screen or person that watches and alerts.',
  Admonish: 'Admonish means to caution someone firmly.',
  Monument: 'Monument means a structure that reminds people of something.',
  Discern: 'Discern means to tell things apart by looking closely.',
  Certain: 'Certain means sure after the doubt has been sifted away.',
  Certificate: 'Certificate means a paper that marks a fact as sifted true.',
  Toxic: 'Toxic means harmful if it gets inside living things.',
  Detox: 'Detox means to clear harmful stuff out of the body.',
  Antitoxin: 'Antitoxin means a medicine that works against a harmful substance.',
  Android: 'Android means a robot built to look like a person.',
  Androcracy: 'Androcracy means rule by men.',
  Androgynous: 'Androgynous means showing traits of both male and female.',
  Gynecology: 'Gynecology means the medical study of female health.',
  Gynarchy: 'Gynarchy means rule by women.',
  Holistic: 'Holistic means looking at something as one complete piece.',
  Hologram: 'Hologram means a 3-D picture made of light that holds every angle.',
  Catholic: 'Catholic means universal; meant for everyone everywhere.',
  Iconography: 'Iconography means the study of pictures and symbols.',
  Iconic: 'Iconic means so well-known it becomes a symbol.',
  Iconoclast: 'Iconoclast means someone who breaks old pictures or ideas.',
  Vicarious: 'Vicarious means felt through someone else standing in.',
  Viceroy: 'Viceroy means a ruler who governs for a king.',
  Vicegerent: 'Vicegerent means a deputy who rules for someone higher.',
};

describe('SAT / ACT core roots batch', () => {
  const by = Object.fromEntries(ROOTS.map((r) => [r.root, r]));

  it('adds forty-four paid Builder and Scholar roots without touching the free set', () => {
    expect(SAT_CORE).toHaveLength(44);
    expect(SAT_CORE_T2).toHaveLength(31);
    expect(SAT_CORE_T3).toHaveLength(13);

    const dyna = ROOTS.findIndex((r) => r.root === 'Dyna');
    const bene = ROOTS.findIndex((r) => r.root === 'Bene');
    expect(dyna).toBeGreaterThan(0);
    expect(bene).toBeGreaterThan(dyna);
    let prev = dyna;
    for (const name of SAT_CORE_T2) {
      const root = by[name];
      expect(root, name).toBeDefined();
      expect(root!.t, name).toBe(2);
      expect(isRootFree(rootId(root!)), name).toBe(false);
      expect(root!.mean, name).toBe(MEANINGS[name]);
      expect(root!.scene, name).toBe(SCENES[name]);
      expect(root!.words, name).toHaveLength(3);
      const i = ROOTS.findIndex((r) => r.root === name);
      expect(i, name).toBeGreaterThan(prev);
      expect(i, name).toBeLessThan(bene);
      prev = i;
    }

    const techno = ROOTS.findIndex((r) => r.root === 'Techno');
    const bel = ROOTS.findIndex((r) => r.root === 'Bel');
    expect(techno).toBeGreaterThan(0);
    expect(bel).toBeGreaterThan(techno);
    prev = techno;
    for (const name of SAT_CORE_T3) {
      const root = by[name];
      expect(root, name).toBeDefined();
      expect(root!.t, name).toBe(3);
      expect(isRootFree(rootId(root!)), name).toBe(false);
      expect(root!.mean, name).toBe(MEANINGS[name]);
      expect(root!.scene, name).toBe(SCENES[name]);
      expect(root!.words, name).toHaveLength(3);
      const i = ROOTS.findIndex((r) => r.root === name);
      expect(i, name).toBeGreaterThan(prev);
      expect(i, name).toBeLessThan(bel);
      prev = i;
    }

    expect(ROOTS.length).toBe(401);
    expect(ROOTS.filter((r) => isRootFree(rootId(r)))).toHaveLength(26);
    expect(by.Mono!.mean).toBe('one');
    expect(by.Mon!.mean).toBe('warn');
  });

  it('keeps classical origins and combined-form leads', () => {
    expect(by.Per!.org).toBe('Latin per-');
    expect(by.Ob!.org).toBe('Latin ob-');
    expect(by.Syn!.org).toBe('Greek syn-/sym-');
    expect(by.Syn!.lead.toLowerCase()).toContain('sym');
    expect(by.Tend!.org).toBe('Latin tendere');
    expect(by.Tend!.lead.toLowerCase()).toContain('tens');
    expect(by.Cis!.lead.toLowerCase()).toContain('cid');
    expect(by.Her!.lead.toLowerCase()).toContain('hes');
    expect(by.Cern!.lead.toLowerCase()).toContain('cert');
    expect(by.Cresc!.lead.toLowerCase()).toContain('cret');
    expect(by.Act!.lead.toLowerCase()).toContain('ag');
    expect(by.Surg!.lead.toLowerCase()).toContain('surrect');
    expect(by.Ist!.org).toBe('Greek -istēs');
    expect(by.Ate!.org).toBe('Latin -ātus');
    expect(by.Vice!.mean).toBe('in place of');
    expect(by.Mon!.lead.toLowerCase()).toContain('mono');
  });

  it('keeps root/suffix boundaries accurate on the new school words', () => {
    const gynecology = by.Gyn!.words.find((w) => w.w === 'Gynecology')!;
    expect(gynecology.hl).toBe('Gyneco');
    expect(gynecology.b).toBe('gyneco (woman) + -logy (study)');

    const parallel = by.Para!.words.find((w) => w.w === 'Parallel')!;
    expect(parallel.b).toBe('para (beside) + allel (one another)');

    const iconography = by.Icon!.words.find((w) => w.w === 'Iconography')!;
    expect(iconography.b).toBe('icon (image) + -graphy (writing)');

    const quintessential = by.Quint!.words.find((w) => w.w === 'Quintessential')!;
    expect(quintessential.b).toBe('quint (five) + essential');

    const permeate = by.Per!.words.find((w) => w.w === 'Permeate')!;
    expect(permeate.b).toBe('per (through) + mea (pass)');

    for (const name of SAT_CORE) {
      for (const word of by[name]!.words) {
        expect(word.b, word.w).not.toMatch(/-cology\b/);
        expect(word.b, word.w).not.toMatch(/-ography\b/);
        expect(word.b, word.w).not.toMatch(/\+ llel\b/);
      }
    }
  });

  it('keeps the everyday clause in the quiz and the root meaning after the dash', () => {
    for (const name of SAT_CORE) {
      const root = by[name]!;
      for (const word of root.words) {
        const gloss = quizGloss(word.d);
        expect(gloss, word.w).toBeTruthy();
        expect(glossSaysMean(root.mean, gloss!), `${name} ${word.w}: ${gloss}`).toBe(false);
        expect(word.d, word.w).toMatch(/\s+[—–]\s+/);
      }
    }

    const permeate = by.Per!.words.find((w) => w.w === 'Permeate')!;
    expect(quizGloss(permeate.d)).toBe('To soak into every part of something');
    expect(permeate.d).toContain('through');

    const symphony = by.Syn!.words.find((w) => w.w === 'Symphony')!;
    expect(quizGloss(symphony.d)).toBe('Many instruments making music as one');
    expect(symphony.d).toContain('together');

    const artist = by.Ist!.words.find((w) => w.w === 'Artist')!;
    expect(quizGloss(artist.d)).toBe('A person who makes art');
    expect(artist.d).toContain('one who');

    const vicarious = by.Vice!.words.find((w) => w.w === 'Vicarious')!;
    expect(quizGloss(vicarious.d)).toBe('Felt through someone else standing in');
    expect(vicarious.d).toContain('in place of');
  });

  it('does not let another name of the meaning sit as a rival answer', () => {
    expect(glossSaysMean('through', 'To soak into every part of something')).toBe(false);
    expect(glossSaysMean('through', 'Go through')).toBe(true);
    expect(glossSaysMean('together', 'Many instruments making music as one')).toBe(false);
    expect(glossSaysMean('together', 'Work together')).toBe(true);
    expect(glossSaysMean('within', 'A contest held inside one school')).toBe(false);
    expect(glossSaysMean('within', 'Stay within')).toBe(true);
    expect(glossSaysMean('stretch', 'To make something reach farther than before')).toBe(false);
    expect(glossSaysMean('stretch', 'A stretch')).toBe(true);
    expect(glossSaysMean('flee', 'A safe place you run to for shelter')).toBe(false);
    expect(glossSaysMean('flee', 'Flee now')).toBe(true);
    expect(glossSaysMean('one who', 'A person who makes art')).toBe(false);
    expect(glossSaysMean('one who', 'One who runs')).toBe(true);
    expect(glossSaysMean('in place of', 'Felt through someone else standing in')).toBe(false);
    expect(glossSaysMean('in place of', 'In place of the king')).toBe(true);
    expect(glossSaysMean('beyond', 'A change of shape into a brand-new form')).toBe(false);
    expect(glossSaysMean('beyond', 'Go beyond')).toBe(true);
    expect(glossSaysMean('poison', 'Harmful if it gets inside living things')).toBe(false);
    expect(glossSaysMean('poison', 'A poison')).toBe(true);
  });

  it('keeps the meaning off the intro and teaches it after the answer', () => {
    for (const name of SAT_CORE) {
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

  it('speaks the new roots as sounds a kid can hear, not the raw card spelling', () => {
    expect(speakablePronunciation('PER')).toBe('per');
    expect(speakablePronunciation('OB')).toBe('ob');
    expect(speakablePronunciation('SIN')).toBe('sin');
    expect(speakablePronunciation('IN-truh')).toBe('in truh');
    expect(speakablePronunciation('DY-uh')).toBe('dye uh');
    expect(speakablePronunciation('FYOOS')).toBe('fyoos');
    expect(speakablePronunciation('PROKS')).toBe('proks');
    expect(speakablePronunciation('KWINT')).toBe('kwint');
    expect(speakablePronunciation('AYT')).toBe('ayt');
    expect(speakablePronunciation('SURN')).toBe('surn');
    expect(speakablePronunciation('EYE-kahn')).toBe('eye kahn');
    expect(utteranceText('Syn', 'SIN')).toBe(
      `Syn. ${HEAR_BEAT_PAUSE} sin. ${HEAR_BEAT_PAUSE} The letters S. Y. N.`,
    );
    expect(utteranceText('Ist', 'IST')).toBe(
      `Ist. ${HEAR_BEAT_PAUSE} ist. ${HEAR_BEAT_PAUSE} The letters I. S. T.`,
    );
    expect(yesUtteranceText('Per', 'through')).toBe('Yes — Per means through.');
    expect(yesUtteranceText('Vice', 'in place of')).toBe('Yes — Vice means in place of.');
  });

  it('lets a family find the new school words and the new meanings', () => {
    const uniqueHits: Array<[string, string]> = [
      ['permeate', 'Per'],
      ['obstacle', 'Ob'],
      ['synonym', 'Syn'],
      ['intramural', 'Intra'],
      ['retrospect', 'Retro'],
      ['perigee', 'Peri'],
      ['tension', 'Tend'],
      ['infusion', 'Fus'],
      ['incision', 'Cis'],
      ['adhere', 'Her'],
      ['crescent', 'Cresc'],
      ['centrifuge', 'Fug'],
      ['altimeter', 'Alt'],
      ['temporary', 'Tempor'],
      ['alliteration', 'Liter'],
      ['verbose', 'Verb'],
      ['resonate', 'Son'],
      ['dormouse', 'Dorm'],
      ['appetite', 'Pet'],
      ['proximity', 'Prox'],
      ['radiate', 'Radi'],
      ['resurrection', 'Surg'],
      ['quintet', 'Quint'],
      ['pianist', 'Ist'],
      ['activate', 'Ate'],
      ['parachute', 'Para'],
      ['metadata', 'Meta'],
      ['epilogue', 'Epi'],
      ['ultrasound', 'Ultra'],
      ['apostrophe', 'Apo'],
      ['admonish', 'Mon'],
      ['certificate', 'Cern'],
      ['antitoxin', 'Tox'],
      ['androcracy', 'Andro'],
      ['gynarchy', 'Gyn'],
      ['hologram', 'Hol'],
      ['iconoclast', 'Icon'],
      ['vicarious', 'Vice'],
      ['viceroy', 'Vice'],
    ];
    for (const [query, name] of uniqueHits) {
      const sections = buildIndexBrowseSections({ query });
      expect(indexMatchCount(sections), query).toBe(1);
      expect(sections.some((section) => section.roots.some((root) => root.root === name)), query).toBe(
        true,
      );
    }

    for (const [query, name] of [
      ['through', 'Per'],
      ['within', 'Intra'],
      ['stretch', 'Tend'],
      ['pour', 'Fus'],
      ['flee', 'Fug'],
      ['one who', 'Ist'],
      ['in place of', 'Vice'],
      ['beside', 'Para'],
      ['upon', 'Epi'],
      ['warn', 'Mon'],
      ['poison', 'Tox'],
      ['syn', 'Syn'],
      ['intra', 'Intra'],
      ['retro', 'Retro'],
      ['peri', 'Peri'],
      ['meta', 'Meta'],
      ['ultra', 'Ultra'],
      ['andro', 'Andro'],
      ['gyn', 'Gyn'],
    ] as const) {
      const sections = buildIndexBrowseSections({ query });
      expect(indexMatchCount(sections), query).toBeGreaterThanOrEqual(1);
      expect(sections.some((section) => section.roots.some((root) => root.root === name)), query).toBe(
        true,
      );
    }
  });
});
