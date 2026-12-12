import { termEndOneYearAfter } from './receipt';

/**
 * Entitlement `expires_at` for a Single Scholar card grant.
 * The parent's local "unlocked until" day matches the receipt service term end.
 * Access stays through the end of that calendar day in the reader's time zone.
 */
export function singleScholarExpiresAt(grantedAt: Date): string {
  const termEnd = termEndOneYearAfter(grantedAt.toISOString());
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(termEnd);
  if (!match) throw new Error('term end is not MM/DD/YYYY');
  const month = Number(match[1]);
  const day = Number(match[2]);
  const year = Number(match[3]);
  return new Date(year, month - 1, day, 23, 59, 59, 999).toISOString();
}