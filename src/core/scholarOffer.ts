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
