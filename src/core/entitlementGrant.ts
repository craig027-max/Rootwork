import { SINGLE_SCHOLAR } from './singleScholar';

/** The entitlement columns a retry or a late refund has to respect. */
export interface StoredEntitlementGrant {
  stripe_payment_intent_id: string | null;
  status: string;
  granted_at: string;
  expires_at: string | null;
}

export interface EntitlementGrantPatch {
  parent_id: string;
  tier: typeof SINGLE_SCHOLAR.tier;
  seats: number;
  status: 'active' | 'refunded';
  source: 'stripe';
  stripe_customer_id: string | null;
  stripe_payment_intent_id: string | null;
  granted_at: string;
  expires_at: string;
  updated_at: string;
}

/**
 * The row a paid Checkout session should write.
 * A retry of the same charge keeps the original year.
 * A charge that was already refunded or disputed stays refunded, even when
 * checkout.session.completed is delivered again or arrives after the refund.
 * A different charge on a refunded row is a new purchase and starts a new year.
 */
export function grantEntitlementPatch(args: {
  parentId: string;
  paymentIntentId: string | null;
  customerId: string | null;
  now: Date;
  existing: StoredEntitlementGrant | null;
  revoked: boolean;
}): EntitlementGrantPatch {
  const nowIso = args.now.toISOString();
  const freshExpiry = new Date(args.now);
  freshExpiry.setFullYear(freshExpiry.getFullYear() + SINGLE_SCHOLAR.termYears);
  const existing = args.existing;
  const sameCharge =
    args.paymentIntentId != null &&
    existing != null &&
    existing.stripe_payment_intent_id === args.paymentIntentId;
  const refunded = args.revoked || (sameCharge && existing.status === 'refunded');
  return {
    parent_id: args.parentId,
    tier: SINGLE_SCHOLAR.tier,
    seats: SINGLE_SCHOLAR.seats,
    status: refunded ? 'refunded' : 'active',
    source: 'stripe',
    stripe_customer_id: args.customerId,
    stripe_payment_intent_id: args.paymentIntentId,
    granted_at: sameCharge ? existing.granted_at : nowIso,
    expires_at: sameCharge && existing.expires_at ? existing.expires_at : freshExpiry.toISOString(),
    updated_at: nowIso,
  };
}

/** Stripe webhook fields are an id string, or an object when the event is expanded. */
export function stripeRefId(value: unknown): string | null {
  if (typeof value === 'string' && value.length > 0) return value;
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id: unknown }).id;
    if (typeof id === 'string' && id.length > 0) return id;
  }
  return null;
}
