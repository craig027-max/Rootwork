/// <reference types="@cloudflare/workers-types" />
import Stripe from 'stripe';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  receiptInsertFromPaidSession,
  type ReceiptInsert,
} from '../../../src/core/checkoutRecord';
import { grantEntitlementPatch, stripeRefId } from '../../../src/core/entitlementGrant';
import { SINGLE_SCHOLAR } from '../../../src/core/singleScholar';
import { isStripeTestSecret } from './testModeKey';
import {
  STRIPE_SIGNATURE_TOLERANCE_SEC,
  bodyTooLarge,
  contentLengthTooLarge,
  jsonError,
  methodNotAllowed,
  parseStripeSignatureHeader,
  textResponse,
  timestampOutsideTolerance,
} from './stripeHttp';

interface Env {
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
}

/**
 * POST /api/stripe/webhook — Stripe event handler.
 *
 * Verifies the Stripe signature with Web Crypto (Workers have no Node crypto, so
 * the async constructEventAsync + SubtleCryptoProvider is required), dedupes via
 * the stripe_events table, then:
 *   - checkout.session.completed (PAID) → grants the parent's entitlement,
 *     stores one receipt row (amounts, card brand, last 4), and records the
 *     charge as COPPA VPC evidence;
 *   - charge.refunded (full refund) / charge.dispute.created → flips the
 *     entitlement to 'refunded' so access ends with the money.
 * The Stripe endpoint must be subscribed to all three event types (DEPLOYMENT.md).
 * Runs with the Supabase SERVICE ROLE (bypasses RLS); this is the ONLY writer of
 * entitlements and the consent-evidence columns, which is why clients have no
 * write policy.
 */
const handlePost: PagesFunction<Env> = async ({ request, env }) => {
  const parsedSig = parseStripeSignatureHeader(request.headers.get('stripe-signature'));
  if (!parsedSig.ok) {
    return jsonError(parsedSig.reason === 'missing' ? 'missing_stripe_signature' : 'malformed_stripe_signature', 400);
  }
  if (timestampOutsideTolerance(parsedSig.timestamp)) {
    return jsonError('stale_signature', 400);
  }

  // Fail CLOSED on a misconfigured secret. Web Crypto's importKey accepts a
  // zero-length HMAC key (Node's would throw), so an empty/unset webhook secret
  // would otherwise let FORGED events verify against the (known) empty key —
  // turning a Cloudflare env typo into an auth bypass that mints entitlements.
  if (!env.STRIPE_WEBHOOK_SECRET || !env.STRIPE_WEBHOOK_SECRET.startsWith('whsec_')) {
    return jsonError('webhook_secret_not_configured', 500);
  }
  // Test mode only. Do not construct a Stripe client with a live key, and do
  // not claim the event — a corrected test key can still process the retry.
  if (!isStripeTestSecret(env.STRIPE_SECRET_KEY)) {
    return jsonError('test_mode_key_required', 500);
  }

  if (contentLengthTooLarge(request.headers.get('content-length'))) {
    return jsonError('payload_too_large', 413);
  }

  // Read the RAW body exactly once: signature verification needs the unparsed
  // bytes, and re-reading a Workers request body throws.
  const raw = await request.text();
  if (bodyTooLarge(raw)) {
    return jsonError('payload_too_large', 413);
  }
  try {
    JSON.parse(raw);
  } catch {
    return jsonError('invalid_json', 400);
  }

  const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
    httpClient: Stripe.createFetchHttpClient(),
  });

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      raw,
      request.headers.get('stripe-signature') ?? '',
      env.STRIPE_WEBHOOK_SECRET,
      STRIPE_SIGNATURE_TOLERANCE_SEC,
      Stripe.createSubtleCryptoProvider(),
    );
  } catch {
    return jsonError('invalid_signature', 400);
  }

  // Test mode is enforced: a signed livemode event is refused and does not
  // grant access, read the card, or write a receipt.
  if (event.livemode === true) {
    console.error('[stripe] refused livemode event', event.id);
    return jsonError('livemode_rejected', 400);
  }

  if (event.type === 'checkout.session.completed') {
    const rejected = paidSessionRejection(event.data.object as Stripe.Checkout.Session);
    if (rejected) return jsonError(rejected, 400);
  }

  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Idempotency: claim the event id first. Stripe delivers at-least-once and
  // retries, so we can see the same event twice. A unique-violation (23505) means
  // we already handled it → ack 200 so Stripe stops retrying.
  const claim = await supabase
    .from('stripe_events')
    .insert({ event_id: event.id, type: event.type });
  if (claim.error) {
    if (claim.error.code === '23505') return textResponse('duplicate', 200);
    console.error('[stripe] event log error', claim.error.message);
    return jsonError('event_log_error', 500);
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const parentId = session.metadata?.parent_id ?? session.client_reference_id ?? null;
      if (parentId && session.payment_status === 'paid') {
        const paymentIntentId = paymentIntentIdOf(session);
        // A replay of the same Checkout session (new event id, claim released,
        // or a dashboard resend) must not extend the year or rewrite the receipt.
        if (await sessionAlreadyFulfilled(supabase, session.id)) {
          return textResponse('duplicate', 200);
        }
        // Build the receipt before granting. A paid session with the wrong
        // amount or no card throws, the claim is released, and Stripe retries.
        const receipt = await receiptForPaidSession(stripe, session, parentId, paymentIntentId);
        // The year starts when the parent paid — the same instant as the receipt.
        await grantEntitlement(supabase, {
          parentId,
          paymentIntentId,
          customerId: typeof session.customer === 'string' ? session.customer : null,
          now: purchaseInstant(session),
        });
        await storeReceipt(supabase, receipt);
      }
    } else if (event.type === 'charge.refunded') {
      // Fires for partial refunds too; `charge.refunded` is only true once the
      // charge is FULLY refunded. A partial (goodwill) refund keeps access.
      const charge = event.data.object as Stripe.Charge;
      if (charge.refunded) {
        const paymentIntentId = stripeRefId(charge.payment_intent);
        await revokeEntitlement(supabase, {
          paymentIntentId,
          // Charges created from a PaymentIntent inherit its metadata (we stamp
          // parent_id via payment_intent_data) — fallback if the PI id is absent.
          parentId: charge.metadata?.parent_id ?? null,
        });
        await rememberRevocation(supabase, event.id, paymentIntentId);
      }
    } else if (event.type === 'charge.dispute.created') {
      // A dispute freezes the funds immediately — revoke up front rather than
      // waiting for the outcome. If the parent wins the dispute, support can
      // re-grant manually (source='manual').
      const dispute = event.data.object as Stripe.Dispute;
      const paymentIntentId = stripeRefId(dispute.payment_intent);
      await revokeEntitlement(supabase, {
        paymentIntentId,
        parentId: null, // dispute metadata is Stripe's own, not our PI metadata
      });
      await rememberRevocation(supabase, event.id, paymentIntentId);
    }
  } catch (err) {
    // We claimed the event but processing failed. Release the claim so Stripe's
    // retry reprocesses (every write below is idempotent), then signal 500.
    await supabase.from('stripe_events').delete().eq('event_id', event.id);
    console.error('[stripe] webhook processing error', err);
    return jsonError('processing_error', 500);
  }

  return textResponse('ok', 200);
};

export const onRequestPost: PagesFunction<Env> = handlePost;

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'POST') return methodNotAllowed();
  return handlePost(context);
};

function paidSessionRejection(session: Stripe.Checkout.Session): string | null {
  if (session.payment_status !== 'paid') return 'unpaid_session';
  if (session.currency?.toLowerCase() !== SINGLE_SCHOLAR.currency) return 'wrong_currency';
  if (session.amount_total !== SINGLE_SCHOLAR.priceCents) return 'wrong_amount';
  return null;
}

/**
 * True when this Checkout session already wrote a receipt. A replay under a
 * new event id (claim released, dashboard resend) must not grant again or
 * rewrite that receipt. Same-charge year keeping still lives in
 * grantEntitlementPatch when the receipt has not landed yet.
 */
async function sessionAlreadyFulfilled(
  supabase: SupabaseClient,
  sessionId: string | undefined,
): Promise<boolean> {
  if (!sessionId) return false;
  const receipt = await supabase
    .from('receipts')
    .select('checkout_session_id')
    .eq('checkout_session_id', sessionId)
    .maybeSingle();
  if (receipt.error) throw new Error(`receipt lookup: ${receipt.error.message}`);
  return Boolean(receipt.data);
}

function purchaseInstant(session: Stripe.Checkout.Session): Date {
  const created = session.created;
  if (typeof created === 'number' && Number.isFinite(created) && created > 0) {
    const at = new Date(created * 1000);
    if (!Number.isNaN(at.getTime())) return at;
  }
  return new Date();
}

function paymentIntentIdOf(session: Stripe.Checkout.Session): string | null {
  const pi = session.payment_intent;
  if (typeof pi === 'string') return pi;
  if (pi && typeof pi === 'object') return pi.id;
  return null;
}

function cardFromPaymentIntent(pi: Stripe.PaymentIntent): { brand: string; last4: string } {
  const latest = pi.latest_charge;
  if (!latest || typeof latest === 'string') throw new Error('paid session has no charge');
  const card = latest.payment_method_details?.card;
  if (!card?.brand || !card.last4) throw new Error('paid session has no card');
  return { brand: card.brand, last4: card.last4 };
}

async function receiptForPaidSession(
  stripe: Stripe,
  session: Stripe.Checkout.Session,
  parentId: string,
  paymentIntentId: string | null,
): Promise<ReceiptInsert> {
  if (!session.id) throw new Error('paid session has no id');
  if (!paymentIntentId) throw new Error('paid session has no payment intent');
  const pi = await stripe.paymentIntents.retrieve(paymentIntentId, {
    expand: ['latest_charge'],
  });
  const card = cardFromPaymentIntent(pi);
  return receiptInsertFromPaidSession({
    parentId,
    sessionId: session.id,
    paymentIntentId,
    createdUnix: session.created,
    currency: session.currency,
    amountSubtotal: session.amount_subtotal,
    amountDiscount: session.total_details?.amount_discount ?? 0,
    amountTax: session.total_details?.amount_tax ?? 0,
    amountShipping: session.total_details?.amount_shipping ?? 0,
    amountTotal: session.amount_total,
    cardBrand: card.brand,
    cardLast4: card.last4,
  });
}

/**
 * Insert the receipt once. A unique conflict on this checkout session is the
 * retry of a write that already landed — ack it. A conflict that is not this
 * session (receipt-number collision) throws so Stripe retries.
 */
async function storeReceipt(supabase: SupabaseClient, row: ReceiptInsert): Promise<void> {
  const inserted = await supabase.from('receipts').insert(row);
  if (!inserted.error) return;
  if (inserted.error.code !== '23505') throw new Error(`receipt insert: ${inserted.error.message}`);
  const existing = await supabase
    .from('receipts')
    .select('checkout_session_id')
    .eq('checkout_session_id', row.checkout_session_id)
    .maybeSingle();
  if (existing.error) throw new Error(`receipt lookup: ${existing.error.message}`);
  if (existing.data) return;
  throw new Error('receipt number collision');
}

const REVOKE_EVENT_TYPES = ['charge.refunded', 'charge.dispute.created'] as const;

/**
 * A full refund or dispute records its payment intent on the event row, even
 * when the entitlement does not exist yet. A later grant for that charge
 * stays refunded instead of turning access back on.
 */
async function rememberRevocation(
  supabase: SupabaseClient,
  eventId: string,
  paymentIntentId: string | null,
): Promise<void> {
  if (!paymentIntentId) return;
  const upd = await supabase
    .from('stripe_events')
    .update({ payment_intent_id: paymentIntentId })
    .eq('event_id', eventId);
  if (upd.error) throw new Error(`revocation log: ${upd.error.message}`);
}

async function paymentWasRevoked(
  supabase: SupabaseClient,
  paymentIntentId: string | null,
): Promise<boolean> {
  if (!paymentIntentId) return false;
  const found = await supabase
    .from('stripe_events')
    .select('event_id')
    .eq('payment_intent_id', paymentIntentId)
    .in('type', [...REVOKE_EVENT_TYPES])
    .limit(1);
  if (found.error) throw new Error(`revocation lookup: ${found.error.message}`);
  return Array.isArray(found.data) && found.data.length > 0;
}

async function grantEntitlement(
  supabase: SupabaseClient,
  args: {
    parentId: string;
    paymentIntentId: string | null;
    customerId: string | null;
    now?: Date;
  },
): Promise<void> {
  const now = args.now ?? new Date();
  const existing = await supabase
    .from('entitlements')
    .select('stripe_payment_intent_id, status, granted_at, expires_at')
    .eq('parent_id', args.parentId)
    .maybeSingle();
  if (existing.error) throw new Error(`entitlement read: ${existing.error.message}`);
  const revoked = await paymentWasRevoked(supabase, args.paymentIntentId);

  const ent = await supabase.from('entitlements').upsert(
    grantEntitlementPatch({
      parentId: args.parentId,
      paymentIntentId: args.paymentIntentId,
      customerId: args.customerId,
      now,
      existing: existing.data ?? null,
      revoked,
    }),
    { onConflict: 'parent_id' },
  );
  if (ent.error) throw new Error(`entitlement upsert: ${ent.error.message}`);

  // VPC evidence on the profile. The Stripe charge is the strongest consent
  // record, so always stamp the method + charge ref...
  const evidence = await supabase
    .from('profiles')
    .update({ consent_method: 'stripe', vpc_payment_ref: args.paymentIntentId })
    .eq('id', args.parentId);
  if (evidence.error) throw new Error(`profile evidence: ${evidence.error.message}`);

  // ...but only set consent_at if it isn't already recorded, so we never clobber
  // an earlier (e.g. checkbox) consent timestamp.
  const firstConsent = await supabase
    .from('profiles')
    .update({ consent_at: now.toISOString() })
    .eq('id', args.parentId)
    .is('consent_at', null);
  if (firstConsent.error) throw new Error(`consent_at: ${firstConsent.error.message}`);

  // A paying user is definitively a parent — set the role if onboarding hadn't.
  const role = await supabase
    .from('profiles')
    .update({ role: 'parent' })
    .eq('id', args.parentId)
    .is('role', null);
  if (role.error) throw new Error(`role: ${role.error.message}`);
}

/**
 * Flip an entitlement to 'refunded' (used for full refunds AND disputes — the DB
 * status enum has no separate 'disputed'; either way the money is gone, so access
 * goes with it). Matches by stripe_payment_intent_id first: if the parent later
 * re-purchased, the row carries the NEW payment intent, so a refund of the OLD
 * charge correctly matches nothing. parent_id is the fallback when the event has
 * no usable PI reference. Idempotent — safe under Stripe's at-least-once retries.
 */
async function revokeEntitlement(
  supabase: SupabaseClient,
  args: { paymentIntentId: string | null; parentId: string | null },
): Promise<void> {
  const patch = { status: 'refunded', updated_at: new Date().toISOString() };

  if (args.paymentIntentId) {
    const byPi = await supabase
      .from('entitlements')
      .update(patch)
      .eq('stripe_payment_intent_id', args.paymentIntentId);
    if (byPi.error) throw new Error(`entitlement revoke (pi): ${byPi.error.message}`);
    return;
  }

  if (args.parentId) {
    // Only revoke a Stripe-granted row — never clobber a pep/manual grant.
    const byParent = await supabase
      .from('entitlements')
      .update(patch)
      .eq('parent_id', args.parentId)
      .eq('source', 'stripe');
    if (byParent.error) throw new Error(`entitlement revoke (parent): ${byParent.error.message}`);
    return;
  }

  // No usable reference — ack rather than 500: Stripe retries wouldn't add info.
  console.warn('[stripe] revoke event had no payment_intent or parent_id reference');
}
