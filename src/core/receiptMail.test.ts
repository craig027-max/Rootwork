import { describe, expect, it } from 'vitest';
import { SINGLE_SCHOLAR } from './singleScholar';
import { SUPPORT_EMAIL, buildReceipt, receiptLines, type CheckoutRecord } from './receipt';
import { pdfTextLines, receiptToPdf } from './receiptPdf';
import { parentAccountEmail, receiptSupportHref, receiptSupportMessage } from './receiptMail';

function record(): CheckoutRecord {
  return {
    receiptNumber: 'WW-ABCD-EFGH',
    purchasedAt: '2026-03-15T18:00:00.000Z',
    termStart: '2026-03-15',
    item: SINGLE_SCHOLAR.item,
    baseCents: SINGLE_SCHOLAR.priceCents,
    discountCents: 0,
    taxCents: 0,
    feeCents: 0,
    totalPaidCents: SINGLE_SCHOLAR.priceCents,
    card: { brand: 'Visa', last4: '4242' },
  };
}

describe('email support about this receipt', () => {
  it('uses the support address and the lines already on the receipt', () => {
    const receipt = buildReceipt(record());
    const message = receiptSupportMessage(receipt, 'parent@example.com');
    expect(message.subject).toBe('Wondral Words receipt WW-ABCD-EFGH');
    for (const line of receiptLines(receipt)) {
      expect(message.body).toContain(line.trim());
    }
    const studentAt = message.body.indexOf('Student name');
    const accountAt = message.body.indexOf('Parent account parent@example.com');
    const contactAt = message.body.indexOf(`Contact ${SUPPORT_EMAIL}`);
    expect(studentAt).toBeGreaterThan(-1);
    expect(accountAt).toBeGreaterThan(studentAt);
    expect(contactAt).toBeGreaterThan(accountAt);
    expect(message.body).toContain('Parent account parent@example.com');
    expect(message.body).toContain('$49.00');
    expect(message.body).toContain('Visa ****4242');
    expect(message.body.toLowerCase()).not.toContain('refund');

    const href = receiptSupportHref(receipt, 'parent@example.com');
    expect(href.startsWith(`mailto:${SUPPORT_EMAIL}?`)).toBe(true);
    const decoded = decodeURIComponent(href);
    expect(decoded).toContain(message.subject);
    expect(decoded).toContain('Parent account parent@example.com');
    expect(decoded).toContain('Receipt WW-ABCD-EFGH');
  });

  it('leaves the account off when the session has no mailbox', () => {
    const receipt = buildReceipt(record());
    expect(parentAccountEmail(null)).toBeNull();
    expect(parentAccountEmail('')).toBeNull();
    expect(parentAccountEmail('not an email')).toBeNull();
    expect(parentAccountEmail('parent@example.com\nBcc:evil@example.com')).toBeNull();
    const message = receiptSupportMessage(receipt, null);
    expect(message.body).not.toContain('Parent account');
    const plain = pdfTextLines(receiptToPdf(receipt)).join('\n');
    expect(plain).not.toContain('parent@example.com');
    expect(plain).not.toContain('Parent account');
    const saved = pdfTextLines(receiptToPdf(receipt, { parentAccount: 'parent@example.com' })).join('\n');
    expect(saved.indexOf('Parent account parent@example.com')).toBeGreaterThan(saved.indexOf('Student name'));
    expect(saved.indexOf(`Contact ${SUPPORT_EMAIL}`)).toBeGreaterThan(saved.indexOf('Parent account parent@example.com'));
    expect(saved).not.toMatch(/mailing address|EIN/);
    const skipped = pdfTextLines(receiptToPdf(receipt, { parentAccount: 'parent@exämple.com' })).join('\n');
    expect(skipped).not.toContain('Parent account');
    expect(skipped).toContain(`Contact ${SUPPORT_EMAIL}`);
  });

  it('keeps a broken receipt number on one line', () => {
    const receipt = buildReceipt({ ...record(), receiptNumber: 'WW-ABCD-EFGH\nBcc: evil@example.com' });
    const message = receiptSupportMessage(receipt, 'parent@example.com');
    expect(message.subject).not.toContain('\n');
    expect(message.body).not.toContain('\nBcc');
    expect(message.subject).toContain('WW-ABCD-EFGH');
  });
});
