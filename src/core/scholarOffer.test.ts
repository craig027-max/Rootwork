import { describe, expect, it } from 'vitest';
import { SCHOLAR_VALUE_LEAD, SCHOLAR_VALUE_NEXT, scholarIncludes } from './scholarOffer';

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
});
