/**
 * What Single Scholar includes, with no price. The value screen shows this
 * before the grown-up check. The plan shows the same list beside the price,
 * which stays behind that check.
 */
export interface ScholarInclude {
  id: 'roots' | 'rush' | 'student' | 'year';
  text: string;
}

export const SCHOLAR_VALUE_LEAD =
  'The free starter roots stay free. The full set opens every other root.';

/**
 * Concrete free-versus-full line. Counts come from the catalog. A missing
 * count falls back to the general line so the screen never invents a number.
 */
export function scholarValueLead(freeCount: number, rootCount: number): string {
  const free = whole(freeCount);
  const total = whole(rootCount);
  const rest = total > free ? total - free : 0;
  if (free > 0 && rest > 0) {
    const freeWord = free === 1 ? 'starter root stays' : 'starter roots stay';
    return `The ${free} ${freeWord} free. The full set opens the other ${rest}.`;
  }
  return SCHOLAR_VALUE_LEAD;
}

function whole(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.floor(n);
}

export const SCHOLAR_VALUE_NEXT =
  'A grown-up check is next. The price stays on the other side of that check.';

export function scholarIncludes(rootCount: number): ScholarInclude[] {
  const count = Number.isFinite(rootCount) && rootCount > 0 ? Math.floor(rootCount) : 0;
  return [
    {
      id: 'roots',
      text: count > 0 ? `All ${count} roots, in every tier` : 'Every root, in every tier',
    },
    { id: 'rush', text: 'The full Root Rush quiz' },
    { id: 'student', text: 'One student' },
    { id: 'year', text: 'One year of access, then it ends on its own' },
  ];
}
