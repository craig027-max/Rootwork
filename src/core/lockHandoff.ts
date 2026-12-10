/**
 * A locked root, Rush level, or lesson asks a grown-up. The card stays
 * price-free. Keep playing returns to the kid. I’m a grown-up opens the same
 * full set as For grown-ups, and the math check still sits in front of the plan.
 * A paid account goes to the learners instead, still behind that check.
 */

export const LOCK_KID_LINE =
  'This one is locked. A grown-up can open the full set for you.';

export const LOCK_KEEP_BUTTON = 'Keep playing';

export const LOCK_GROWNUP_BUTTON = "I'm a grown-up";

/** Where the grown-up button goes. Never the plan, and never a buy button. */
export function grownupFromLock(active: boolean): 'offer' | 'dashboard' {
  return active ? 'dashboard' : 'offer';
}
