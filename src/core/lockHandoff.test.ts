import { describe, expect, it } from 'vitest';
import {
  LOCK_GROWNUP_BUTTON,
  LOCK_KEEP_BUTTON,
  LOCK_KID_LINE,
  grownupFromLock,
} from './lockHandoff';

describe('grownupFromLock', () => {
  it('opens the price-free full set when this account has not paid', () => {
    expect(grownupFromLock(false)).toBe('offer');
  });

  it('opens the learners when this account is already unlocked', () => {
    expect(grownupFromLock(true)).toBe('dashboard');
  });
});

describe('lock card copy', () => {
  it('names the full set and keeps the price, the account, and the buy button off the card', () => {
    const text = [LOCK_KID_LINE, LOCK_KEEP_BUTTON, LOCK_GROWNUP_BUTTON].join('\n');
    expect(text).toContain('locked');
    expect(text).toContain('full set');
    expect(text).toContain('Keep playing');
    expect(text).toContain("I'm a grown-up");
    expect(text).not.toMatch(/\$|Choose|Sign in|Create account|Go Premium|mailto|nonrefundable/);
  });
});
