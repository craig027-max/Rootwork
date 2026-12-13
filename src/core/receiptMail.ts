/**
 * A mailto a parent can open from the receipt. It repeats the lines already
 * on that receipt, plus the signed-in parent account when we have one.
 * It does not call Stripe, and it does not change the stored receipt or the PDF.
 */
import { SUPPORT_EMAIL, receiptLines, type Receipt } from './receipt';

function oneLine(text: string): string {
  return text.replace(/[\r\n]+/g, ' ').replace(/[ \t]{2,}/g, ' ').trim();
}

/** A single mailbox, or null when the session has nothing safe to show. */
export function parentAccountEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return null;
  if (/[\s<>]/.test(trimmed)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return null;
  return trimmed;
}

/** Subject and body for “email support about this receipt.” */
export function receiptSupportMessage(
  receipt: Receipt,
  accountEmail: string | null | undefined,
): { subject: string; body: string } {
  const lines = receiptLines(receipt).map(oneLine);
  const account = parentAccountEmail(accountEmail);
  if (account) lines.push(`Parent account ${account}`);
  return {
    subject: oneLine(`Wondral Words receipt ${receipt.receiptNumber}`),
    body: lines.join('\n'),
  };
}

export function receiptSupportHref(receipt: Receipt, accountEmail: string | null | undefined): string {
  const { subject, body } = receiptSupportMessage(receipt, accountEmail);
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
