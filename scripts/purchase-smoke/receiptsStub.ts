/**
 * Receipt reads for the local purchase screen smoke.
 * The row is the one the signed webhook just wrote. No Supabase call.
 */
import { checkoutRecordFromStored, type StoredReceipt } from '../../src/core/checkoutRecord';
import { cleanStudentName, receiptLearnerOffers } from '../../src/core/receipts.ts';

declare global {
  interface Window {
    __SMOKE_RECEIPT__?: StoredReceipt;
  }
}

export async function getLatestReceipt(parentId: string): Promise<StoredReceipt | null> {
  const row = window.__SMOKE_RECEIPT__;
  if (!row || row.parent_id !== parentId) return null;
  return row;
}

export async function saveReceiptStudentName(receiptId: string, name: string): Promise<string | null> {
  const studentName = cleanStudentName(name);
  const row = window.__SMOKE_RECEIPT__;
  if (row && row.id === receiptId) row.student_name = studentName;
  return studentName;
}

export function recordFromStored(row: StoredReceipt) {
  return checkoutRecordFromStored(row);
}

export { cleanStudentName, receiptLearnerOffers };
