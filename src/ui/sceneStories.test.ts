import { describe, expect, it } from 'vitest';
import { SCENES } from './scenes';
import { sceneForRoot } from './sceneForRoot';

type Call = { fn: string; args: unknown[] };

/** A recording canvas stub: every method call is kept so a test can read what was drawn. */
function recorder(): { ctx: CanvasRenderingContext2D; calls: Call[] } {
  const calls: Call[] = [];
  const grad = { addColorStop: () => undefined };
  const state: Record<string, unknown> = {};
  const ctx = new Proxy(state, {
    get(target, prop: string) {
      if (prop in target) return target[prop];
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => grad;
      return (...args: unknown[]) => {
        calls.push({ fn: prop, args });
      };
    },
    set(target, prop: string, value) {
      target[prop] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}

const pal = ['45,212,191', '20,184,166'];

/** One row per story scene: its root, derived words, banned meaning word, and a moment full of particles. */
const STORIES = [
  { root: 'Bio', key: 'bio', words: ['Biology', 'Biography', 'Biodegradable'], banned: /\blife\b|\bliving\b/, particlesAt: 1.7, minDots: 12 },
  { root: 'Aqua', key: 'aqua', words: ['Aquarium', 'Aquatic', 'Aqueduct'], banned: /\bwater\b/, particlesAt: 2.2, minDots: 10 },
  { root: 'Photo', key: 'photo', words: ['Photograph', 'Photosynthesis', 'Photon'], banned: /\blight\b/, particlesAt: 2.6, minDots: 12 },
  { root: 'Therm', key: 'therm', words: ['Thermometer', 'Thermal', 'Thermostat'], banned: /\bheat\b|\bhot\b/, particlesAt: 2.6, minDots: 12 },
  { root: 'Geo', key: 'geo', words: ['Geography', 'Geology', 'Geothermal'], banned: /\bearth\b/, particlesAt: 2.0, minDots: 12 },
  { root: 'Tele', key: 'tele', words: ['Telephone', 'Telescope', 'Television'], banned: /\bfar\b/, particlesAt: 2.6, minDots: 12 },
  { root: 'Graph', key: 'graph', words: ['Autograph', 'Paragraph', 'Graphic'], banned: /\bwrite\b|\bwriting\b/, particlesAt: 2.5, minDots: 10 },
  { root: 'Scope', key: 'scope', words: ['Microscope', 'Telescope', 'Periscope'], banned: /\blook\b|\bsee\b/, particlesAt: 0.8, minDots: 12 },
  { root: 'Phon', key: 'phon', words: ['Telephone', 'Microphone', 'Symphony'], banned: /\bsound\b/, particlesAt: 2.05, minDots: 12 },
  { root: 'Port', key: 'port', words: ['Transport', 'Portable', 'Import'], banned: /\bcarry\b/, particlesAt: 2.0, minDots: 6 },
  { root: 'Dict', key: 'dict', words: ['Dictionary', 'Predict', 'Dictate'], banned: /\bspeak\b|\bsay\b/, particlesAt: 1.9, minDots: 8 },
  { root: 'Struct', key: 'struct', words: ['Structure', 'Construct', 'Instruct'], banned: /\bbuild\b/, particlesAt: 1.05, minDots: 6 },
  { root: 'Uni', key: 'uni', words: ['Unicorn', 'Unicycle', 'Uniform'], banned: /\bone\b/, particlesAt: 0.9, minDots: 12 },
  { root: 'Bi', key: 'bi', words: ['Bicycle', 'Binoculars', 'Bilingual'], banned: /\btwo\b/, particlesAt: 3.4, minDots: 4 },
  { root: 'Tri', key: 'tri', words: ['Triangle', 'Tripod', 'Tricycle'], banned: /\bthree\b/, particlesAt: 3.4, minDots: 4 },
  { root: 'Trans', key: 'trans', words: ['Translate', 'Transfer', 'Transparent'], banned: /\bacross\b/, particlesAt: 3.4, minDots: 4 },
  { root: 'Sub', key: 'sub', words: ['Submarine', 'Subway', 'Submerge'], banned: /\bunder\b|\bbelow\b/, particlesAt: 3.2, minDots: 8 },
  { root: 'Ped', key: 'ped', words: ['Pedal', 'Pedestrian', 'Pedestal'], banned: /\bfoot\b|\bfeet\b/, particlesAt: 3.2, minDots: 6 },
  { root: 'Pre', key: 'pre', words: ['Preview', 'Predict', 'Prevent'], banned: /\bbefore\b/, particlesAt: 4.0, minDots: 8 },
  { root: 'Re', key: 're', words: ['Return', 'Replay', 'Rewind'], banned: /\bagain\b/, particlesAt: 3.0, minDots: 3 },
  { root: 'Anim', key: 'anim', words: ['Animal', 'Animate', 'Unanimous'], banned: /\blife\b|\bliving\b|\balive\b/, particlesAt: 3.0, minDots: 6 },
  { root: 'Dec', key: 'dec', words: ['Decagon', 'Decathlon', 'December'], banned: /\bten\b|\b10\b/, particlesAt: 2.0, minDots: 8 },
  { root: 'Flor', key: 'flor', words: ['Floral', 'Florist', 'Flora'], banned: /\bflower\b/, particlesAt: 4.2, minDots: 8 },
  { root: 'Avi', key: 'avi', words: ['Aviary', 'Avian', 'Aviation'], banned: /\bbird\b/, particlesAt: 3.0, minDots: 3 },
  { root: 'Digit', key: 'digit', words: ['Digital', 'Digitize', 'Digitate'], banned: /\bfinger\b|\btoe\b/, particlesAt: 3.6, minDots: 6 },
  { root: 'Multi', key: 'multi', words: ['Multiply', 'Multiple', 'Multimedia'], banned: /\bmany\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Cent', key: 'cent', words: ['Century', 'Centipede', 'Percent'], banned: /\bhundred\b|100/, particlesAt: 3.9, minDots: 16 },
  { root: 'Rupt', key: 'rupt', words: ['Erupt', 'Interrupt', 'Rupture'], banned: /\bbreak\b/, particlesAt: 3.0, minDots: 10 },
  { root: 'Manu', key: 'manu', words: ['Manual', 'Manufacture', 'Manicure'], banned: /\bhand\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Equ', key: 'equ', words: ['Equal', 'Equator', 'Equation'], banned: /\bsame\b|\bbalance\b/, particlesAt: 3.45, minDots: 4 },
  { root: 'Min', key: 'min', words: ['Minimum', 'Miniature', 'Minor'], banned: /\bsmall\b|\btiny\b/, particlesAt: 1.75, minDots: 6 },
  { root: 'Dis', key: 'dis', words: ['Disappear', 'Disagree', 'Disconnect'], banned: /\bapart\b/, particlesAt: 2.0, minDots: 12 },
  { root: 'Mis', key: 'mis', words: ['Mistake', 'Misspell', 'Misbehave'], banned: /\bwrong\b/, particlesAt: 2.4, minDots: 6 },
  { root: 'Co', key: 'co', words: ['Cooperate', 'Coexist', 'Coworker'], banned: /\btogether\b/, particlesAt: 3.3, minDots: 6 },
  { root: 'Mot', key: 'mot', words: ['Motion', 'Motor', 'Promote'], banned: /\bmove\b/, particlesAt: 2.5, minDots: 4 },
  { root: 'Inter', key: 'inter', words: ['International', 'Interact', 'Interstate'], banned: /\bbetween\b/, particlesAt: 3.4, minDots: 4 },
  { root: 'Super', key: 'super', words: ['Superhero', 'Superior', 'Supervise'], banned: /\babove\b/, particlesAt: 2.2, minDots: 8 },
  { root: 'Semi', key: 'semi', words: ['Semicircle', 'Semifinal', 'Semicolon'], banned: /\bhalf\b/, particlesAt: 2.6, minDots: 8 },
  { root: 'Anti', key: 'anti', words: ['Antifreeze', 'Antibiotic', 'Antidote'], banned: /\bagainst\b/, particlesAt: 2.6, minDots: 8 },
  { root: 'Form', key: 'form', words: ['Transform', 'Reform', 'Formula'], banned: /\bshape\b/, particlesAt: 0.6, minDots: 12 },
  { root: 'Fort', key: 'fort', words: ['Fort', 'Fortress', 'Fortify'], banned: /\bstrong\b/, particlesAt: 3.75, minDots: 4 },
  { root: 'Circum', key: 'circum', words: ['Circumference', 'Circumnavigate', 'Circumstance'], banned: /\baround\b/, particlesAt: 1.6, minDots: 12 },
  { root: 'Contra', key: 'contra', words: ['Contradict', 'Contrary', 'Contrast'], banned: /\bagainst\b/, particlesAt: 1.3, minDots: 8 },
  { root: 'Fract', key: 'fract', words: ['Fraction', 'Fracture', 'Infraction'], banned: /\bbreak\b/, particlesAt: 2.7, minDots: 10 },
  { root: 'Sect', key: 'sect', words: ['Section', 'Dissect', 'Intersect'], banned: /\bcut\b/, particlesAt: 2.3, minDots: 8 },
  { root: 'Quad', key: 'quad', words: ['Quadrilateral', 'Quadruped', 'Quadruple'], banned: /\bfour\b|4/, particlesAt: 3.3, minDots: 4 },
  { root: 'Pent', key: 'pent', words: ['Pentagon', 'Pentathlon', 'Pentameter'], banned: /\bfive\b|5/, particlesAt: 2.0, minDots: 8 },
  { root: 'Hex', key: 'hex', words: ['Hexagon', 'Hexapod', 'Hexameter'], banned: /\bsix\b|6/, particlesAt: 2.0, minDots: 8 },
  { root: 'Sept', key: 'sept', words: ['September', 'Septet', 'Septuple'], banned: /\bseven\b|7/, particlesAt: 1.0, minDots: 12 },
  { root: 'Oct', key: 'oct', words: ['Octagon', 'Octopus', 'October'], banned: /\beight\b|8/, particlesAt: 3.6, minDots: 12 },
  { root: 'Mill', key: 'mill', words: ['Millennium', 'Millipede', 'Millimeter'], banned: /\bthousand\b|1000/, particlesAt: 2.2, minDots: 40 },
  { root: 'Gon', key: 'gon', words: ['Polygon', 'Pentagon', 'Hexagon'], banned: /\bangle\b/, particlesAt: 2.5, minDots: 6 },
  { root: 'Later', key: 'later', words: ['Lateral', 'Equilateral', 'Bilateral'], banned: /\bside\b/, particlesAt: 2.4, minDots: 6 },
  { root: 'Rect', key: 'rect', words: ['Rectangle', 'Erect', 'Rectify'], banned: /\bstraight\b/, particlesAt: 2.3, minDots: 6 },
  { root: 'Prim', key: 'prim', words: ['Primary', 'Primer', 'Primitive'], banned: /\bfirst\b/, particlesAt: 2.3, minDots: 10 },
  { root: 'Post', key: 'post', words: ['Postpone', 'Postscript', 'Postwar'], banned: /\bafter\b/, particlesAt: 1.2, minDots: 12 },
  { root: 'Herb', key: 'herb', words: ['Herbivore', 'Herbal', 'Herbarium'], banned: /\bplant\b/, particlesAt: 3.8, minDots: 6 },
  { root: 'Chlor', key: 'chlor', words: ['Chlorophyll', 'Chloroplast', 'Chlorine'], banned: /\bgreen\b/, particlesAt: 3.9, minDots: 4 },
  { root: 'Dendr', key: 'dendr', words: ['Philodendron', 'Rhododendron', 'Dendrite'], banned: /\btree\b/, particlesAt: 3.6, minDots: 16 },
  { root: 'Vor', key: 'vor', words: ['Carnivore', 'Herbivore', 'Omnivore'], banned: /\beat\b/, particlesAt: 1.6, minDots: 6 },
  { root: 'Saur', key: 'saur', words: ['Dinosaur', 'Stegosaurus', 'Pterosaur'], banned: /\blizard\b/, particlesAt: 0.7, minDots: 8 },
  { root: 'Luna', key: 'luna', words: ['Lunar', 'Lunate', 'Lunation'], banned: /\bmoon\b/, particlesAt: 2.5, minDots: 12 },
  { root: 'Noct', key: 'noct', words: ['Nocturnal', 'Nocturne', 'Noctilucent'], banned: /\bnight\b/, particlesAt: 3.9, minDots: 8 },
  { root: 'Nimb', key: 'nimb', words: ['Nimbus', 'Cumulonimbus', 'Nimbostratus'], banned: /\bcloud\b/, particlesAt: 1.5, minDots: 6 },
  { root: 'Alb', key: 'alb', words: ['Albino', 'Albumen', 'Albedo'], banned: /\bwhite\b/, particlesAt: 2.5, minDots: 14 },
  { root: 'Seism', key: 'seism', words: ['Seismic', 'Seismograph', 'Seismology'], banned: /\bquake\b/, particlesAt: 2.0, minDots: 8 },
  { root: 'Ocul', key: 'ocul', words: ['Ocular', 'Binoculars', 'Oculist'], banned: /\beye\b/, particlesAt: 3.6, minDots: 4 },
  { root: 'Aur', key: 'aur', words: ['Aural', 'Auricle', 'Binaural'], banned: /\bear\b/, particlesAt: 2.0, minDots: 12 },
  { root: 'Lingu', key: 'lingu', words: ['Linguist', 'Bilingual', 'Multilingual'], banned: /\btongue\b/, particlesAt: 3.0, minDots: 4 },
  { root: 'Gust', key: 'gust', words: ['Gusto', 'Disgust', 'Gustatory'], banned: /\btaste\b/, particlesAt: 2.3, minDots: 8 },
  { root: 'Capit', key: 'capit', words: ['Capital', 'Capitol', 'Recapitulate'], banned: /\bhead\b/, particlesAt: 2.2, minDots: 10 },
  { root: 'Cerebr', key: 'cerebr', words: ['Cerebral', 'Cerebrum', 'Cerebrospinal'], banned: /\bbrain\b/, particlesAt: 2.2, minDots: 3 },
  { root: 'Dent', key: 'dent', words: ['Dentist', 'Dental', 'Trident'], banned: /\btooth\b/, particlesAt: 2.3, minDots: 6 },
  { root: 'Brachi', key: 'brachi', words: ['Brachial', 'Brachiate', 'Brachiosaurus'], banned: /\barm\b/, particlesAt: 2.5, minDots: 4 },
  { root: 'Gastr', key: 'gastr', words: ['Gastric', 'Gastronomy', 'Gastropod'], banned: /\bstomach\b/, particlesAt: 1.6, minDots: 4 },
  { root: 'Pulmo', key: 'pulmo', words: ['Pulmonary', 'Pulmonology', 'Cardiopulmonary'], banned: /\blungs?\b/, particlesAt: 2.2, minDots: 4 },
  { root: 'Pod', key: 'pod', words: ['Tripod', 'Arthropod', 'Podiatrist'], banned: /\bfoot\b|\bfeet\b/, particlesAt: 1.4, minDots: 4 },
  { root: 'Dom', key: 'dom', words: ['Domestic', 'Domicile', 'Dome'], banned: /\bhouse\b|\bhome\b/, particlesAt: 2.5, minDots: 3 },
  { root: 'Famil', key: 'famil', words: ['Family', 'Familiar', 'Familiarize'], banned: /\brelatives\b/, particlesAt: 3.2, minDots: 3 },
  { root: 'Frater', key: 'frater', words: ['Fraternal', 'Fraternity', 'Fraternize'], banned: /\bbrothers?\b/, particlesAt: 2.5, minDots: 8 },
  { root: 'Sen', key: 'sen', words: ['Senior', 'Senate', 'Seniority'], banned: /\bold\b|\belder\b/, particlesAt: 3.0, minDots: 4 },
  { root: 'Juven', key: 'juven', words: ['Juvenile', 'Rejuvenate', 'Juvenility'], banned: /\byoung\b|\byouth\b/, particlesAt: 2.2, minDots: 8 },
  { root: 'Ami', key: 'ami', words: ['Amity', 'Amicable', 'Amicability'], banned: /\bfriends?\b|\bfriendly\b/, particlesAt: 2.0, minDots: 12 },
  { root: 'Pac', key: 'pac', words: ['Pacify', 'Pacific', 'Pacifist'], banned: /\bpeace(ful)?\b/, particlesAt: 1.0, minDots: 4 },
  { root: 'Doc', key: 'doc', words: ['Doctor', 'Document', 'Docent'], banned: /\bteach(er)?\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Schol', key: 'schol', words: ['Scholar', 'Scholastic', 'Scholarship'], banned: /\bschool(ing)?\b/, particlesAt: 0.9, minDots: 4 },
  { root: 'Via', key: 'via', words: ['Viaduct', 'Deviate', 'Trivial'], banned: /\broad\b|\broute\b/, particlesAt: 2.6, minDots: 4 },
  { root: 'Medi', key: 'medi', words: ['Medium', 'Median', 'Mediterranean'], banned: /\bmiddle\b|\bcenter\b/, particlesAt: 3.2, minDots: 8 },
  { root: 'San', key: 'san', words: ['Sane', 'Sanitary', 'Insane'], banned: /\bhealthy?\b/, particlesAt: 1.4, minDots: 4 },
  { root: 'Can', key: 'can', words: ['Canine', 'Canid', 'Canary'], banned: /\bdog\b|\bhound\b/, particlesAt: 2.8, minDots: 3 },
  { root: 'Fel', key: 'fel', words: ['Feline', 'Felid', 'Felis'], banned: /\bcats?\b/, particlesAt: 1.9, minDots: 4 },
  { root: 'Hipp', key: 'hipp', words: ['Hippopotamus', 'Hippocampus', 'Hippodrome'], banned: /\bhorses?\b/, particlesAt: 2.5, minDots: 4 },
  { root: 'Porc', key: 'porc', words: ['Porcine', 'Porcupine', 'Porcelain'], banned: /\bpig|\bswine\b/, particlesAt: 2.6, minDots: 8 },
  { root: 'Capr', key: 'capr', words: ['Caprine', 'Capricorn', 'Capricious'], banned: /\bgoats?\b/, particlesAt: 2.0, minDots: 4 },
  { root: 'Taur', key: 'taur', words: ['Taurus', 'Taurean', 'Minotaur'], banned: /\bbulls?\b/, particlesAt: 1.6, minDots: 5 },
  { root: 'Api', key: 'api', words: ['Apiary', 'Apian', 'Apiculture'], banned: /\bbees?\b/, particlesAt: 1.5, minDots: 4 },
  { root: 'Pisc', key: 'pisc', words: ['Pisces', 'Piscine', 'Piscivore'], banned: /\bfish(es)?\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Urs', key: 'urs', words: ['Ursine', 'Ursa', 'Ursus'], banned: /\bbears?\b/, particlesAt: 2.0, minDots: 12 },
  { root: 'Leon', key: 'leon', words: ['Leo', 'Leonine', 'Chameleon'], banned: /\blions?\b/, particlesAt: 2.6, minDots: 6 },
  { root: 'Ovi', key: 'ovi', words: ['Oviparous', 'Oviduct', 'Oviform'], banned: /\beggs?\b/, particlesAt: 1.9, minDots: 6 },
  { root: 'Corn', key: 'corn', words: ['Unicorn', 'Cornucopia', 'Capricorn'], banned: /\bhorns?\b/, particlesAt: 1.9, minDots: 3 },
  { root: 'Lact', key: 'lact', words: ['Lactose', 'Lactation', 'Lacteal'], banned: /\bmilky?\b/, particlesAt: 1.6, minDots: 4 },
  { root: 'Fruct', key: 'fruct', words: ['Fructose', 'Fructify', 'Fructivorous'], banned: /\bfruits?\b/, particlesAt: 2.6, minDots: 4 },
  { root: 'Gran', key: 'gran', words: ['Granola', 'Granary', 'Pomegranate'], banned: /\bgrains?\b/, particlesAt: 2.4, minDots: 6 },
  { root: 'Mel', key: 'mel', words: ['Mellifluous', 'Melissa', 'Melliferous'], banned: /\bhoneys?\b/, particlesAt: 2, minDots: 2 },
  { root: 'Ole', key: 'ole', words: ['Petroleum', 'Linoleum', 'Oleaginous'], banned: /\boils?\b/, particlesAt: 1.6, minDots: 3 },
  { root: 'Sacchar', key: 'sacchar', words: ['Saccharide', 'Saccharin', 'Saccharine'], banned: /\bsugars?\b/, particlesAt: 2, minDots: 4 },
  { root: 'Flam', key: 'flam', words: ['Flammable', 'Flamingo', 'Inflame'], banned: /\bflames?|\bblaze\b/, particlesAt: 0.8, minDots: 6 },
  { root: 'Fum', key: 'fum', words: ['Fume', 'Perfume', 'Fumigate'], banned: /\bsmoke|\bsmoky\b/, particlesAt: 2, minDots: 3 },
  { root: 'Cand', key: 'cand', words: ['Candle', 'Incandescent', 'Candidate'], banned: /\bglow(ing)?\b/, particlesAt: 0.65, minDots: 3 },
  { root: 'Foc', key: 'foc', words: ['Focus', 'Focal', 'Focaccia'], banned: /\bhearths?\b/, particlesAt: 2.6, minDots: 3 },
  { root: 'Bib', key: 'bib', words: ['Imbibe', 'Bib', 'Bibulous'], banned: /\bdrinks?\b/, particlesAt: 2.6, minDots: 3 },
  { root: 'Tex', key: 'tex', words: ['Textile', 'Texture', 'Context'], banned: /\bweave|\bwoven\b/, particlesAt: 2.4, minDots: 3 },
  { root: 'Fil', key: 'fil', words: ['Filament', 'Filigree', 'Profile'], banned: /\bthread|\bstrand\b/, particlesAt: 4.2, minDots: 12 },
  { root: 'Lin', key: 'lin', words: ['Linen', 'Linseed', 'Linnet'], banned: /\bflax(en)?\b/, particlesAt: 2, minDots: 6 },
  { root: 'Vest', key: 'vest', words: ['Vestment', 'Vest', 'Invest'], banned: /\bclothing|\bgarments?\b/, particlesAt: 2.6, minDots: 3 },
  { root: 'Plic', key: 'plic', words: ['Explicit', 'Implicit', 'Complicate'], banned: /\bfold|\bcrease\b/, particlesAt: 3.2, minDots: 6 },
  { root: 'Cinct', key: 'cinct', words: ['Cincture', 'Precinct', 'Succinct'], banned: /\bbelt|\bgirdle\b/, particlesAt: 2.9, minDots: 8 },
  { root: 'Strict', key: 'strict', words: ['Restrict', 'Strict', 'Constrict'], banned: /\btight|\btaut\b/, particlesAt: 2.3, minDots: 8 },
  { root: 'Tect', key: 'tect', words: ['Protect', 'Detect', 'Detective'], banned: /\bcover|\blid\b/, particlesAt: 0.8, minDots: 12 },
  { root: 'Punct', key: 'punct', words: ['Puncture', 'Punctual', 'Punctuation'], banned: /\bpoints?|\bdots?\b/, particlesAt: 2.6, minDots: 12 },
  { root: 'Acu', key: 'acu', words: ['Acute', 'Acumen', 'Acupuncture'], banned: /\bneedles?\b/, particlesAt: 2, minDots: 3 },
  { root: 'Lig', key: 'lig', words: ['Ligament', 'Ligature', 'Oblige'], banned: /\bties?|\bbinding\b/, particlesAt: 2.6, minDots: 8 },
  { root: 'Nod', key: 'nod', words: ['Node', 'Nodule', 'Nodal'], banned: /\bknots?|\btangle\b/, particlesAt: 2.6, minDots: 8 },
  { root: 'Mont', key: 'mont', words: ['Vermont', 'Montana', 'Piedmont'], banned: /\bmountains?|\bpeaks?\b/, particlesAt: 2.8, minDots: 4 },
  { root: 'Insul', key: 'insul', words: ['Peninsula', 'Insulate', 'Insulin'], banned: /\bislands?\b|\bisles?\b/, particlesAt: 2.4, minDots: 8 },
  { root: 'Sylv', key: 'sylv', words: ['Sylvan', 'Pennsylvania', 'Transylvania'], banned: /\bwoods?\b|\bforests?\b/, particlesAt: 2.6, minDots: 8 },
  { root: 'Agr', key: 'agr', words: ['Agriculture', 'Agrarian', 'Agronomy'], banned: /\bfields?\b|\bacres?\b/, particlesAt: 1.0, minDots: 8 },
  { root: 'Glac', key: 'glac', words: ['Glacier', 'Glacial', 'Glaciology'], banned: /\bice\b|\bicicles?\b/, particlesAt: 3.4, minDots: 10 },
  { root: 'Gel', key: 'gel', words: ['Gelato', 'Gelatin', 'Gel'], banned: /\bfreez|\bfrost|\bfrozen\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Cav', key: 'cav', words: ['Cave', 'Cavity', 'Concave'], banned: /\bhollow\b|\bempty\b/, particlesAt: 3.4, minDots: 8 },
  { root: 'Riv', key: 'riv', words: ['Rival', 'Rivulet', 'Derive'], banned: /\bbrooks?\b|\bcreeks?\b/, particlesAt: 1.2, minDots: 8 },
  { root: 'Und', key: 'und', words: ['Undulate', 'Inundate', 'Abundant'], banned: /\bwaves?\b|\bswell\b/, particlesAt: 2.9, minDots: 10 },
  { root: 'Plan', key: 'plan', words: ['Plane', 'Planar', 'Planisphere'], banned: /\bflat\b|\bsmooth\b/, particlesAt: 2.0, minDots: 8 },
  { root: 'Scend', key: 'scend', words: ['Ascend', 'Descend', 'Transcend'], banned: /\bclimb|\bclamber/, particlesAt: 2.0, minDots: 8 },
  { root: 'Cumul', key: 'cumul', words: ['Cumulus', 'Accumulate', 'Cumulative'], banned: /\bheaps?\b|\bpiles?\b/, particlesAt: 1.2, minDots: 10 },
  { root: 'Curr', key: 'curr', words: ['Current', 'Cursor', 'Excursion'], banned: /\bruns?\b|\brunning\b|\bcourse\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Ambul', key: 'ambul', words: ['Ambulance', 'Ambulatory', 'Perambulate'], banned: /\bwalk|\bstroll/, particlesAt: 3.0, minDots: 10 },
  { root: 'Sult', key: 'sult', words: ['Result', 'Consult', 'Insult'], banned: /\bleap|\bhop\b/, particlesAt: 3.2, minDots: 10 },
  { root: 'Cad', key: 'cad', words: ['Cascade', 'Cadence', 'Accident'], banned: /\bfall|\btumble/, particlesAt: 3.0, minDots: 12 },
  { root: 'Laps', key: 'laps', words: ['Lapse', 'Collapse', 'Elapse'], banned: /\bslip|\bslide/, particlesAt: 2.8, minDots: 10 },
  { root: 'Err', key: 'err', words: ['Error', 'Erratic', 'Erroneous'], banned: /\bstray|\broam/, particlesAt: 2.6, minDots: 10 },
  { root: 'Flect', key: 'flect', words: ['Reflect', 'Deflect', 'Inflect'], banned: /\bbend|\bflex/, particlesAt: 2.4, minDots: 10 },
  { root: 'Puls', key: 'puls', words: ['Pulse', 'Impulse', 'Propulsion'], banned: /\bdrive|\burge\b/, particlesAt: 3.0, minDots: 10 },
  { root: 'Press', key: 'press', words: ['Express', 'Pressure', 'Compress'], banned: /\bsqueez/, particlesAt: 2.6, minDots: 8 },
  { root: 'Sed', key: 'sed', words: ['Sedentary', 'Sediment', 'Sedate'], banned: /\bsit|\bseat/, particlesAt: 2.7, minDots: 10 },
  { root: 'Cub', key: 'cub', words: ['Incubate', 'Incubator', 'Cubicle'], banned: /\blie\b|\blying\b|\brepose/, particlesAt: 3.1, minDots: 10 },
  { root: 'Clin', key: 'clin', words: ['Recline', 'Decline', 'Clinic'], banned: /\blean|\bslant/, particlesAt: 2.8, minDots: 10 },
  { root: 'Aug', key: 'aug', words: ['Augment', 'Augmentation', 'Auction'], banned: /\bgrow/, particlesAt: 2.6, minDots: 10 },
  { root: 'Long', key: 'long', words: ['Elongate', 'Longitude', 'Prolong'], banned: /\blength/, particlesAt: 2.4, minDots: 10 },
  { root: 'Brev', key: 'brev', words: ['Abbreviate', 'Abbreviation', 'Brevity'], banned: /\bshort|\bbrief/, particlesAt: 2.4, minDots: 10 },
  { root: 'Celer', key: 'celer', words: ['Accelerate', 'Decelerate', 'Celerity'], banned: /\bswift|\bquick/, particlesAt: 2.8, minDots: 10 },
  { root: 'Tard', key: 'tard', words: ['Tardy', 'Tardigrade', 'Tardiness'], banned: /\bslow|\bsluggish/, particlesAt: 3.4, minDots: 10 },
  { root: 'Grav', key: 'grav', words: ['Aggravate', 'Aggravation', 'Grievous'], banned: /\bheavy|\bburden/, particlesAt: 2.6, minDots: 10 },
  { root: 'Journ', key: 'journ', words: ['Journal', 'Journey', 'Adjourn'], banned: /\bday|\bdaily/, particlesAt: 4.0, minDots: 10 },
  { root: 'Dur', key: 'dur', words: ['Durable', 'Endure', 'Duration'], banned: /\blasting|\benduring/, particlesAt: 2.4, minDots: 10 },
  { root: 'Termin', key: 'termin', words: ['Terminal', 'Determine', 'Terminus'], banned: /\bborder|\bedge/, particlesAt: 2.4, minDots: 10 },
  { root: 'Plen', key: 'plen', words: ['Replenish', 'Plentiful', 'Plenary'], banned: /\bfull\b|\bplenty\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Matur', key: 'matur', words: ['Mature', 'Immature', 'Premature'], banned: /\bripe/, particlesAt: 3.2, minDots: 10 },
  { root: 'Merid', key: 'merid', words: ['Meridian', 'Antemeridian', 'Meridiem'], banned: /\bnoon\b|\bmidday/, particlesAt: 3.4, minDots: 10 },
  { root: 'Val', key: 'val', words: ['Value', 'Evaluate', 'Invaluable'], banned: /\bworth|\bvaluation/, particlesAt: 2.4, minDots: 10 },
  { root: 'Labor', key: 'labor', words: ['Collaborate', 'Elaborate', 'Laboratory'], banned: /\bexertion|\bchores?\b|\bwork/, particlesAt: 2.4, minDots: 10 },
  { root: 'Cur', key: 'cur', words: ['Curious', 'Secure', 'Curator'], banned: /\bcare\b|\bconcern/, particlesAt: 1.8, minDots: 10 },
  { root: 'Culp', key: 'culp', words: ['Culprit', 'Culpable', 'Exculpate'], banned: /\bblame|\bguilt/, particlesAt: 2.0, minDots: 12 },
  { root: 'Don', key: 'don', words: ['Donate', 'Donor', 'Pardon'], banned: /\bgive|\bgift/, particlesAt: 3.1, minDots: 10 },
  { root: 'Merc', key: 'merc', words: ['Merchant', 'Commerce', 'Commercial'], banned: /\btrade|\bbarter/, particlesAt: 2.4, minDots: 10 },
  { root: 'Numer', key: 'numer', words: ['Numerous', 'Enumerate', 'Innumerable'], banned: /\bnumber\b|\btotal\b/, particlesAt: 3.0, minDots: 10 },
  { root: 'Part', key: 'part', words: ['Partial', 'Particle', 'Partner'], banned: /\bshare|\bquota/, particlesAt: 2.2, minDots: 10 },
  { root: 'Vac', key: 'vac', words: ['Vacuum', 'Vacuous', 'Evacuate'], banned: /\bvoid\b|\bblank\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Mut', key: 'mut', words: ['Mutate', 'Commute', 'Mutual'], banned: /\bshift|\bmutation/, particlesAt: 3.0, minDots: 10 },
  { root: 'Clar', key: 'clar', words: ['Clarify', 'Declare', 'Clarity'], banned: /\bclear|\bsheer/, particlesAt: 2.0, minDots: 10 },
  { root: 'Clam', key: 'clam', words: ['Exclaim', 'Proclaim', 'Clamor'], banned: /\bshout|\boutcry/, particlesAt: 2.4, minDots: 10 },
  { root: 'Liber', key: 'liber', words: ['Liberty', 'Liberate', 'Liberal'], banned: /\bfranchise|\bfreedom/, particlesAt: 3.0, minDots: 10 },
  { root: 'Serv', key: 'serv', words: ['Servant', 'Service', 'Deserve'], banned: /\bduty\b|\bserves?\b/, particlesAt: 3.4, minDots: 10 },
  { root: 'Reg', key: 'reg', words: ['Regal', 'Regulate', 'Regime'], banned: /\bcrown|\bthrone/, particlesAt: 2.6, minDots: 10 },
  { root: 'Sat', key: 'sat', words: ['Satisfy', 'Satiate', 'Insatiable'], banned: /\benough|\bample/, particlesAt: 3.0, minDots: 10 },
  { root: 'Grat', key: 'grat', words: ['Grateful', 'Gratitude', 'Congratulate'], banned: /\bthanks?\b|\bcheers/, particlesAt: 2.0, minDots: 10 },
  { root: 'Vol', key: 'vol', words: ['Volunteer', 'Voluntary', 'Volition'], banned: /\bwish|\bcraving/, particlesAt: 2.4, minDots: 10 },
  { root: 'Tim', key: 'tim', words: ['Timid', 'Intimidate', 'Timorous'], banned: /\balarm|\bunease/, particlesAt: 2.5, minDots: 10 },
  { root: 'Ira', key: 'ira', words: ['Irate', 'Irascible', 'Irascibility'], banned: /\bwrath|\brage\b/, particlesAt: 2.8, minDots: 10 },
  { root: 'Celebr', key: 'celebr', words: ['Celebrate', 'Celebrity', 'Celebration'], banned: /\bhonou?r|\brenown/, particlesAt: 2.8, minDots: 10 },
  { root: 'Prob', key: 'prob', words: ['Prove', 'Probable', 'Approve'], banned: /\bproof\b|\bproven\b/, particlesAt: 3.0, minDots: 10 },
  { root: 'Leg', key: 'leg', words: ['Legal', 'Legislate', 'Legitimate'], banned: /\bstatute|\bcodex|\blaw\b/, particlesAt: 2.3, minDots: 10 },
  { root: 'Ord', key: 'ord', words: ['Ordinal', 'Coordinate', 'Inordinate'], banned: /\brank|\blineup/, particlesAt: 3.3, minDots: 10 },
  { root: 'Narr', key: 'narr', words: ['Narrative', 'Narrator', 'Narration'], banned: /\btale\b|\brecount/, particlesAt: 2.5, minDots: 10 },
  { root: 'Fab', key: 'fab', words: ['Fable', 'Fabulous', 'Confabulate'], banned: /\blegend|\bmyth/, particlesAt: 2.6, minDots: 10 },
  { root: 'Laud', key: 'laud', words: ['Laudable', 'Laudatory', 'Laudation'], banned: /\bpraise|\bcommend/, particlesAt: 2.6, minDots: 10 },
  { root: 'Plor', key: 'plor', words: ['Implore', 'Deplore', 'Explore'], banned: /\bweep|\bsob\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Quer', key: 'quer', words: ['Query', 'Querulous', 'Conquer'], banned: /\bsearch|\binquiry/, particlesAt: 2.0, minDots: 10 },
  { root: 'Nunci', key: 'nunci', words: ['Enunciate', 'Pronunciation', 'Nuncio'], banned: /\bmessage|\bdispatch/, particlesAt: 1.8, minDots: 10 },
  { root: 'Salut', key: 'salut', words: ['Salute', 'Salutation', 'Salutatorian'], banned: /\bgreeting|\bhail\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Simil', key: 'simil', words: ['Similar', 'Simile', 'Assimilate'], banned: /\blikeness|\bresemblance/, particlesAt: 3.6, minDots: 10 },
  { root: 'Scal', key: 'scal', words: ['Scale', 'Escalate', 'Escalator'], banned: /\bladder|\bstile/, particlesAt: 2.0, minDots: 10 },
  { root: 'Clav', key: 'clav', words: ['Clavicle', 'Enclave', 'Conclave'], banned: /\bkey\b|\blatch/, particlesAt: 2.9, minDots: 10 },
  { root: 'Foli', key: 'foli', words: ['Foliage', 'Folio', 'Defoliate'], banned: /\bleaf\b|\bfrond/, particlesAt: 2.6, minDots: 10 },
  { root: 'Umbra', key: 'umbra', words: ['Umbrella', 'Adumbrate', 'Penumbra'], banned: /\bshade\b|\bshadow\b/, particlesAt: 1.6, minDots: 10 },
  { root: 'An-', key: 'anPre', words: ['Atypical', 'Anaerobic', 'Achromatic'], banned: /\bnot\b|\blacking/, particlesAt: 3.2, minDots: 10 },
  { root: 'Ab', key: 'abPre', words: ['Absent', 'Abnormal', 'Abduct'], banned: /\baway\b|\boff\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Ad', key: 'adPre', words: ['Advance', 'Adjacent', 'Admit'], banned: /\btoward|\bto\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'De', key: 'dePre', words: ['Demote', 'Depart', 'Detour'], banned: /\bdown\b|\baway\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Ex', key: 'exPre', words: ['Exit', 'Export', 'Exhale'], banned: /\bout\b|\bfrom\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'In-', key: 'inPre', words: ['Invisible', 'Incomplete', 'Incorrect'], banned: /\bnot\b|\bopposite/, particlesAt: 2.0, minDots: 10 },
  { root: 'Un', key: 'unPre', words: ['Unhappy', 'Unable', 'Unfair'], banned: /\bnot\b|\bopposite/, particlesAt: 2.4, minDots: 10 },
  { root: 'Non', key: 'nonPre', words: ['Nonfiction', 'Nonsense', 'Nonstop'], banned: /\bnot\b|\bno\b/, particlesAt: 3.0, minDots: 10 },
  { root: 'Pro', key: 'proPre', words: ['Propose', 'Propel', 'Prologue'], banned: /\bforward|\bforth\b/, particlesAt: 2.2, minDots: 10 },
  { root: 'Ante', key: 'antePre', words: ['Anteroom', 'Antedate', 'Antecedent'], banned: /\bbefore\b|\bearlier/, particlesAt: 3.0, minDots: 10 },
  { root: 'En', key: 'enPre', words: ['Enrich', 'Enlarge', 'Enclose'], banned: /\binto\b|\bmake\b/, particlesAt: 3.2, minDots: 10 },
  { root: 'Over', key: 'overPre', words: ['Overdo', 'Overflow', 'Overload'], banned: /\btoo much|\babove\b/, particlesAt: 2.8, minDots: 10 },
  { root: 'Fore', key: 'forePre', words: ['Forecast', 'Foresee', 'Foreword'], banned: /\bbefore\b|\bahead\b/, particlesAt: 3.0, minDots: 10 },
  { root: 'Mid', key: 'midPre', words: ['Midpoint', 'Midway', 'Midnight'], banned: /\bmiddle\b|\bhalfway/, particlesAt: 2.0, minDots: 10 },
  { root: 'Under', key: 'underPre', words: ['Underwater', 'Underground', 'Underline'], banned: /\bbelow\b|\bbeneath\b/, particlesAt: 4.0, minDots: 10 },
  { root: 'Able', key: 'ablePre', words: ['Readable', 'Breakable', 'Flexible'], banned: /\bcan be\b|\bpossible\b/, particlesAt: 3.0, minDots: 10 },
  { root: 'Ous', key: 'ousPre', words: ['Joyous', 'Famous', 'Dangerous'], banned: /\bfull of\b|\bhaving\b/, particlesAt: 2.5, minDots: 10 },
  { root: 'Less', key: 'lessPre', words: ['Fearless', 'Endless', 'Spotless'], banned: /\bwithout\b|\blacking\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Auto', key: 'autoPre', words: ['Automatic', 'Autograph', 'Automobile'], banned: /\bself\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Astro', key: 'astro', words: ['Astronaut', 'Astronomy', 'Asteroid'], banned: /\bstars?\b|\bspace\b/, particlesAt: 2.5, minDots: 10 },
  { root: 'Chrono', key: 'chrono', words: ['Chronology', 'Chronic', 'Synchronize'], banned: /\btime\b|\bin order\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Spect', key: 'spect', words: ['Spectator', 'Inspect', 'Spectacle'], banned: /\bsee\b|\blook\b|\bwatch\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Aud', key: 'aud', words: ['Audio', 'Audience', 'Audible'], banned: /\bhear\b|\blisten/, particlesAt: 2.6, minDots: 10 },
  { root: 'Vis', key: 'vis', words: ['Video', 'Visible', 'Vision'], banned: /\bsee\b|\bvid\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Ject', key: 'ject', words: ['Eject', 'Inject', 'Reject'], banned: /\bthrow\b/, particlesAt: 3.0, minDots: 10 },
  { root: 'Tract', key: 'tract', words: ['Tractor', 'Attract', 'Extract'], banned: /\bpull\b|\bdrag\b/, particlesAt: 2.8, minDots: 10 },
  { root: 'Scrib', key: 'scrib', words: ['Describe', 'Manuscript', 'Scribble'], banned: /\bwrite\b|\bscript\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Terr', key: 'terr', words: ['Territory', 'Terrain', 'Terrace'], banned: /\bearth\b|\bland\b|\bground\b/, particlesAt: 1.2, minDots: 10 },
  { root: 'Mar', key: 'mar', words: ['Marine', 'Submarine', 'Mariner'], banned: /\bsea\b|\bocean\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Sol', key: 'sol', words: ['Solar', 'Solstice', 'Parasol'], banned: /\bsun\b/, particlesAt: 1.5, minDots: 10 },
  { root: 'Luc', key: 'luc', words: ['Luminous', 'Translucent', 'Illuminate'], banned: /\blight\b|\bshine\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ann', key: 'ann', words: ['Annual', 'Anniversary', 'Millennium'], banned: /\byears?\b|\byearly\b/, particlesAt: 1.0, minDots: 10 },
  { root: 'Voc', key: 'voc', words: ['Vocal', 'Vocabulary', 'Provoke'], banned: /\bvoice\b|\bcall\b/, particlesAt: 1.6, minDots: 10 },
  { root: 'Sent', key: 'sent', words: ['Sensitive', 'Sentiment', 'Consent'], banned: /\bfeel\b|\bsense\b/, particlesAt: 3.6, minDots: 10 },
  { root: 'Mort', key: 'mort', words: ['Mortal', 'Immortal', 'Mortuary'], banned: /\bdeath\b|\bdie\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Vit', key: 'vit', words: ['Vital', 'Vitamin', 'Revitalize'], banned: /\blife\b|\bliving\b/, particlesAt: 1.6, minDots: 10 },
  { root: 'Greg', key: 'greg', words: ['Congregate', 'Gregarious', 'Segregate'], banned: /\bflock\b|\bherd\b|\bcrowd\b/, particlesAt: 1.6, minDots: 10 },
  { root: 'Flu', key: 'flu', words: ['Fluid', 'Fluent', 'Influence'], banned: /\bflow\b|\bstream\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Cogn', key: 'cogn', words: ['Recognize', 'Cognitive', 'Incognito'], banned: /\bknow\b|\blearn\b/, particlesAt: 3.4, minDots: 10 },
  { root: 'Aero', key: 'aero', words: ['Aerial', 'Aerodynamic', 'Aerobics'], banned: /\bair\b|\bsky\b|\bgas\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Carn', key: 'carn', words: ['Carnivore', 'Carnival', 'Reincarnate'], banned: /\bflesh\b|\bmeat\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Plac', key: 'plac', words: ['Placid', 'Placate', 'Complacent'], banned: /\bcalm\b|\bplease\b/, particlesAt: 3.6, minDots: 10 },
  { root: 'Duc', key: 'duc', words: ['Conduct', 'Produce', 'Educate'], banned: /\blead\b|\bguide\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Fac', key: 'fac', words: ['Factory', 'Manufacture', 'Faculty'], banned: /\bmake\b|\bfact\b/, particlesAt: 1.8, minDots: 10 },
  { root: 'Miss', key: 'miss', words: ['Transmit', 'Mission', 'Dismiss'], banned: /\bsend\b|\blet go\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Pos', key: 'pos', words: ['Position', 'Compose', 'Deposit'], banned: /\bplace\b|\bput\b/, particlesAt: 1.8, minDots: 10 },
  { root: 'Sci', key: 'sci', words: ['Science', 'Conscious', 'Omniscient'], banned: /\bknow\b|\bunderstand\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Sign', key: 'sign', words: ['Signal', 'Signature', 'Significant'], banned: /\bmark\b|\btoken\b/, particlesAt: 1.6, minDots: 10 },
  { root: 'Migr', key: 'migr', words: ['Migrate', 'Immigrant', 'Emigrate'], banned: /\bmove\b|\bwander\b/, particlesAt: 1.5, minDots: 10 },
  { root: 'Patr', key: 'patr', words: ['Paternal', 'Patriot', 'Patriarch'], banned: /\bfather\b|\bfatherland\b/, particlesAt: 3.4, minDots: 10 },
  { root: 'Cap', key: 'cap', words: ['Capture', 'Concept', 'Receive'], banned: /\btake\b|\bseize\b/, particlesAt: 1.5, minDots: 10 },
  { root: 'Junct', key: 'junct', words: ['Junction', 'Conjunction', 'Juncture'], banned: /\bjoin\b|\bconnect\b/, particlesAt: 1.6, minDots: 10 },
  { root: 'Loc', key: 'loc', words: ['Location', 'Local', 'Relocate'], banned: /\bplace\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Mater', key: 'mater', words: ['Maternal', 'Maternity', 'Matriarch'], banned: /\bmother\b|\bmotherly\b/, particlesAt: 2.5, minDots: 10 },
  { root: 'Jud', key: 'jud', words: ['Judge', 'Judicial', 'Prejudice'], banned: /\bdecide\b/, particlesAt: 3.6, minDots: 10 },
  { root: 'Metr', key: 'metr', words: ['Metric', 'Thermometer', 'Diameter'], banned: /\bmeasure\b|\bsize\b/, particlesAt: 3.0, minDots: 10 },
  { root: 'Mono', key: 'mono', words: ['Monologue', 'Monolith', 'Monotone'], banned: /\bsingle\b|\balone\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Gram', key: 'gram', words: ['Telegram', 'Diagram', 'Grammar'], banned: /\bwritten\b|\brecord\b/, particlesAt: 1.5, minDots: 10 },
  { root: 'Naut', key: 'naut', words: ['Astronaut', 'Nautical', 'Aeronautics'], banned: /\bsailor\b|\bship\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Dyna', key: 'dyna', words: ['Dynamic', 'Dynamite', 'Dynamo'], banned: /\bpower\b|\bforce\b|\benergy\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Per', key: 'per', words: ['Permeate', 'Persist', 'Perfect'], banned: /\bthrough\b|\bthoroughly\b/, particlesAt: 2.0, minDots: 10 },
  { root: 'Ob', key: 'ob', words: ['Obstacle', 'Object', 'Obstruct'], banned: /\bagainst\b|\bin the way\b/, particlesAt: 2.3, minDots: 10 },
  { root: 'Syn', key: 'syn', words: ['Symphony', 'Synonym', 'Synchronize'], banned: /\btogether\b/, particlesAt: 1.2, minDots: 10 },
  { root: 'Intra', key: 'intra', words: ['Intramural', 'Intranet', 'Intravenous'], banned: /\bwithin\b|\binside\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Retro', key: 'retro', words: ['Retrospect', 'Retrogress', 'Retrofire'], banned: /\bback(ward)?s?\b/, particlesAt: 2, minDots: 10 },
  { root: 'Se', key: 'se', words: ['Separate', 'Secret', 'Select'], banned: /\bapart|\baside|\baway\b/, particlesAt: 1.8, minDots: 10 },
  { root: 'Dia', key: 'dia', words: ['Diameter', 'Dialogue', 'Diagram'], banned: /\bacross|\bthrough\b/, particlesAt: 2.8, minDots: 10 },
  { root: 'Peri', key: 'peri', words: ['Periscope', 'Perimeter', 'Perigee'], banned: /\baround\b/, particlesAt: 3, minDots: 10 },
  { root: 'Tend', key: 'tend', words: ['Extend', 'Tension', 'Attend'], banned: /\bstretch(es|ed)?|\breach\b/, particlesAt: 2, minDots: 10 },
  { root: 'Fus', key: 'fus', words: ['Diffuse', 'Infusion', 'Fuse'], banned: /\bpour(s|ed|ing)?|\bmelt\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Cis', key: 'cis', words: ['Incision', 'Precise', 'Pesticide'], banned: /\bcut(s|ting)?|\bslice\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Her', key: 'her', words: ['Adhere', 'Coherent', 'Hesitate'], banned: /\bstick(s|y)?|\bcling\b/, particlesAt: 2, minDots: 10 },
  { root: 'Cresc', key: 'cresc', words: ['Crescent', 'Accretion', 'Concrete'], banned: /\bgrow(s|ing|th)?|\bincrease\b/, particlesAt: 3, minDots: 10 },
  { root: 'Fug', key: 'fug', words: ['Refuge', 'Fugitive', 'Centrifuge'], banned: /\bflee(s|ing)?|\bescape\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Alt', key: 'alt', words: ['Altitude', 'Alto', 'Altimeter'], banned: /\bhigh|\btall|\bdeep\b/, particlesAt: 3.8, minDots: 10 },
  { root: 'Tempor', key: 'tempor', words: ['Temporary', 'Contemporary', 'Tempo'], banned: /\btime|\bseason\b/, particlesAt: 2, minDots: 10 },
  { root: 'Liter', key: 'liter', words: ['Literature', 'Literal', 'Alliteration'], banned: /\bletters?|\bwriting\b/, particlesAt: 3.4, minDots: 10 },
  { root: 'Verb', key: 'verb', words: ['Verbal', 'Adverb', 'Verbose'], banned: /\bwords?|\bsaying\b/, particlesAt: 2, minDots: 10 },
  { root: 'Son', key: 'son', words: ['Sonic', 'Resonate', 'Unison'], banned: /\bsound|\bnoise|\btone\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Dorm', key: 'dorm', words: ['Dormitory', 'Dormant', 'Dormouse'], banned: /\bsleep(s|ing)?|\brest\b/, particlesAt: 3.4, minDots: 10 },
  { root: 'Act', key: 'act', words: ['Action', 'React', 'Agent'], banned: /\bdo(es|ing)?|\bact\b/, particlesAt: 2, minDots: 10 },
  { root: 'Alter', key: 'alter', words: ['Alteration', 'Alternative', 'Alternate'], banned: /\bother|\banother\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Oper', key: 'oper', words: ['Operate', 'Cooperate', 'Opera'], banned: /\bwork(s|ing)?|\btask|\beffort\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Pet', key: 'pet', words: ['Petition', 'Compete', 'Appetite'], banned: /\bseek(s|ing)?|\bask|\baim\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Pot', key: 'pot', words: ['Potent', 'Potential', 'Potency'], banned: /\bpower(ful)?|\bable|\bstrong\b/, particlesAt: 2, minDots: 10 },
  { root: 'Prox', key: 'prox', words: ['Proximity', 'Approximate', 'Proximal'], banned: /\bnear(by|er)?|\bnext|\bclosest\b/, particlesAt: 2, minDots: 10 },
  { root: 'Radi', key: 'radi', words: ['Radiate', 'Radio', 'Radiant'], banned: /\brays?|\bspoke|\bbeams?\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Surg', key: 'surg', words: ['Surge', 'Resurrection', 'Insurgent'], banned: /\bris(e|es|ing)|\blift\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Quint', key: 'quint', words: ['Quintet', 'Quintuple', 'Quintessential'], banned: /\bfive|\bfifth\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Ist', key: 'ist', words: ['Artist', 'Scientist', 'Pianist'], banned: /\bone who|\bperson who\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Ate', key: 'ate', words: ['Activate', 'Create', 'Hydrate'], banned: /\bmake|\bcause to be\b/, particlesAt: 2, minDots: 10 },
  { root: 'Bene', key: 'bene', words: ['Benefit', 'Benefactor', 'Benevolent'], banned: /\bgood|\bwell\b/, particlesAt: 2, minDots: 10 },
  { root: 'Mal', key: 'mal', words: ['Malfunction', 'Malice', 'Malnutrition'], banned: /\bbad|\bevil\b/, particlesAt: 2, minDots: 10 },
  { root: 'Magn', key: 'magn', words: ['Magnify', 'Magnificent', 'Magnitude'], banned: /\bgreat|\blarge\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Micro', key: 'micro', words: ['Microscope', 'Microbe', 'Microchip'], banned: /\bsmall|\btiny\b/, particlesAt: 1.6, minDots: 10 },
  { root: 'Macro', key: 'macro', words: ['Macro', 'Macrocosm', 'Macroeconomics'], banned: /\blarge|\bbig|\bwhole\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Mega', key: 'mega', words: ['Megaphone', 'Megabyte', 'Megalith'], banned: /\bhuge|\blarge|\bmillion\b/, particlesAt: 2, minDots: 10 },
  { root: 'Anthro', key: 'anthro', words: ['Anthropology', 'Philanthropy', 'Anthropoid'], banned: /\bhuman(kind)?\b/, particlesAt: 1.4, minDots: 10 },
  { root: 'Dem', key: 'dem', words: ['Democracy', 'Demographic', 'Epidemic'], banned: /\bpeople|\bpublic\b/, particlesAt: 3.6, minDots: 10 },
  { root: 'Cycl', key: 'cycl', words: ['Cycle', 'Bicycle', 'Cyclone'], banned: /\bcircle|\bwheel|\bring\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Hydro', key: 'hydro', words: ['Hydrate', 'Hydrogen', 'Dehydrate'], banned: /\bwater|\bliquid\b/, particlesAt: 2, minDots: 10 },
  { root: 'Psych', key: 'psych', words: ['Psychology', 'Psychic', 'Psychiatry'], banned: /\bmind|\bsoul|\bspirit\b/, particlesAt: 2, minDots: 10 },
  { root: 'Path', key: 'path', words: ['Sympathy', 'Empathy', 'Pathetic'], banned: /\bfeeling|\bsuffering\b/, particlesAt: 1.6, minDots: 10 },
  { root: 'Log', key: 'log', words: ['Dialogue', 'Logic', 'Biology'], banned: /\bword|\bstudy|\breason\b/, particlesAt: 3.2, minDots: 10 },
  { root: 'Gen', key: 'gen', words: ['Generate', 'Genesis', 'Genetics'], banned: /\bbirth|\borigin|\bkind\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Nov', key: 'nov', words: ['Novel', 'Innovate', 'Renovate'], banned: /\bnew|\bfresh\b/, particlesAt: 1.8, minDots: 10 },
  { root: 'Theo', key: 'theo', words: ['Theology', 'Atheist', 'Monotheism'], banned: /\bgods?|\bdivine\b/, particlesAt: 2.4, minDots: 10 },
  { root: 'Bibl', key: 'bibl', words: ['Bibliography', 'Bible', 'Bibliophile'], banned: /\bbooks?|\bwritings\b/, particlesAt: 2, minDots: 10 },
  { root: 'Phys', key: 'phys', words: ['Physics', 'Physical', 'Physician'], banned: /\bnature|\bbody\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Chrom', key: 'chrom', words: ['Chromatic', 'Monochrome', 'Chromosome'], banned: /\bcolou?r|\bhue\b/, particlesAt: 2.8, minDots: 10 },
  { root: 'Morph', key: 'morpho', words: ['Metamorphosis', 'Morphology', 'Amorphous'], banned: /\bshape|\bform\b/, particlesAt: 3.6, minDots: 10 },
  { root: 'Lith', key: 'lith', words: ['Monolith', 'Lithosphere', 'Neolithic'], banned: /\bstones?|\brocks?\b/, particlesAt: 1.8, minDots: 10 },
  { root: 'Neuro', key: 'neuro', words: ['Neuron', 'Neurology', 'Neurotic'], banned: /\bnerves?|\bbrain\b/, particlesAt: 2, minDots: 10 },
  { root: 'Cosm', key: 'cosm', words: ['Cosmos', 'Cosmopolitan', 'Microcosm'], banned: /\buniverse|\border|\bworld\b/, particlesAt: 2, minDots: 10 },
  { root: 'Derm', key: 'derm', words: ['Dermatology', 'Epidermis', 'Hypodermic'], banned: /\bskin|\bhide\b/, particlesAt: 2, minDots: 10 },
  { root: 'Hemo', key: 'hemo', words: ['Hemoglobin', 'Hemorrhage', 'Hematology'], banned: /\bblood|\bhema\b/, particlesAt: 2, minDots: 10 },
  { root: 'Crat', key: 'crat', words: ['Autocrat', 'Bureaucracy', 'Aristocrat'], banned: /\brule|\bpower\b/, particlesAt: 2, minDots: 10 },
  { root: 'Poly', key: 'polyfish', words: ['Polygon', 'Polyglot', 'Polymer'], banned: /\bmany|\bmuch\b/, particlesAt: 2, minDots: 10 },
  { root: 'Card', key: 'cardio', words: ['Cardiac', 'Cardiology', 'Cardiovascular'], banned: /\bheart|\bcardi\b/, particlesAt: 2, minDots: 10 },
  { root: 'Phobia', key: 'phobia', words: ['Claustrophobia', 'Arachnophobia', 'Hydrophobia'], banned: /\bfear|\bdread\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Mania', key: 'mania', words: ['Maniac', 'Kleptomania', 'Megalomania'], banned: /\bmadness|\bcraze\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Zoo', key: 'zoo', words: ['Zoology', 'Zoo', 'Protozoa'], banned: /\banimal|\bliving\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Helio', key: 'helio', words: ['Heliocentric', 'Helium', 'Heliotrope'], banned: /\b\bsun\b|sunlight\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Sphere', key: 'orb', words: ['Atmosphere', 'Hemisphere', 'Spherical'], banned: /\b\bball\b|\bglobe|\bround\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ortho', key: 'ortho', words: ['Orthodox', 'Orthopedic', 'Orthography'], banned: /\bstraight|\bcorrect\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Gam', key: 'gam', words: ['Monogamy', 'Polygamy', 'Bigamy'], banned: /\bmarriage|\bunion\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Urb', key: 'urb', words: ['Urban', 'Suburb', 'Urbanize'], banned: /\b\bcity\b|\btown\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Civ', key: 'civ', words: ['Civic', 'Civil', 'Civilization'], banned: /\bcitizen|\bcity\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Jur', key: 'jur', words: ['Jury', 'Justice', 'Juror'], banned: /\b\blaw\b|\bright\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Arch', key: 'arch', words: ['Monarch', 'Anarchy', 'Architect'], banned: /\b\brule\b|\bchief\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Polis', key: 'polis', words: ['Metropolis', 'Politics', 'Acropolis'], banned: /\b\bcity\b|\bstate\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Homo', key: 'homo', words: ['Homonym', 'Homophone', 'Homogeneous'], banned: /\b\bsame\b|\balike\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Hypo', key: 'hypo', words: ['Hypothesis', 'Hypothermia', 'Hypodermic'], banned: /\b\bunder\b|\bbeneath\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Hyper', key: 'hyper', words: ['Hyperactive', 'Hyperbole', 'Hypersensitive'], banned: /\b\bover\b|\babove\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Techno', key: 'techno', words: ['Technology', 'Technical', 'Technique'], banned: /\b\bskill\b|\bcraft\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Para', key: 'para', words: ['Parachute', 'Paragraph', 'Parallel'], banned: /\b\bbeside\b|\balongside\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Meta', key: 'meta', words: ['Metamorphosis', 'Metaphor', 'Metadata'], banned: /\b\bbeyond\b|\bchange\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Epi', key: 'epi', words: ['Epidemic', 'Epilogue', 'Epidermis'], banned: /\b\bupon\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ultra', key: 'ultra', words: ['Ultrasound', 'Ultraviolet', 'Ultralight'], banned: /\b\bbeyond\b|\bextreme\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Apo', key: 'apo', words: ['Apogee', 'Apology', 'Apostrophe'], banned: /\b\baway\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Mon', key: 'mon', words: ['Monitor', 'Admonish', 'Monument'], banned: /\b\bwarn\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Cern', key: 'cern', words: ['Discern', 'Certain', 'Certificate'], banned: /\bseparate|\bsift\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Tox', key: 'tox', words: ['Toxic', 'Detox', 'Antitoxin'], banned: /\bpoison|\bharmful\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Andro', key: 'andro', words: ['Android', 'Androcracy', 'Androgynous'], banned: /\b\bman\b|\bmale\b|\bhuman\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Gyn', key: 'gyn', words: ['Gynecology', 'Gynarchy', 'Androgynous'], banned: /\b\bwoman\b|\bfemale\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Hol', key: 'hol', words: ['Holistic', 'Hologram', 'Catholic'], banned: /\b\bwhole\b|\bentire\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Icon', key: 'icon', words: ['Iconography', 'Iconic', 'Iconoclast'], banned: /\b\bimage\b|\bpicture\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Vice', key: 'vice', words: ['Vicarious', 'Viceroy', 'Vicegerent'], banned: /\bin place of|\bdeputy\b|\binstead\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Bel', key: 'bel', words: ['Rebel', 'Belligerent', 'Bellicose'], banned: /\b\bwar\b|\bfighting\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ambi', key: 'ambi', words: ['Ambidextrous', 'Ambiguous', 'Amphibian'], banned: /\b\bboth\b|\baround\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Cred', key: 'cred', words: ['Credible', 'Credit', 'Incredible'], banned: /\b\bbelieve\b|\btrust\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Fid', key: 'fid', words: ['Fidelity', 'Confide', 'Bonafide'], banned: /\b\bfaith\b|\btrust\b|\bloyal\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Loqu', key: 'loqu', words: ['Eloquent', 'Loquacious', 'Soliloquy'], banned: /\b\bspeak\b|\btalk\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Somn', key: 'somn', words: ['Insomnia', 'Somnolent', 'Somnambulist'], banned: /\b\bsleep\b|\bslumber\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ver', key: 'ver', words: ['Verify', 'Verdict', 'Veracity'], banned: /\b\btruth\b|\btrue\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Omni', key: 'omni', words: ['Omnivore', 'Omnipotent', 'Omnipresent'], banned: /\b\ball\b|\bevery\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Phil', key: 'phil', words: ['Philosophy', 'Philanthropy', 'Bibliophile'], banned: /\b\blove\b|\bfondness\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Soph', key: 'soph', words: ['Sophisticated', 'Philosophy', 'Sophomore'], banned: /\b\bwisdom\b|\bwise\b|\bclever\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Volv', key: 'volv', words: ['Evolve', 'Revolve', 'Convoluted'], banned: /\b\broll\b|\bturn\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Tang', key: 'tang', words: ['Tangible', 'Tactile', 'Tangent'], banned: /\b\btouch\b|\bfeel\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Sequ', key: 'sequ', words: ['Sequence', 'Consecutive', 'Sequel'], banned: /\b\bfollow\b|\border\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ten', key: 'tenac', words: ['Tenacious', 'Tenant', 'Retain'], banned: /\b\bhold\b|\bkeep\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Pend', key: 'pend', words: ['Pendulum', 'Suspend', 'Impending'], banned: /\b\bhang\b|\bweigh\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Gress', key: 'gress', words: ['Progress', 'Gradual', 'Digress'], banned: /\b\bstep\b|\bgo\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Vert', key: 'vert', words: ['Convert', 'Reverse', 'Vertigo'], banned: /\b\bturn\b|\bspin\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Corp', key: 'corp', words: ['Corporation', 'Corpse', 'Incorporate'], banned: /\b\bbody\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Sanct', key: 'sanct', words: ['Sanctuary', 'Sanctify', 'Sacrosanct'], banned: /\b\bholy\b|\bsacred\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Tort', key: 'tort', words: ['Distort', 'Contort', 'Tortuous'], banned: /\b\btwist\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Nat', key: 'nat', words: ['Native', 'Innate', 'Prenatal'], banned: /\b\bborn\b|\bbirth\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Pug', key: 'pug', words: ['Pugnacious', 'Repugnant', 'Impugn'], banned: /\b\bfight\b|\bbox\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ven', key: 'ven', words: ['Convene', 'Intervene', 'Prevent'], banned: /\b\bcome\b|\barrive\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Cede', key: 'cede', words: ['Proceed', 'Recede', 'Concede'], banned: /\b\bgo\b|\byield\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Fer', key: 'fer', words: ['Transfer', 'Refer', 'Conifer'], banned: /\b\bcarry\b|\bbear\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Clud', key: 'clud', words: ['Include', 'Exclude', 'Seclude'], banned: /\b\bshut\b|\bclose\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Solv', key: 'solv', words: ['Solve', 'Dissolve', 'Absolve'], banned: /\b\bloosen\b|\bfree\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Fin', key: 'fin', words: ['Finite', 'Infinite', 'Define'], banned: /\b\bend\b|\blimit\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Lev', key: 'lev', words: ['Elevate', 'Levity', 'Alleviate'], banned: /\b\blift\b|\braise\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Stat', key: 'stat', words: ['Stable', 'Stagnant', 'Stationary'], banned: /\b\bstand\b|\bstay\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Osteo', key: 'osteo', words: ['Osteoporosis', 'Osteology', 'Osteoarthritis'], banned: /\b\bbone\b|\bbones\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Odont', key: 'odont', words: ['Orthodontist', 'Periodontal', 'Mastodon'], banned: /\b\btooth\b|\bteeth\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Dign', key: 'dign', words: ['Dignity', 'Dignify', 'Indignant'], banned: /\b\besteem\b|\bmerit\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Dol', key: 'dol', words: ['Doleful', 'Condolence', 'Indolent'], banned: /\b\bgrief\b|\bsorrow\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Dub', key: 'dub', words: ['Dubious', 'Indubitable', 'Dubiety'], banned: /\b\bdoubt\b|\buncertain\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Dulc', key: 'dulc', words: ['Dulcet', 'Dulcimer', 'Dulcify'], banned: /\b\bsweet\b|\bpleasant\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Fulg', key: 'fulg', words: ['Effulgent', 'Refulgent', 'Fulgent'], banned: /\b\bshine\b|\bradiant\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Hap', key: 'hap', words: ['Happen', 'Hapless', 'Haphazard'], banned: /\b\bchance\b|\bluck\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Joc', key: 'joc', words: ['Jocular', 'Jocose', 'Jocund'], banned: /\b\bjoke\b|\bjest\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Lav', key: 'lav', words: ['Lavatory', 'Lavish', 'Ablution'], banned: /\b\bwash\b|\bbathe\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Lud', key: 'lud', words: ['Prelude', 'Interlude', 'Ludicrous'], banned: /\b\bplay\b|\bamuse\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Moll', key: 'moll', words: ['Mollify', 'Emollient', 'Mollusk'], banned: /\b\bsoft\b|\bgentle\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Oner', key: 'oner', words: ['Onerous', 'Onus', 'Exonerate'], banned: /\b\bload\b|\bweight\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Palp', key: 'palp', words: ['Palpable', 'Palpate', 'Palpitate'], banned: /\b\bfeel\b|\bthrob\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Par', key: 'par', words: ['Parity', 'Disparate', 'Compare'], banned: /\b\bequal\b|\beven\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Pau', key: 'pau', words: ['Paucity', 'Pauper', 'Poverty'], banned: /\b\bfew\b|\bpoor\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Quie', key: 'quie', words: ['Quiet', 'Acquiesce', 'Quiescent'], banned: /\brest\b|\bstill\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Rami', key: 'rami', words: ['Ramify', 'Ramification', 'Ramiform'], banned: /\b\bbranch\b|\bbranching\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Rub', key: 'rub', words: ['Ruby', 'Rubicund', 'Rubric'], banned: /\b\bred\b|\bruddy\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Sag', key: 'sag', words: ['Sage', 'Sagacious', 'Sapient'], banned: /\b\bwise\b|\bdiscerning\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Salv', key: 'salv', words: ['Salvage', 'Salvation', 'Savior'], banned: /\b\bsave\b|\brescue\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Sua', key: 'sua', words: ['Persuade', 'Assuage', 'Suave'], banned: /\b\burge\b|\bsoothe\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Summ', key: 'summ', words: ['Summit', 'Summary', 'Consummate'], banned: /\b\bhighest\b|\bpeak\b|\btop\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Tac', key: 'tac', words: ['Tacit', 'Taciturn', 'Reticent'], banned: /\b\bsilent\b|\bunspoken\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ult', key: 'ult', words: ['Ultimate', 'Penultimate', 'Ulterior'], banned: /\b\blast\b|\bfinal\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ut', key: 'ut', words: ['Reuse', 'Utility', 'Usurp'], banned: /\b\buse\b|\bemploy\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Verd', key: 'verd', words: ['Verdant', 'Verdure', 'Verdigris'], banned: /\b\bgreen\b|\blush\b|\bfresh\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Vil', key: 'vil', words: ['Vilify', 'Vile', 'Revile'], banned: /\b\bbase\b|\bmean\b|\blow\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ard', key: 'ard', words: ['Ardent', 'Ardor', 'Arson'], banned: /\b\bburn\b|\bfiery\b|\bpassion\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Burs', key: 'burs', words: ['Disburse', 'Reimburse', 'Bursar'], banned: /\b\bpurse\b|\bpouch\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Pec', key: 'pec', words: ['Pecuniary', 'Impecunious', 'Peculate'], banned: /\b\bmoney\b|\bwealth\b|\bfunds\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Acer', key: 'acer', words: ['Acerbic', 'Acrid', 'Exacerbate'], banned: /\b\bsharp\b|\bbitter\b|\bkeen\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Ferv', key: 'ferv', words: ['Fervent', 'Fervor', 'Effervescent'], banned: /\b\bboil\b|\bglow\b|\bseethe\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Lumin', key: 'lumin', words: ['Luminous', 'Illuminate', 'Luminary'], banned: /\b\blight\b|\blamp\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Null', key: 'nil', words: ['Nullify', 'Nullity', 'Annul'], banned: /\b\bnone\b|\bzero\b\b/, particlesAt: 2.6, minDots: 10 },
  { root: 'Put', key: 'put', words: ['Compute', 'Dispute', 'Reputation'], banned: /\b\bthink\b|\breckon\b|\bconsider\b\b/, particlesAt: 2.6, minDots: 10 },
] as const;

for (const s of STORIES) {
  const scene = SCENES[s.key]!;
  describe(s.root + ' story scene', () => {
    it('is the scene the ' + s.root + ' card opens', () => {
      expect(sceneForRoot({ root: s.root, scene: 'x' })).toBe(s.key);
      expect(scene).toBeTypeOf('function');
    });

    it('paints every moment of the loop at card and quiz sizes without throwing', () => {
      for (const [w, h] of [
        [520, 292],
        [350, 106],
        [280, 120],
      ] as const) {
        for (let t = 0; t <= 14.4; t += 0.2) {
          const { ctx } = recorder();
          expect(() => scene(ctx, w, h, t, pal, { reveal: true }), w + 'x' + h + ' t=' + t).not.toThrow();
        }
      }
    });

    it('never draws a word unless the lesson was played', () => {
      for (let t = 0; t <= 7.2; t += 0.3) {
        const hidden = recorder();
        scene(hidden.ctx, 320, 180, t, pal);
        scene(hidden.ctx, 320, 180, t, pal, { reveal: false });
        scene(hidden.ctx, 320, 180, t, pal, { still: true });
        expect(hidden.calls.filter((c) => c.fn === 'fillText')).toEqual([]);
      }
      const shown = recorder();
      scene(shown.ctx, 320, 180, 6.4, pal, { reveal: true });
      expect(shown.calls.filter((c) => c.fn === 'fillText').map((c) => c.args[0])).toEqual([...s.words]);
    });

    it('never spells the meaning itself, even for a played lesson', () => {
      for (let t = 0; t <= 7.2; t += 0.3) {
        const r = recorder();
        scene(r.ctx, 320, 180, t, pal, { reveal: true });
        const text = r.calls.filter((c) => c.fn === 'fillText').map((c) => String(c.args[0]).toLowerCase());
        expect(text.filter((w) => s.banned.test(w))).toEqual([]);
      }
    });

    it('draws its particles as separate scattered dots, not one stream', () => {
      const r = recorder();
      scene(r.ctx, 320, 180, s.particlesAt, pal);
      const dots = r.calls.filter((c) => c.fn === 'arc' && (c.args[2] as number) < 3.2);
      expect(dots.length).toBeGreaterThan(s.minDots);
      const xs = new Set(dots.map((c) => Math.round(c.args[0] as number)));
      const ys = new Set(dots.map((c) => Math.round(c.args[1] as number)));
      expect(xs.size).toBeGreaterThan(s.minDots / 2);
      expect(ys.size).toBeGreaterThan(s.minDots / 2);
    });

    it('reads as a loop: the first and last frames fade to the same dark card', () => {
      const veil = (calls: Call[]) => calls.filter((c) => c.fn === 'fillRect').pop();
      const first = recorder();
      scene(first.ctx, 320, 180, 0, pal);
      const last = recorder();
      scene(last.ctx, 320, 180, 7.19, pal);
      expect(veil(first.calls)?.args).toEqual([0, 0, 320, 180]);
      expect(veil(last.calls)?.args).toEqual([0, 0, 320, 180]);
    });

    it('draws one calm, finished frame for reduced motion', () => {
      const a = recorder();
      scene(a.ctx, 320, 180, 0, pal, { still: true });
      const b = recorder();
      scene(b.ctx, 320, 180, 3.3, pal, { still: true });
      expect(a.calls).toEqual(b.calls);
      // the finished frame shows the payoff badges and no dark veil on top
      expect(a.calls.filter((c) => c.fn === 'fillRect' && (c.args[2] as number) === 320 && (c.args[3] as number) === 180).length).toBeLessThan(2);
    });
  });
}
