import { TESTED_ROOT_IDS } from '../data/testedRoots';

export interface PaywallLearnerProgress {
  completedRootCount: number;
  xp: number;
  streakCurrent: number;
}

export interface PaywallValueHighlight {
  id: string;
  text: string;
}

/**
 * True when the learner has meaningful free-play work worth calling out on the
 * parent plan screen (roots, XP, or an active streak).
 */
export function paywallHasLearnerProgress(p: PaywallLearnerProgress): boolean {
  return p.completedRootCount > 0 || p.xp > 0 || p.streakCurrent > 0;
}

/**
 * Warm carry-over line for parents. Null when there is nothing earned yet.
 */
export function paywallCarryOverLine(p: PaywallLearnerProgress): string | null {
  if (!paywallHasLearnerProgress(p)) return null;

  const bits: string[] = [];
  const roots = Math.max(0, Math.floor(p.completedRootCount));
  if (roots > 0) {
    bits.push(roots === 1 ? '1 completed root' : `${roots} completed roots`);
  }
  if (p.xp > 0) bits.push(`${Math.floor(p.xp).toLocaleString('en-US')} XP`);
  if (p.streakCurrent > 0) {
    const d = Math.floor(p.streakCurrent);
    bits.push(d === 1 ? 'a 1-day streak' : `a ${d}-day streak`);
  }

  const earned =
    bits.length === 1 ? bits[0]! : bits.length === 2 ? `${bits[0]} and ${bits[1]}` : `${bits.slice(0, -1).join(', ')}, and ${bits[bits.length - 1]}`;

  return `Your learner already has ${earned} on this device. It carries over automatically when you add their student profile after unlock.`;
}

function testedRootCount(): number {
  return TESTED_ROOT_IDS.size;
}

/**
 * Parent-only value bullets beside the plan price — counts come from the live
 * catalog, never hardcoded.
 */
export function paywallValueHighlights(rootCount: number): PaywallValueHighlight[] {
  const total = Number.isFinite(rootCount) && rootCount > 0 ? Math.floor(rootCount) : 0;
  const tested = testedRootCount();
  const rootsLine =
    total > 0
      ? `${total} animated root scenes with spoken pronunciation`
      : 'Animated root scenes with spoken pronunciation';
  const testedLine =
    tested > 0
      ? `${tested} ★ Test roots tied to school grade-level word lists (like Florida’s B.E.S.T. reading standards) and SAT and ACT vocabulary lists`
      : '★ Test roots tied to school grade-level word lists and SAT and ACT vocabulary lists';

  return [
    { id: 'scenes', text: rootsLine },
    { id: 'tested', text: testedLine },
    { id: 'sync', text: 'Cross-device progress sync for your student profile' },
    { id: 'rush', text: 'The full Root Rush quiz on every unlocked root' },
  ];
}