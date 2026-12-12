/** Catalog chip chrome — a waiting Rush miss is not a fake ✓. */
export type IndexChipKind = 'miss' | 'done' | 'lock' | 'open';

export function indexChipKind(opts: {
  missed?: boolean;
  owned?: boolean;
  locked?: boolean;
}): IndexChipKind {
  if (opts.missed) return 'miss';
  if (opts.owned) return 'done';
  if (opts.locked) return 'lock';
  return 'open';
}

export function indexChipLabel(rootName: string, kind: IndexChipKind): string {
  const name = rootName.replace(/\s+/g, ' ').trim();
  if (kind === 'miss') return name ? `Missed ${name}` : 'Missed';
  if (kind === 'done') return name ? `Remember ${name}` : 'Remember';
  if (kind === 'lock') return name ? `Locked ${name}` : 'Locked';
  return name;
}

/** Visible mark — Missed is not a blank Play chip, and not a fake ✓. */
export function indexChipMark(kind: IndexChipKind): string | null {
  if (kind === 'miss') return '!';
  if (kind === 'done') return '✓';
  if (kind === 'lock') return '🔒';
  return null;
}

/** Tier progress label — "3 / 26 · 12%". */
export function indexTierProgress(opts: { done: number; total: number }): string {
  const done = Math.max(0, opts.done);
  const total = Math.max(0, opts.total);
  if (total <= 0) return '0 / 0';
  const pct = Math.round((done / total) * 100);
  return `${done} / ${total} · ${pct}%`;
}

function cleanNames(names?: readonly string[]): string[] {
  const out: string[] = [];
  for (const raw of names ?? []) {
    const name = raw.replace(/\s+/g, ' ').trim();
    if (name && !out.includes(name)) out.push(name);
  }
  return out;
}

/** Browse heading — Remember over a miss, All Roots once it's done. */
export function indexHeading(missNames?: readonly string[]): string {
  return cleanNames(missNames)[0] ? 'Remember' : 'All Roots';
}

/** Browse sub — Missed Geo, not 183 roots over the same coral miss. */
export function indexSub(
  missNames?: readonly string[],
  opts: { rootCount?: number; tierCount?: number } = {},
): string {
  const names = cleanNames(missNames);
  if (names[0] && names[1]) return `Missed ${names[0]} · then ${names[1]}`;
  if (names[0]) return `Missed ${names[0]}`;
  const roots = opts.rootCount ?? 0;
  const tiers = opts.tierCount ?? 0;
  return `${roots} roots · ${tiers} tiers`;
}

/**
 * Missed Geo leads the tier — Bio ✓ must not greet them first.
 * Play order among misses stays; the rest keep catalog order.
 */
export function indexRootsMissFirst<T>(
  roots: readonly T[],
  missed: ReadonlySet<string>,
  idOf: (root: T) => string,
): T[] {
  if (missed.size === 0) return [...roots];
  const miss: T[] = [];
  const rest: T[] = [];
  for (const root of roots) {
    (missed.has(idOf(root)) ? miss : rest).push(root);
  }
  return miss.length === 0 ? [...roots] : [...miss, ...rest];
}

/** Section heading — Remember over a miss, Tier 1 — Starter once it's done. */
export function indexTierHeading(opts: {
  t: number;
  name: string;
  missNames?: readonly string[];
}): string {
  return cleanNames(opts.missNames)[0] ? 'Remember' : `Tier ${opts.t} — ${opts.name}`;
}

/** Section sub — Missed Geo, not Middle school · everyday roots over the same coral miss. */
export function indexTierSub(opts: {
  sub: string;
  missNames?: readonly string[];
}): string {
  const names = cleanNames(opts.missNames);
  if (names[0] && names[1]) return `Missed ${names[0]} · then ${names[1]}`;
  if (names[0]) return `Missed ${names[0]}`;
  return opts.sub;
}

/**
 * Missed Geo's section leads Browse — Tier 1 — Starter must not sit
 * over a later miss, and a Builder miss must not hide behind Starter.
 */
export function indexTiersMissFirst<T>(
  sections: readonly T[],
  hasMiss: (section: T) => boolean,
): T[] {
  const miss = sections.filter(hasMiss);
  const rest = sections.filter((section) => !hasMiss(section));
  return miss.length === 0 ? [...sections] : [...miss, ...rest];
}

/** Screen-reader tail for a "★ Test" chip — the pill itself is aria-hidden. */
export function indexChipTestAria(label: string, tested: boolean): string {
  return tested ? `${label}, often on school tests` : label;
}
