import { describe, expect, it } from 'vitest';
import { receiptLearnerOffers } from './receipts';

describe('receipt learner offers', () => {
  const ada = { id: 'stu_ada', name: 'Ada' };

  it('offers a learner when the receipt name is still blank', () => {
    expect(receiptLearnerOffers(null, '', [ada])).toEqual([ada]);
    expect(receiptLearnerOffers('  ', '  ', [{ id: 'stu_ada', name: '  Ada  ' }])).toEqual([ada]);
  });

  it('leaves a name the parent already saved', () => {
    expect(receiptLearnerOffers('Bea', '', [ada])).toEqual([]);
  });

  it('leaves a name the parent has started typing', () => {
    expect(receiptLearnerOffers(null, 'Bo', [ada])).toEqual([]);
  });

  it('skips a name the receipt cannot print, and repeats a name once', () => {
    expect(
      receiptLearnerOffers(null, '', [
        { id: 'stu_star', name: 'Ada 🌟' },
        ada,
        { id: 'stu_ada_2', name: 'Ada' },
      ]),
    ).toEqual([ada]);
  });
});
