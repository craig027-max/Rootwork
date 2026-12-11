/**
 * Meaning-true scene overrides without editing the catalog file.
 * A parallel agent owns roots.data.ts — keep remaps here so merges stay clean.
 */
export const SCENE_OVERRIDE: Readonly<Record<string, string>> = {
  // Free set: Port / Trans shared generic motion; Anim shared dna with Bio.
  Port: 'port',
  Trans: 'trans',
  Anim: 'anim',
  // Story scenes (Sal pattern): each free-set root gets its own 7s scene.
  Bio: 'bio',
  Aqua: 'aqua',
  Photo: 'photo',
  Therm: 'therm',
  Geo: 'geo',
  Tele: 'tele',
  Graph: 'graph',
  Scope: 'scope',
  Phon: 'phon',
  Dict: 'dict',
  Struct: 'struct',
  Uni: 'uni',
  Bi: 'bi',
  Tri: 'tri',
  Sub: 'sub',
  Ped: 'ped',
  Pre: 'pre',
  Re: 're',
  Dec: 'dec',
  Flor: 'flor',
  Avi: 'avi',
  Digit: 'digit',
  Multi: 'multi',
  Cent: 'cent',
  Rupt: 'rupt',
  Manu: 'manu',
  Equ: 'equ',
  Min: 'min',
  Dis: 'dis',
  Mis: 'mis',
  Co: 'co',
  Mot: 'mot',
  Inter: 'inter',
  Super: 'super',
  Semi: 'semi',
  Anti: 'anti',
  Form: 'form',
  Fort: 'fort',
  Circum: 'circum',
  Contra: 'contra',
  Fract: 'fract',
  Sect: 'sect',
  Quad: 'quad',
  Pent: 'pent',
  Hex: 'hex',
  Sept: 'sept',
  Oct: 'oct',
  Mill: 'mill',
  Gon: 'gon',
  Later: 'later',
  Rect: 'rect',
  Prim: 'prim',
  Post: 'post',
  Herb: 'herb',
  Chlor: 'chlor',
  Dendr: 'dendr',
  Vor: 'vor',
  Saur: 'saur',
  Luna: 'luna',
  Noct: 'noct',
  Nimb: 'nimb',
  Alb: 'alb',

  // motion leftovers
  Ject: 'throw',
  Miss: 'send',
  Migr: 'migrate',
  Ven: 'arrive',
  Cede: 'depart',
  Fer: 'burden',

  // mind leftovers (Phobia / Mania / Soph called out first)
  Phobia: 'fear',
  Mania: 'craze',
  Soph: 'wisdom',
  Cogn: 'know',
  Sci: 'know',
  Psych: 'psyche',
  Neuro: 'nerve',
  Mnem: 'memory',
  Cerebr: 'mind',
  Phren: 'mind',
  Cephal: 'head',

  // heart leftovers
  Sent: 'feel',
  Path: 'feel',
  Hemo: 'blood',
  Sangu: 'blood',
  Card: 'heart',
  Phil: 'love',
  Cred: 'trust',
  Fid: 'trust',
  Gam: 'bond',
  Sanct: 'holy',

  // people leftovers
  Greg: 'together',
  Patr: 'father',
  Mater: 'mother',
  Anthro: 'human',
  Dem: 'crowd',
  Civ: 'citizen',

  // dna leftovers
  Vit: 'alive',
  Gen: 'birth',
  Zoo: 'beast',
  Nat: 'born',

  // scale leftovers
  Micro: 'tiny',
  Magn: 'huge',
  Macro: 'huge',
  Mega: 'huge',
  Metr: 'measure',

  // wrong leftovers
  Mal: 'bad',
  Dys: 'bad',
  Pseudo: 'false',
  Caco: 'harsh',

  // Not & Toward affix set — shared catalog keys need distinct pictures.
  // An- keeps `not`; Able/Less/Ab/Ad/De/Ex/Pro/En already have unique scenes.
  'In-': 'negate',
  Un: 'undo',
  Non: 'deny',
  Ante: 'prior',
  Fore: 'ahead',
  Over: 'excess',
  Under: 'beneath',
  Mid: 'halfway',
  Ous: 'laden',
};

/** Resolve the canvas scene key for a catalog root. */
export function sceneForRoot(root: { root: string; scene: string }): string {
  return SCENE_OVERRIDE[root.root] ?? root.scene;
}
