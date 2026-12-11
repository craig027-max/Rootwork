import { isEntitlementActive } from './entitlement';
import { formatLicenseEnd } from './redeem';
import type { Entitlement } from './supabase';

/**
 * What a grown-up should read about the one year on this account.
 * The date is the entitlement’s expires_at, on the reader’s local calendar
 * day (the same day a redeemed code calls “unlocked until”). No price.
 */
export type AccessTermKind = 'open' | 'ended' | 'refunded' | 'none';

export interface AccessTerm {
  kind: AccessTermKind;
  /** Local calendar day, when this row has one worth showing. */
  dateLabel: string | null;
  /**
   * The whole sentence when the year is over or the purchase was refunded.
   * Null while access is open, or when there is no row.
   */
  closedText: string | null;
}

const ENDED_NO_DATE =
  'This year has ended. The full set is locked again. The free starter roots stay free.';
const REFUNDED =
  'This purchase was refunded. The full set is locked. The free starter roots stay free.';

function localDay(iso: string | null): string | null {
  if (!iso) return null;
  const label = formatLicenseEnd(iso);
  return label || null;
}

export function accessTerm(ent: Entitlement | null, nowMs: number = Date.now()): AccessTerm {
  if (!ent) return { kind: 'none', dateLabel: null, closedText: null };
  if (ent.status === 'refunded') return { kind: 'refunded', dateLabel: null, closedText: REFUNDED };

  const dateLabel = localDay(ent.expires_at);
  if (isEntitlementActive(ent, nowMs)) {
    return { kind: 'open', dateLabel, closedText: null };
  }

  const endMs = ent.expires_at ? Date.parse(ent.expires_at) : Number.NaN;
  if (dateLabel && endMs <= nowMs) {
    return {
      kind: 'ended',
      dateLabel,
      closedText: `This year ended on ${dateLabel}. The full set is locked again. The free starter roots stay free.`,
    };
  }
  return { kind: 'ended', dateLabel: null, closedText: ENDED_NO_DATE };
}

/**
 * Keep the existing first sentence, and name the end date when the year is
 * still open. “You’re unlocked. Add …” becomes “You’re unlocked until
 * January 1, 2027. It ends on its own. Nothing renews. Add …”.
 */
export function openNotice(lead: string, term: AccessTerm): string {
  if (term.kind !== 'open' || !term.dateLabel) return lead;
  const dot = lead.indexOf('.');
  const dated = ` until ${term.dateLabel}. It ends on its own. Nothing renews.`;
  if (dot < 0) return `${lead}${dated}`;
  return `${lead.slice(0, dot)}${dated}${lead.slice(dot + 1)}`;
}
