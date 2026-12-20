/**
 * "★ Test" badge set for root chips.
 *
 * A root is here when it is on at least two school grade-level root/affix
 * lists (Florida B.E.S.T. ELA Appendix D, Wake County NC, Avon IN, a grade
 * 1–6 classroom list) and/or at least two SAT/ACT vocabulary-prep lists.
 * `grade` is the earliest grade a school list teaches it (school roots only).
 * Research notes live outside the repo; names must match roots.data.ts exactly.
 *
 * The badge never carries a meaning or an example word, so it is safe before play.
 */
export interface TestedRoot {
  /** Earliest school grade that teaches this root (school-list roots only). */
  grade?: number;
  /** On at least two school grade-level lists. */
  school: boolean;
  /** On at least two SAT/ACT vocabulary-prep lists. */
  satAct: boolean;
}

export const TESTED_ROOTS: Readonly<Record<string, TestedRoot>> = {
  'Bio': { grade: 3, school: true, satAct: true },
  'Geo': { grade: 3, school: true, satAct: true },
  'Photo': { grade: 3, school: true, satAct: false },
  'Aqua': { grade: 3, school: true, satAct: false },
  'Tele': { grade: 3, school: true, satAct: false },
  'Therm': { grade: 3, school: true, satAct: true },
  'Graph': { grade: 3, school: true, satAct: true },
  'Scope': { grade: 3, school: true, satAct: false },
  'Phon': { grade: 3, school: true, satAct: true },
  'Port': { grade: 3, school: true, satAct: true },
  'Dict': { grade: 3, school: true, satAct: true },
  'Uni': { grade: 3, school: true, satAct: false },
  'Bi': { grade: 3, school: true, satAct: false },
  'Tri': { grade: 3, school: true, satAct: false },
  'Multi': { grade: 3, school: true, satAct: false },
  'Trans': { grade: 3, school: true, satAct: true },
  'Sub': { grade: 3, school: true, satAct: true },
  'Cent': { grade: 3, school: true, satAct: false },
  'Pre': { grade: 1, school: true, satAct: true },
  'Re': { grade: 1, school: true, satAct: true },
  'Dis': { grade: 1, school: true, satAct: true },
  'Mis': { grade: 2, school: true, satAct: false },
  'Co': { grade: 5, school: true, satAct: true },
  'Anim': { school: false, satAct: true },
  'Inter': { grade: 3, school: true, satAct: true },
  'Super': { grade: 3, school: true, satAct: true },
  'Semi': { grade: 3, school: true, satAct: false },
  'Anti': { grade: 3, school: true, satAct: true },
  'Form': { grade: 3, school: true, satAct: false },
  'Circum': { grade: 3, school: true, satAct: true },
  'Contra': { grade: 5, school: true, satAct: true },
  'Fract': { school: false, satAct: true },
  'Quad': { grade: 3, school: true, satAct: false },
  'Oct': { grade: 3, school: true, satAct: false },
  'Dec': { grade: 5, school: true, satAct: false },
  'Mill': { grade: 5, school: true, satAct: false },
  'Aur': { school: false, satAct: true },
  'Pac': { school: false, satAct: true },
  'Plic': { school: false, satAct: true },
  'Curr': { school: false, satAct: true },
  'Ambul': { school: false, satAct: true },
  'Err': { school: false, satAct: true },
  'Aug': { school: false, satAct: true },
  'Brev': { school: false, satAct: true },
  'Termin': { school: false, satAct: true },
  'Culp': { school: false, satAct: true },
  'Mut': { school: false, satAct: true },
  'Clam': { school: false, satAct: true },
  'Vol': { school: false, satAct: true },
  'An-': { grade: 3, school: true, satAct: true },
  'Ab': { school: false, satAct: true },
  'Ad': { school: false, satAct: true },
  'De': { grade: 3, school: true, satAct: true },
  'Ex': { grade: 4, school: true, satAct: true },
  'In-': { grade: 2, school: true, satAct: true },
  'Un': { grade: 1, school: true, satAct: false },
  'Non': { grade: 3, school: true, satAct: false },
  'Pro': { grade: 5, school: true, satAct: true },
  'Ante': { school: false, satAct: true },
  'En': { grade: 3, school: true, satAct: false },
  'Over': { grade: 3, school: true, satAct: false },
  'Fore': { grade: 3, school: true, satAct: false },
  'Mid': { grade: 3, school: true, satAct: false },
  'Under': { grade: 3, school: true, satAct: false },
  'Able': { grade: 3, school: true, satAct: true },
  'Ous': { grade: 2, school: true, satAct: true },
  'Less': { grade: 2, school: true, satAct: false },
  'Auto': { grade: 3, school: true, satAct: true },
  'Astro': { grade: 5, school: true, satAct: false },
  'Chrono': { grade: 3, school: true, satAct: true },
  'Spect': { grade: 3, school: true, satAct: true },
  'Aud': { grade: 3, school: true, satAct: true },
  'Vis': { grade: 3, school: true, satAct: true },
  'Ject': { grade: 5, school: true, satAct: true },
  'Tract': { grade: 4, school: true, satAct: true },
  'Scrib': { grade: 3, school: true, satAct: true },
  'Terr': { grade: 4, school: true, satAct: true },
  'Luc': { school: false, satAct: true },
  'Voc': { school: false, satAct: true },
  'Sent': { school: false, satAct: true },
  'Greg': { school: false, satAct: true },
  'Plac': { school: false, satAct: true },
  'Duc': { grade: 3, school: true, satAct: true },
  'Fac': { grade: 5, school: true, satAct: true },
  'Miss': { grade: 4, school: true, satAct: false },
  'Pos': { school: false, satAct: true },
  'Cap': { grade: 5, school: true, satAct: false },
  'Jud': { school: false, satAct: true },
  'Metr': { grade: 3, school: true, satAct: false },
  'Mono': { grade: 3, school: true, satAct: false },
  'Per': { school: false, satAct: true },
  'Ob': { school: false, satAct: true },
  'Syn': { school: false, satAct: true },
  'Intra': { school: false, satAct: true },
  'Retro': { school: false, satAct: true },
  'Se': { school: false, satAct: true },
  'Tend': { grade: 5, school: true, satAct: false },
  'Her': { school: false, satAct: true },
  'Ist': { grade: 3, school: true, satAct: false },
  'Ate': { grade: 3, school: true, satAct: true },
  'Bene': { grade: 6, school: true, satAct: true },
  'Mal': { grade: 3, school: true, satAct: true },
  'Magn': { school: false, satAct: true },
  'Micro': { grade: 3, school: true, satAct: true },
  'Macro': { school: false, satAct: true },
  'Anthro': { school: false, satAct: true },
  'Dem': { school: false, satAct: true },
  'Cycl': { grade: 3, school: true, satAct: false },
  'Hydro': { grade: 4, school: true, satAct: true },
  'Path': { school: false, satAct: true },
  'Log': { grade: 3, school: true, satAct: true },
  'Gen': { school: false, satAct: true },
  'Theo': { school: false, satAct: true },
  'Morph': { school: false, satAct: true },
  'Poly': { grade: 3, school: true, satAct: false },
  'Hypo': { school: false, satAct: true },
  'Hyper': { school: false, satAct: true },
  'Epi': { school: false, satAct: true },
  'Bel': { school: false, satAct: true },
  'Ambi': { school: false, satAct: true },
  'Cred': { school: false, satAct: true },
  'Fid': { school: false, satAct: true },
  'Loqu': { school: false, satAct: true },
  'Ver': { school: false, satAct: true },
  'Omni': { school: false, satAct: true },
  'Phil': { school: false, satAct: true },
  'Soph': { school: false, satAct: true },
  'Tang': { school: false, satAct: true },
  'Ten': { school: false, satAct: true },
  'Pend': { school: false, satAct: true },
  'Gress': { school: false, satAct: true },
  'Vert': { school: false, satAct: true },
  'Ven': { school: false, satAct: true },
  'Cede': { school: false, satAct: true },
  'Stat': { school: false, satAct: true },
  'Dign': { school: false, satAct: true },
  'Joc': { school: false, satAct: true },
  'Tac': { school: false, satAct: true },
  'Lumin': { school: false, satAct: true },
};

/** Roots that earn the ★ Test badge — size is safe for parent copy on the plan. */
export const TESTED_ROOT_IDS: ReadonlySet<string> = new Set(Object.keys(TESTED_ROOTS));

/** Chip pill text. */
export const TESTED_PILL = '★ Test';

/** Parent-only legend line (grown-ups screen). No links, no prices. */
export const TESTED_LEGEND =
  '★ Test = this root is on school grade-level word lists (like Florida’s B.E.S.T. reading standards) or on SAT and ACT vocabulary lists.';

/** True when a root name (e.g. "Bio") gets the "★ Test" badge. */
export function isTestedRoot(name: string): boolean {
  return Object.prototype.hasOwnProperty.call(TESTED_ROOTS, name);
}
