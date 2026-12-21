import { Fragment, useEffect, useState, type FormEvent } from 'react';
import { useWondralStore } from '../app/store';
import {
  receiptLearnerOffers,
  recordFromStored,
  saveReceiptStudentName,
  type ReceiptLearner,
  type StoredReceipt,
} from '../core/receipts';
import { buildReceipt, receiptLines, type Receipt } from '../core/receipt';
import { parentAccountEmail, receiptSupportHref } from '../core/receiptMail';
import { receiptToPdf } from '../core/receiptPdf';
import { Button } from './components/Button';
import { Card } from './components/Card';

function downloadReceipt(receipt: Receipt, parentAccount: string | null) {
  const bytes = receiptToPdf(receipt, { parentAccount });
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Wondral-Words-${receipt.receiptNumber}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/**
 * A stored checkout receipt, on the parent dashboard. The optional student
 * name is the only field a parent can change. Download, copy, and email
 * use the lines on this screen, including the parent account when we have
 * one. No mailing address and no EIN.
 */
export function ReceiptPanel({
  row,
  onSaved,
  learners = [],
}: {
  row: StoredReceipt;
  onSaved?: (row: StoredReceipt) => void;
  /** Learners on this account. A blank receipt can take one of their names. */
  learners?: readonly ReceiptLearner[];
}) {
  const authUser = useWondralStore((s) => s.authUser);
  const accountEmail =
    authUser && !authUser.isAnonymous ? parentAccountEmail(authUser.email) : null;
  const [name, setName] = useState(row.student_name ?? '');
  const [current, setCurrent] = useState(row);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<'number' | 'lines' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const receipt = buildReceipt(recordFromStored(current));
  const learnerOffers = receiptLearnerOffers(current.student_name, name, learners);
  const rows = [
    ['Seller', receipt.seller],
    ['Brand', receipt.brand],
    ['Receipt', receipt.receiptNumber],
    ['Purchase date', receipt.purchaseDate],
    ['Item', receipt.item],
    ['Service term', `${receipt.termStart} to ${receipt.termEnd}`],
    ['Base price', receipt.basePrice],
    ['Discounts', receipt.discounts],
    ['Tax', receipt.tax],
    ['Fees', receipt.fees],
    ['Total paid', receipt.totalPaid],
    ['Payment method', receipt.paymentMethod],
    ['Status', receipt.paidInFull],
    ['Student name', receipt.studentName ?? ''],
    ...(accountEmail ? [['Parent account', accountEmail] as const] : []),
    ['Contact', receipt.supportEmail],
  ] as const;

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(null), 2500);
    return () => window.clearTimeout(id);
  }, [copied]);

  async function persistName(): Promise<StoredReceipt> {
    setError(null);
    const saved = await saveReceiptStudentName(current.id, name);
    const next = { ...current, student_name: saved };
    setCurrent(next);
    setName(saved ?? '');
    onSaved?.(next);
    return next;
  }

  async function saveLearner(learnerName: string) {
    setBusy(true);
    setError(null);
    try {
      const saved = await saveReceiptStudentName(current.id, learnerName);
      const next = { ...current, student_name: saved };
      setCurrent(next);
      setName(saved ?? '');
      onSaved?.(next);
    } catch (err) {
      setError((err as Error).message || 'Could not save the student name.');
    } finally {
      setBusy(false);
    }
  }

  async function save(event?: FormEvent) {
    event?.preventDefault();
    setBusy(true);
    try {
      await persistName();
    } catch (err) {
      setError((err as Error).message || 'Could not save the student name.');
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    setBusy(true);
    setError(null);
    try {
      const next = name.trim() === (current.student_name ?? '') ? current : await persistName();
      downloadReceipt(buildReceipt(recordFromStored(next)), accountEmail);
    } catch (err) {
      setError((err as Error).message || 'Could not download the receipt.');
    } finally {
      setBusy(false);
    }
  }

  async function copyText(kind: 'number' | 'lines', text: string, failure: string) {
    setError(null);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('unavailable');
      await navigator.clipboard.writeText(text);
      setCopied(kind);
    } catch {
      setCopied(null);
      setError(failure);
    }
  }

  function copyNumber() {
    return copyText('number', receipt.receiptNumber, 'Could not copy the receipt number. It is on this receipt.');
  }

  function copyReceipt() {
    return copyText(
      'lines',
      receiptLines(receipt, accountEmail).join('\n'),
      'Could not copy the receipt. It is on this screen.',
    );
  }

  return (
    <Card className="ww-stack" data-screen="parent-receipt">
      <div>
        <p className="ww-eyebrow">Receipt</p>
        <h2 className="text-gradient">Your purchase</h2>
      </div>
      <dl className="ww-receipt">
        {rows.map(([label, value]) => (
          <Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}
      </dl>
      <form className="ww-stack" onSubmit={(event) => void save(event)}>
        <label className="ww-receipt-label" htmlFor="ww-receipt-student">
          Student name, optional
        </label>
        <input
          id="ww-receipt-student"
          className="ww-input"
          value={name}
          maxLength={40}
          autoComplete="off"
          onChange={(event) => setName(event.target.value)}
        />
        {error ? (
          <div className="ww-notice is-error" role="alert">
            {error}
          </div>
        ) : null}
        <div className="ww-receipt-actions">
          {learnerOffers.map((learner) => (
            <Button
              key={learner.id}
              type="button"
              data-action="use-learner"
              disabled={busy}
              onClick={() => void saveLearner(learner.name)}
            >
              {`Use ${learner.name} on this receipt`}
            </Button>
          ))}
          <Button type="submit" variant="ghost" disabled={busy}>
            {busy ? 'Saving…' : 'Save student name'}
          </Button>
          <Button type="button" disabled={busy} onClick={() => void download()}>
            Download PDF
          </Button>
          <Button type="button" variant="ghost" data-action="copy-receipt" onClick={() => void copyReceipt()}>
            {copied === 'lines' ? 'Copied' : 'Copy receipt'}
          </Button>
          <a
            className="btn btn-ghost"
            data-action="email-receipt"
            href={receiptSupportHref(receipt, accountEmail)}
            style={{ textDecoration: 'none' }}
          >
            Email this receipt
          </a>
          <Button type="button" variant="ghost" data-action="copy-receipt-number" onClick={() => void copyNumber()}>
            {copied === 'number' ? 'Copied' : 'Copy receipt number'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
