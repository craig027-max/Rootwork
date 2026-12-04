/**
 * Enter and Space belong to the control that has focus (Close, Try again,
 * Next). Number keys still answer, including when a button is focused.
 * Text fields keep every key.
 */
const ENTER_OWNER =
  'input, textarea, select, .q-x, .q-next, .q-go, .q-ghost, .q-chip, .q-daily-chip, .btn, .ww-hear, .ww-nav-btn, .ww-nav-cur, a';

export function quizShortcutOwnsKey(target: EventTarget | null, key: string): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest('input, textarea, select')) return true;
  if (key !== 'Enter' && key !== ' ') return false;
  return Boolean(target.closest(ENTER_OWNER));
}
