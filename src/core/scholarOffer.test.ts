import { describe, expect, it } from 'vitest';
import { FREE_TRIAL_ROOTS, ROOTS, isRootFree, rootId } from '../data/roots';
import { SCHOLAR_VALUE_LEAD, SCHOLAR_VALUE_NEXT, scholarIncludes, scholarValueLead } from './scholarOffer';

describe('scholar offer', () => {
  it('lists the full set with no price and no buy button', () => {
    const text = [
      SCHOLAR_VALUE_LEAD,
      SCHOLAR_VALUE_NEXT,
      ...scholarIncludes(152).map((item) => item.text),
    ].join('\n');
    expect(text).toContain('All 152 roots, in every tier');
    expect(text).toContain('The full Root Rush quiz');
    expect(text).toContain('One student');
    expect(text).toContain('One year of access, then it ends on its own');
    expect(text).toContain('A grown-up check is next');
    expect(text).not.toMatch(/\$|Choose|Sign in|Go Premium|nonrefundable/);
  });

  it('still names every root when the count is missing', () => {
    expect(scholarIncludes(0)[0]?.text).toBe('Every root, in every tier');
  });

  it('names how many starter roots stay free, with no price', () => {
    const free = ROOTS.filter((root) => isRootFree(rootId(root))).length;
    expect(free).toBe(FREE_TRIAL_ROOTS.length);
    expect(free).toBeGreaterThan(1);
    const rest = ROOTS.length - free;
    expect(rest).toBeGreaterThan(1);
    const lead = scholarValueLead(free, ROOTS.length);
    expect(lead).toBe(`The ${free} starter roots stay free. The full set opens the other ${rest}.`);
    expect(lead).not.toMatch(/\$|Choose|Sign in|Go Premium/);
    expect(scholarValueLead(0, ROOTS.length)).toBe(SCHOLAR_VALUE_LEAD);
    expect(scholarValueLead(1, 4)).toBe('The 1 starter root stays free. The full set opens the other 3.');
  });
});
