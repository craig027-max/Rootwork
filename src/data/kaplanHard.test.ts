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
import { SCENES } from '../ui/scenes';
import { ROOTS, isRootFree, rootId } from './roots';

/**
 * Kaplan SAT/GRE hard set — paid Master (and a few AI Level) roots from the
 * Kaplan GRE word-root list that the catalog did not already hold.
 * Meanings stay kid-safe; quiz glosses keep the root meaning after the dash.
 */
const KAPLAN_HARD = [
  'Dign',
  'Dol',
  'Dub',
  'Dulc',
  'Fulg',
  'Hap',
  'Joc',
  'Lav',
  'Lud',
  'Moll',
  'Oner',
  'Palp',
  'Par',
  'Pau',
  'Quie',
  'Rami',
  'Rub',
  'Sag',
  'Salv',
  'Sua',
  'Summ',
  'Tac',
  'Ult',
  'Ut',
  'Verd',
  'Vil',
  'Ard',
  'Burs',
  'Pec',
  'Acer',
  'Ferv',
  'Lumin',
  'Null',
  'Put',
  'Rog',
  'Noc',
  'Fatu',
  'Nihil',
  'Torp',
  'Viru',
] as const;

const MEANINGS: Record<(typeof KAPLAN_HARD)[number], string> = {
  Dign: 'esteem',
  Dol: 'grief',
  Dub: 'doubt',
  Dulc: 'sweet',
  Fulg: 'shine',
  Hap: 'chance',
  Joc: 'joke',
  Lav: 'wash',
  Lud: 'play',
  Moll: 'soft',
  Oner: 'load',
  Palp: 'feel',
  Par: 'equal',
  Pau: 'few',
  Quie: 'quiet',
  Rami: 'branch',
  Rub: 'red',
  Sag: 'wise',
  Salv: 'save',
  Sua: 'urge',
  Summ: 'highest',
  Tac: 'silent',
  Ult: 'last',
  Ut: 'use',
  Verd: 'green',
  Vil: 'base',
  Ard: 'burn',
  Burs: 'purse',
  Pec: 'money',
  Acer: 'sharp',
  Ferv: 'boil',
  Lumin: 'light',
  Null: 'none',
  Put: 'think',
  Rog: 'ask',
  Noc: 'harm',
  Fatu: 'foolish',
  Nihil: 'nothing',
  Torp: 'numb',
  Viru: 'poison',
};

const SCENES_FOR: Record<(typeof KAPLAN_HARD)[number], string> = {
  Dign: 'honor',
  Dol: 'weep',
  Dub: 'doubt',
  Dulc: 'sugar',
  Fulg: 'glow',
  Hap: 'chance',
  Joc: 'joke',
  Lav: 'wash',
  Lud: 'play',
  Moll: 'soft',
  Oner: 'burden',
  Palp: 'feel',
  Par: 'equal',
  Pau: 'few',
  Quie: 'calm',
  Rami: 'tree',
  Rub: 'red',
  Sag: 'wisdom',
  Salv: 'save',
  Sua: 'drive',
  Summ: 'mountain',
  Tac: 'silent',
  Ult: 'end',
  Ut: 'use',
  Verd: 'green',
  Vil: 'harsh',
  Ard: 'flame',
  Burs: 'worth',
  Pec: 'worth',
  Acer: 'point',
  Ferv: 'heat',
  Lumin: 'light',
  Null: 'void',
  Put: 'mind',
  Rog: 'speak',
  Noc: 'bad',
  Fatu: 'foolish',
  Nihil: 'void',
  Torp: 'numb',
  Viru: 'poison',
};

const TIERS: Record<(typeof KAPLAN_HARD)[number], 4 | 5> = {
  Dign: 4,
  Dol: 4,
  Dub: 4,
  Dulc: 4,
  Fulg: 4,
  Hap: 4,
  Joc: 4,
  Lav: 4,
  Lud: 4,
  Moll: 4,
  Oner: 4,
  Palp: 4,
  Par: 4,
  Pau: 4,
  Quie: 4,
  Rami: 4,
  Rub: 4,
  Sag: 4,
  Salv: 4,
  Sua: 4,
  Summ: 4,
  Tac: 4,
  Ult: 4,
  Ut: 4,
  Verd: 4,
  Vil: 4,
  Ard: 4,
  Burs: 4,
  Pec: 4,
  Acer: 4,
  Ferv: 4,
  Lumin: 4,
  Null: 4,
  Put: 4,
  Rog: 4,
  Noc: 4,
  Fatu: 5,
  Nihil: 5,
  Torp: 5,
  Viru: 5,
};

/** First clause the feedback says after the kid answers. */
const WORD_INTRO: Record<string, string> = {
  Dignity: 'Dignity means a calm sense of self-respect.',
  Dignify: 'Dignify means to treat someone with real respect.',
  Indignant: 'Indignant means upset at something unfair.',
  Doleful: 'Doleful means heavy with sorrow.',
  Condolence: 'Condolence means a kind word shared in hard times.',
  Indolent: 'Indolent means avoiding effort and staying lazy.',
  Dubious: 'Dubious means hard to trust or believe.',
  Indubitable: 'Indubitable means so clear you cannot question it.',
  Dubiety: 'Dubiety means a feeling of uncertainty.',
  Dulcet: 'Dulcet means soft and pleasant to hear.',
  Dulcimer: 'Dulcimer means a stringed instrument with a gentle tone.',
  Dulcify: 'Dulcify means to make a sharp taste milder.',
  Effulgent: 'Effulgent means pouring out bright light.',
  Refulgent: 'Refulgent means glowing as if light bounced back.',
  Fulgent: 'Fulgent means bright and gleaming.',
  Happen: 'Happen means to take place without a plan.',
  Hapless: 'Hapless means stuck with bad luck.',
  Haphazard: 'Haphazard means done at random with no plan.',
  Jocular: 'Jocular means fond of kidding around.',
  Jocose: 'Jocose means playful and full of jests.',
  Jocund: 'Jocund means cheerful and lighthearted.',
  Lavatory: 'Lavatory means a room for cleaning up.',
  Lavish: 'Lavish means poured out in great plenty.',
  Ablution: 'Ablution means a careful rinse, often of the hands.',
  Prelude: 'Prelude means a short piece heard before the main work.',
  Interlude: 'Interlude means a short break between parts of a show.',
  Ludicrous: 'Ludicrous means so silly it feels like a gag.',
  Mollify: 'Mollify means to calm someone down.',
  Emollient: 'Emollient means a lotion that soothes dry skin.',
  Mollusk: 'Mollusk means an animal with a tender body, often in a shell.',
  Onerous: 'Onerous means hard and heavy to carry out.',
  Onus: 'Onus means the weight that rests on someone.',
  Exonerate: 'Exonerate means to free someone from blame.',
  Palpable: 'Palpable means so clear you can almost touch it.',
  Palpate: 'Palpate means to examine by pressing with the hands.',
  Palpitate: 'Palpitate means to beat fast, as a heart does.',
  Parity: 'Parity means a match in amount or status.',
  Disparate: 'Disparate means utterly unlike each other.',
  Compare: 'Compare means to set things side by side to judge them.',
  Paucity: 'Paucity means a scarcity of items.',
  Pauper: 'Pauper means a person with very little money.',
  Poverty: 'Poverty means the state of having very little.',
  Quiet: 'Quiet means free of noise and fuss.',
  Acquiesce: 'Acquiesce means to agree without a fight.',
  Quiescent: 'Quiescent means still and not active.',
  Ramify: 'Ramify means to split into spreading parts.',
  Ramification: 'Ramification means a spreading result of a choice.',
  Ramiform: 'Ramiform means shaped like a tree limb.',
  Ruby: 'Ruby means a deep crimson gemstone.',
  Rubicund: 'Rubicund means having rosy, flushed cheeks.',
  Rubric: 'Rubric means a heading once written in crimson ink.',
  Sage: 'Sage means a person known for deep judgment.',
  Sagacious: 'Sagacious means quick to notice and judge well.',
  Sapient: 'Sapient means showing good sense.',
  Salvage: 'Salvage means to rescue what can still be kept.',
  Salvation: 'Salvation means being rescued from danger.',
  Savior: 'Savior means someone who rescues others.',
  Persuade: 'Persuade means to win someone over with reasons.',
  Assuage: 'Assuage means to ease pain or worry.',
  Suave: 'Suave means smoothly polite and pleasing.',
  Summit: 'Summit means the peak of a mountain.',
  Summary: 'Summary means a short account of the main points.',
  Consummate: 'Consummate means complete and of peak skill.',
  Tacit: 'Tacit means understood without being said.',
  Taciturn: 'Taciturn means reserved and not talkative.',
  Reticent: 'Reticent means holding back from speaking freely.',
  Ultimate: 'Ultimate means the final and greatest of its kind.',
  Penultimate: 'Penultimate means second from the end.',
  Ulterior: 'Ulterior means beyond what is stated up front.',
  Reuse: 'Reuse means to put something to work again.',
  Utility: 'Utility means helpfulness in daily life.',
  Usurp: 'Usurp means to seize power that is not yours.',
  Verdant: 'Verdant means thick with growing plants.',
  Verdure: 'Verdure means fresh plant life in bloom.',
  Verdigris: 'Verdigris means a copper coating the color of plants.',
  Vilify: 'Vilify means to speak of someone as if they were worthless.',
  Vile: 'Vile means deeply unpleasant or low.',
  Revile: 'Revile means to attack with harsh, insulting words.',
  Ardent: 'Ardent means full of strong feeling.',
  Ardor: 'Ardor means warm, eager passion.',
  Arson: 'Arson means the crime of setting a fire on purpose.',
  Disburse: 'Disburse means to pay funds out.',
  Reimburse: 'Reimburse means to pay someone back.',
  Bursar: 'Bursar means the person who keeps a school’s money.',
  Pecuniary: 'Pecuniary means having to do with funds and pay.',
  Impecunious: 'Impecunious means having little or no cash.',
  Peculate: 'Peculate means to steal funds put in your care.',
  Noxious: 'Noxious means hurtful to health or morals.',
  Innocent: 'Innocent means free from guilt or blame.',
  Innocuous: 'Innocuous means safe and unlikely to upset.',
  Fatuous: 'Fatuous means silly in a smug way.',
  Infatuated: 'Infatuated means swept up in a crush that clouds sense.',
  Fatuity: 'Fatuity means empty-headed silliness that shows itself.',
  Annihilate: 'Annihilate means to wipe out completely.',
  Nihilism: 'Nihilism means a belief that life has no meaning.',
  Nil: 'Nil means zero; none at all.',
  Torpid: 'Torpid means slow and barely moving.',
  Torpor: 'Torpor means a dull, inactive state.',
  Torpedo: 'Torpedo means an underwater weapon named for the electric ray.',
  Virus: 'Virus means a tiny germ that can make you sick.',
  Virulent: 'Virulent means extremely harsh or toxic.',
  Virulence: 'Virulence means the power to cause harm.',
  Acerbic: 'Acerbic means harsh in tone or taste.',
  Acrid: 'Acrid means biting to the nose or tongue.',
  Exacerbate: 'Exacerbate means to make a problem more severe.',
  Fervent: 'Fervent means full of intense feeling.',
  Fervor: 'Fervor means warm, eager passion.',
  Effervescent: 'Effervescent means bubbly and lively.',
  Luminous: 'Luminous means giving off a soft glow.',
  Illuminate: 'Illuminate means to brighten a space or an idea.',
  Luminary: 'Luminary means a person who shines as a guide.',
  Nullify: 'Nullify means to cancel so it counts as nothing.',
  Nullity: 'Nullity means the state of having no force or value.',
  Annul: 'Annul means to wipe out a rule or decision.',
  Compute: 'Compute means to work out a number by careful reckoning.',
  Dispute: 'Dispute means to argue because views do not match.',
  Reputation: 'Reputation means what people keep believing about you.',
  Interrogate: 'Interrogate means to pose many careful questions.',
  Prerogative: 'Prerogative means a special right someone may claim.',
  Abrogate: 'Abrogate means to cancel a rule by authority.',
};

describe('Kaplan SAT/GRE hard set', () => {
  const by = Object.fromEntries(ROOTS.map((r) => [r.root, r]));

  it('adds forty paid Master/AI-Level roots around the existing Master and AI Level spine', () => {
    expect(KAPLAN_HARD).toHaveLength(40);
    const odont = ROOTS.findIndex((r) => r.root === 'Odont');
    const eu = ROOTS.findIndex((r) => r.root === 'Eu');
    const ptero = ROOTS.findIndex((r) => r.root === 'Ptero');
    expect(odont).toBeGreaterThan(0);
    expect(eu).toBeGreaterThan(odont);
    expect(ptero).toBeGreaterThan(eu);
    let prev = odont;
    for (const name of KAPLAN_HARD) {
      const root = by[name];
      expect(root, name).toBeDefined();
      expect(root!.t, name).toBe(TIERS[name]);
      expect(isRootFree(rootId(root!)), name).toBe(false);
      expect(root!.mean, name).toBe(MEANINGS[name]);
      expect(root!.scene, name).toBe(SCENES_FOR[name]);
      expect(SCENES[root!.scene], `${name} scene ${root!.scene}`).toBeTypeOf('function');
      expect(root!.words, name).toHaveLength(3);
      const i = ROOTS.findIndex((r) => r.root === name);
      expect(i, name).toBeGreaterThan(prev);
      if (TIERS[name] === 4) {
        expect(i, name).toBeLessThan(eu);
      } else {
        expect(i, name).toBeGreaterThan(ptero);
      }
      prev = i;
    }
    expect(ROOTS.length).toBe(441);
    expect(ROOTS.filter((r) => isRootFree(rootId(r)))).toHaveLength(26);
    expect(by.Eu!.t).toBe(5);
    expect(ROOTS.findIndex((r) => r.root === 'Fatu')).toBeGreaterThan(ptero);
  });

  it('keeps classical origins for the Kaplan batch', () => {
    expect(by.Dign!.org).toBe('Latin dignus');
    expect(by.Dol!.org).toBe('Latin dolēre');
    expect(by.Dub!.org).toBe('Latin dubius');
    expect(by.Dulc!.org).toBe('Latin dulcis');
    expect(by.Fulg!.org).toBe('Latin fulgēre');
    expect(by.Hap!.org).toBe('Old Norse happ');
    expect(by.Joc!.org).toBe('Latin jocus');
    expect(by.Lav!.org).toBe('Latin lavāre');
    expect(by.Lud!.org).toBe('Latin lūdere');
    expect(by.Moll!.org).toBe('Latin mollis');
    expect(by.Oner!.org).toBe('Latin onus');
    expect(by.Palp!.org).toBe('Latin palpāre');
    expect(by.Par!.org).toBe('Latin pār');
    expect(by.Pau!.org).toBe('Latin paucus');
    expect(by.Quie!.org).toBe('Latin quiēs');
    expect(by.Rami!.org).toBe('Latin rāmus');
    expect(by.Rub!.org).toBe('Latin ruber');
    expect(by.Sag!.org).toBe('Latin sagāx');
    expect(by.Salv!.org).toBe('Latin salvāre');
    expect(by.Sua!.org).toBe('Latin suādēre');
    expect(by.Summ!.org).toBe('Latin summus');
    expect(by.Tac!.org).toBe('Latin tacēre');
    expect(by.Ult!.org).toBe('Latin ultimus');
    expect(by.Ut!.org).toBe('Latin ūtī');
    expect(by.Verd!.org).toBe('Latin viridis');
    expect(by.Vil!.org).toBe('Latin vīlis');
    expect(by.Ard!.org).toBe('Latin ārdēre');
    expect(by.Burs!.org).toBe('Latin bursa');
    expect(by.Pec!.org).toBe('Latin pecūnia');
    expect(by.Acer!.org).toBe('Latin ācer');
    expect(by.Ferv!.org).toBe('Latin fervēre');
    expect(by.Lumin!.org).toBe('Latin lūmen');
    expect(by.Null!.org).toBe('Latin nūllus');
    expect(by.Put!.org).toBe('Latin putāre');
    expect(by.Rog!.org).toBe('Latin rogāre');
    expect(by.Noc!.org).toBe('Latin nocēre');
    expect(by.Fatu!.org).toBe('Latin fatuus');
    expect(by.Nihil!.org).toBe('Latin nihil');
    expect(by.Torp!.org).toBe('Latin torpēre');
    expect(by.Viru!.org).toBe('Latin vīrus');
  });

  it('keeps the everyday clause in the quiz and the root meaning after the dash', () => {
    const samples: Array<[(typeof KAPLAN_HARD)[number], string, string]> = [
      ['Dign', 'Dignity', 'A calm sense of self-respect'],
      ['Dol', 'Doleful', 'Heavy with sorrow'],
      ['Dub', 'Dubious', 'Hard to trust or believe'],
      ['Dulc', 'Dulcet', 'Soft and pleasant to hear'],
      ['Hap', 'Happen', 'To take place without a plan'],
      ['Lav', 'Lavish', 'Poured out in great plenty'],
      ['Lud', 'Prelude', 'A short piece heard before the main work'],
      ['Moll', 'Mollify', 'To calm someone down'],
      ['Oner', 'Onus', 'The weight that rests on someone'],
      ['Par', 'Parity', 'A match in amount or status'],
      ['Pau', 'Paucity', 'A scarcity of items'],
      ['Quie', 'Quiet', 'Free of noise and fuss'],
      ['Rub', 'Ruby', 'A deep crimson gemstone'],
      ['Salv', 'Salvage', 'To rescue what can still be kept'],
      ['Summ', 'Summit', 'The peak of a mountain'],
      ['Tac', 'Tacit', 'Understood without being said'],
      ['Ult', 'Ultimate', 'The final and greatest of its kind'],
      ['Ut', 'Reuse', 'To put something to work again'],
      ['Verd', 'Verdant', 'Thick with growing plants'],
      ['Vil', 'Vilify', 'To speak of someone as if they were worthless'],
      ['Nihil', 'Annihilate', 'To wipe out completely'],
      ['Torp', 'Torpid', 'Slow and barely moving'],
      ['Viru', 'Virus', 'A tiny germ that can make you sick'],
      ['Acer', 'Acerbic', 'Harsh in tone or taste'],
      ['Ferv', 'Fervent', 'Full of intense feeling'],
      ['Lumin', 'Luminous', 'Giving off a soft glow'],
      ['Null', 'Nullify', 'To cancel so it counts as nothing'],
      ['Put', 'Compute', 'To work out a number by careful reckoning'],
      ['Rog', 'Interrogate', 'To pose many careful questions'],
    ];
    for (const [name, word, gloss] of samples) {
      const entry = by[name]!.words.find((w) => w.w === word)!;
      expect(quizGloss(entry.d), word).toBe(gloss);
      expect(entry.d, word).toContain(MEANINGS[name]);
      expect(quizGloss(entry.d)!.toLowerCase(), word).not.toContain(MEANINGS[name].toLowerCase());
      expect(glossSaysMean(MEANINGS[name], gloss), word).toBe(false);
    }
  });

  it('does not let another name of the meaning sit as a rival answer', () => {
    expect(glossSaysMean('esteem', 'A calm sense of self-respect')).toBe(false);
    expect(glossSaysMean('esteem', 'A thing of esteem')).toBe(true);
    expect(glossSaysMean('grief', 'Heavy with sorrow')).toBe(false);
    expect(glossSaysMean('doubt', 'Hard to trust or believe')).toBe(false);
    expect(glossSaysMean('chance', 'To take place without a plan')).toBe(false);
    expect(glossSaysMean('chance', 'By chance')).toBe(true);
    expect(glossSaysMean('wash', 'A room for cleaning up')).toBe(false);
    expect(glossSaysMean('play', 'A short piece heard before the main work')).toBe(false);
    expect(glossSaysMean('soft', 'To calm someone down')).toBe(false);
    expect(glossSaysMean('load', 'The weight that rests on someone')).toBe(false);
    expect(glossSaysMean('equal', 'A match in amount or status')).toBe(false);
    expect(glossSaysMean('few', 'A scarcity of items')).toBe(false);
    expect(glossSaysMean('quiet', 'Free of noise and fuss')).toBe(false);
    expect(glossSaysMean('quiet', 'Stay quiet')).toBe(true);
    expect(glossSaysMean('red', 'A deep crimson gemstone')).toBe(false);
    expect(glossSaysMean('save', 'To rescue what can still be kept')).toBe(false);
    expect(glossSaysMean('highest', 'The peak of a mountain')).toBe(false);
    expect(glossSaysMean('silent', 'Understood without being said')).toBe(false);
    expect(glossSaysMean('last', 'The final and greatest of its kind')).toBe(false);
    expect(glossSaysMean('use', 'To put something to work again')).toBe(false);
    expect(glossSaysMean('green', 'Thick with growing plants')).toBe(false);
    expect(glossSaysMean('poison', 'A tiny germ that can make you sick')).toBe(false);
    expect(glossSaysMean('poison', 'Full of poison')).toBe(true);
    expect(glossSaysMean('nothing', 'To wipe out completely')).toBe(false);
    expect(glossSaysMean('numb', 'Slow and barely moving')).toBe(false);
  });

  it('keeps the meaning off the intro and teaches it after the answer', () => {
    for (const name of KAPLAN_HARD) {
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

  it('speaks the new Kaplan roots as sounds a kid can hear', () => {
    expect(speakablePronunciation('DIG-nin')).toBe('digg nin');
    expect(speakablePronunciation('DOHL')).toBe('dole');
    expect(speakablePronunciation('DULS')).toBe('dulse');
    expect(speakablePronunciation('LOOD')).toBe('lude');
    expect(speakablePronunciation('NYE-hil')).toBe('nigh hil');
    expect(speakablePronunciation('SWAH')).toBe('swah');
    expect(speakablePronunciation('VURD')).toBe('verd');
    expect(speakablePronunciation('VEER-oo')).toBe('veer oo');
    expect(speakablePronunciation('AY-ser')).toBe('ay ser');
    expect(speakablePronunciation('FURV')).toBe('furv');
    expect(speakablePronunciation('LOO-min')).toBe('loo min');
    expect(speakablePronunciation('NUL')).toBe('nul');
    expect(speakablePronunciation('ROG')).toBe('rog');
    expect(speakablePronunciation('KWEE')).toBe('kwee');
    expect(speakablePronunciation('ROOB')).toBe('rube');
    expect(speakablePronunciation('suh-LOO')).toBe('suh loo');
    expect(utteranceText('Dub', 'DUB')).toBe(
      `Dub. ${HEAR_BEAT_PAUSE} dub. ${HEAR_BEAT_PAUSE} The letters D. U. B.`,
    );
    expect(yesUtteranceText('Verd', 'green')).toBe('Yes — Verd means green.');
    expect(yesUtteranceText('Ut', 'use')).toBe('Yes — Ut means use.');
  });

  it('lets a family find the new Kaplan words and meanings', () => {
    const uniqueHits: Array<[string, string]> = [
      ['dignity', 'Dign'],
      ['indolent', 'Dol'],
      ['dubious', 'Dub'],
      ['dulcet', 'Dulc'],
      ['effulgent', 'Fulg'],
      ['hapless', 'Hap'],
      ['jocular', 'Joc'],
      ['lavish', 'Lav'],
      ['ludicrous', 'Lud'],
      ['mollify', 'Moll'],
      ['onerous', 'Oner'],
      ['palpable', 'Palp'],
      ['parity', 'Par'],
      ['paucity', 'Pau'],
      ['acquiesce', 'Quie'],
      ['ramify', 'Rami'],
      ['rubicund', 'Rub'],
      ['sagacious', 'Sag'],
      ['salvage', 'Salv'],
      ['assuage', 'Sua'],
      ['summit', 'Summ'],
      ['taciturn', 'Tac'],
      ['penultimate', 'Ult'],
      ['usurp', 'Ut'],
      ['verdant', 'Verd'],
      ['vilify', 'Vil'],
      ['ardent', 'Ard'],
      ['bursar', 'Burs'],
      ['pecuniary', 'Pec'],
      ['acerbic', 'Acer'],
      ['effervescent', 'Ferv'],
      ['luminary', 'Lumin'],
      ['nullify', 'Null'],
      ['compute', 'Put'],
      ['interrogate', 'Rog'],
      ['noxious', 'Noc'],
      ['fatuous', 'Fatu'],
      ['annihilate', 'Nihil'],
      ['torpid', 'Torp'],
      ['virulent', 'Viru'],
    ];
    for (const [query, name] of uniqueHits) {
      const sections = buildIndexBrowseSections({ query });
      expect(indexMatchCount(sections), query).toBe(1);
      expect(sections.some((section) => section.roots.some((root) => root.root === name)), query).toBe(
        true,
      );
    }

    for (const [query, name] of [
      ['grief', 'Dol'],
      ['doubt', 'Dub'],
      ['chance', 'Hap'],
      ['joke', 'Joc'],
      ['wash', 'Lav'],
      ['soft', 'Moll'],
      ['load', 'Oner'],
      ['few', 'Pau'],
      ['branch', 'Rami'],
      ['save', 'Salv'],
      ['silent', 'Tac'],
      ['purse', 'Burs'],
      ['sharp', 'Acer'],
      ['boil', 'Ferv'],
      ['none', 'Null'],
      ['think', 'Put'],
      ['ask', 'Rog'],
      ['foolish', 'Fatu'],
      ['numb', 'Torp'],
      ['poison', 'Viru'],
      ['harm', 'Noc'],
    ] as const) {
      const sections = buildIndexBrowseSections({ query });
      expect(indexMatchCount(sections), query).toBeGreaterThanOrEqual(1);
      expect(sections.some((section) => section.roots.some((root) => root.root === name)), query).toBe(
        true,
      );
    }
  });
});
