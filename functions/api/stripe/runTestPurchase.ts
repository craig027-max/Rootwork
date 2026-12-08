import Stripe from 'stripe';
import type { StoredReceipt } from '../../../src/core/checkoutRecord';
import type { Entitlement } from '../../../src/core/supabase';
import { SINGLE_SCHOLAR } from '../../../src/core/singleScholar';
import { setPurchaseClient, type PurchaseClient } from './purchaseClient';
import { onRequestPost } from './webhook';

/**
 * One signed test-mode Checkout completion, with a local stand-in for the
 * Visa 4242 charge. This does not call api.stripe.com and does not create a
 * price. A second delivery of the same event is an ack, not a second grant.
 *
 * The caller must point `@supabase/supabase-js` `createClient` at
 * `currentPurchaseClient()` before calling this.
 */

const SECRET = 'whsec_test_mode_purchase';
const ENV = {
  STRIPE_SECRET_KEY: 'sk_test_purchase_real',
  STRIPE_WEBHOOK_SECRET: SECRET,
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
};

const CREATED = Math.floor(Date.parse('2026-06-15T16:00:00.000Z') / 1000);
const PARENT_ID = 'parent_1';
const SESSION_ID = 'cs_test_parent_4242';
const PAYMENT_INTENT_ID = 'pi_test_4242';

type Row = Record<string, unknown>;
type Filter = { op: 'eq' | 'is' | 'in'; col: string; val: unknown };

function matches(row: Row, filters: Filter[]): boolean {
  return filters.every((filter) => {
    if (filter.op === 'eq') return row[filter.col] === filter.val;
    if (filter.op === 'in') return Array.isArray(filter.val) && filter.val.includes(row[filter.col]);
    return filter.val == null ? row[filter.col] == null : row[filter.col] === filter.val;
  });
}

function memoryDb() {
  const tables: Record<string, Row[]> = {
    entitlements: [],
    receipts: [],
    stripe_events: [],
    profiles: [{ id: PARENT_ID, role: null, consent_at: null, consent_method: null, vpc_payment_ref: null }],
  };

  function from(table: string) {
    const filters: Filter[] = [];
    let pending: { method: string; payload?: Row; onConflict?: string } | null = null;
    const chain: Record<string, unknown> = {};
    const rows = () => {
      if (!tables[table]) tables[table] = [];
      return tables[table];
    };
    const run = () => {
      const all = rows();
      if (!pending || pending.method === 'select') {
        return { data: all.filter((row) => matches(row, filters)), error: null };
      }
      if (pending.method === 'insert') {
        const payload = { ...(pending.payload ?? {}) };
        if (table === 'receipts' && payload.id == null) payload.id = 'receipt_test_4242';
        const duplicate =
          (table === 'stripe_events' && all.some((row) => row.event_id === payload.event_id)) ||
          (table === 'receipts' &&
            all.some(
              (row) =>
                row.checkout_session_id === payload.checkout_session_id ||
                row.receipt_number === payload.receipt_number,
            ));
        if (duplicate) return { data: null, error: { code: '23505', message: 'duplicate key' } };
        all.push(payload);
        return { data: payload, error: null };
      }
      if (pending.method === 'upsert') {
        const payload = { ...(pending.payload ?? {}) };
        if (table === 'entitlements' && payload.id == null) {
          payload.id = 'ent_test_4242';
          payload.created_at = payload.granted_at;
        }
        const key = pending.onConflict ?? 'id';
        const idx = all.findIndex((row) => row[key] === payload[key]);
        if (idx >= 0) all[idx] = { ...all[idx], ...payload };
        else all.push(payload);
        return { data: payload, error: null };
      }
      if (pending.method === 'update') {
        for (const row of all.filter((row) => matches(row, filters))) Object.assign(row, pending.payload);
        return { data: null, error: null };
      }
      if (pending.method === 'delete') {
        tables[table] = all.filter((row) => !matches(row, filters));
        return { data: null, error: null };
      }
      return { data: null, error: null };
    };
    chain.select = () => {
      if (!pending) pending = { method: 'select' };
      return chain;
    };
    chain.insert = (payload: Row) => {
      pending = { method: 'insert', payload };
      return chain;
    };
    chain.upsert = (payload: Row, options?: { onConflict?: string }) => {
      pending = { method: 'upsert', payload, onConflict: options?.onConflict };
      return chain;
    };
    chain.update = (payload: Row) => {
      pending = { method: 'update', payload };
      return chain;
    };
    chain.delete = () => {
      pending = { method: 'delete' };
      return chain;
    };
    chain.eq = (col: string, val: unknown) => {
      filters.push({ op: 'eq', col, val });
      return chain;
    };
    chain.is = (col: string, val: unknown) => {
      filters.push({ op: 'is', col, val });
      return chain;
    };
    chain.in = (col: string, val: unknown) => {
      filters.push({ op: 'in', col, val });
      return chain;
    };
    chain.order = () => chain;
    chain.limit = () => chain;
    chain.maybeSingle = async () => {
      const result = run();
      const list = Array.isArray(result.data) ? result.data : [];
      return { data: list[0] ?? null, error: result.error };
    };
    chain.then = (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) =>
      Promise.resolve(run()).then(resolve, reject);
    return chain;
  }

  return { tables, client: { from } satisfies PurchaseClient };
}

function paidEvent() {
  return {
    id: 'evt_test_4242',
    object: 'event',
    livemode: false,
    type: 'checkout.session.completed',
    data: {
      object: {
        id: SESSION_ID,
        object: 'checkout.session',
        created: CREATED,
        livemode: false,
        currency: 'usd',
        amount_subtotal: SINGLE_SCHOLAR.priceCents,
        amount_total: SINGLE_SCHOLAR.priceCents,
        total_details: { amount_discount: 0, amount_tax: 0, amount_shipping: 0 },
        payment_status: 'paid',
        payment_intent: PAYMENT_INTENT_ID,
        customer: 'cus_test_4242',
        client_reference_id: PARENT_ID,
        metadata: { parent_id: PARENT_ID, tier: 'single' },
      },
    },
  };
}

async function signedRequest(event: unknown) {
  const payload = JSON.stringify(event);
  const stripe = new Stripe(ENV.STRIPE_SECRET_KEY, {
    httpClient: Stripe.createFetchHttpClient(),
  });
  const signature = await stripe.webhooks.generateTestHeaderStringAsync({
    payload,
    secret: SECRET,
    cryptoProvider: Stripe.createSubtleCryptoProvider(),
  });
  return new Request('https://words.example/api/stripe/webhook', {
    method: 'POST',
    headers: { 'stripe-signature': signature },
    body: payload,
  });
}

function asReceipt(row: Row): StoredReceipt {
  return {
    id: String(row.id),
    parent_id: String(row.parent_id),
    checkout_session_id: String(row.checkout_session_id),
    receipt_number: String(row.receipt_number),
    stripe_payment_intent_id: row.stripe_payment_intent_id == null ? null : String(row.stripe_payment_intent_id),
    purchased_at: String(row.purchased_at),
    term_start: String(row.term_start),
    item: String(row.item),
    base_cents: Number(row.base_cents),
    discount_cents: Number(row.discount_cents),
    tax_cents: Number(row.tax_cents),
    fee_cents: Number(row.fee_cents),
    total_paid_cents: Number(row.total_paid_cents),
    card_brand: String(row.card_brand),
    card_last4: String(row.card_last4),
    student_name: row.student_name == null ? null : String(row.student_name),
  };
}

function asEntitlement(row: Row): Entitlement {
  const status = row.status;
  if (status !== 'active' && status !== 'expired' && status !== 'refunded') {
    throw new Error(`unexpected entitlement status ${String(status)}`);
  }
  const source = row.source;
  if (source !== 'stripe' && source !== 'pep' && source !== 'manual') {
    throw new Error(`unexpected entitlement source ${String(source)}`);
  }
  const tier = row.tier;
  if (tier !== 'single' && tier !== 'multi') throw new Error(`unexpected tier ${String(tier)}`);
  return {
    id: String(row.id),
    parent_id: String(row.parent_id),
    tier,
    seats: Number(row.seats),
    status,
    source,
    stripe_customer_id: row.stripe_customer_id == null ? null : String(row.stripe_customer_id),
    stripe_payment_intent_id:
      row.stripe_payment_intent_id == null ? null : String(row.stripe_payment_intent_id),
    granted_at: String(row.granted_at),
    expires_at: row.expires_at == null ? null : String(row.expires_at),
    created_at: String(row.created_at ?? row.granted_at),
    updated_at: String(row.updated_at),
  };
}

export interface SignedTestPurchase {
  entitlement: Entitlement;
  receipt: StoredReceipt;
  /** Card reads the stub answered. None of these left the machine. */
  stripeUrls: string[];
  retry: string;
}

export async function runSignedTestPurchase(): Promise<SignedTestPurchase> {
  const db = memoryDb();
  setPurchaseClient(db.client);
  const urls: string[] = [];
  const previous = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    urls.push(url);
    if (!url.startsWith('https://api.stripe.com/v1/payment_intents/pi_test_4242')) {
      throw new Error(`refusing unexpected request during test purchase: ${url}`);
    }
    return new Response(
      JSON.stringify({
        id: PAYMENT_INTENT_ID,
        object: 'payment_intent',
        latest_charge: {
          id: 'ch_test_4242',
          object: 'charge',
          payment_method_details: { type: 'card', card: { brand: 'visa', last4: '4242' } },
        },
      }),
      {
        status: 200,
        headers: { 'content-type': 'application/json', 'request-id': 'req_test_4242' },
      },
    );
  }) as typeof fetch;

  try {
    const event = paidEvent();
    const first = await onRequestPost({
      request: await signedRequest(event),
      env: ENV,
    } as unknown as Parameters<typeof onRequestPost>[0]);
    if (first.status !== 200 || (await first.text()) !== 'ok') {
      throw new Error(`test purchase was not accepted (${first.status})`);
    }
    const retry = await onRequestPost({
      request: await signedRequest(event),
      env: ENV,
    } as unknown as Parameters<typeof onRequestPost>[0]);
    const retryText = await retry.text();
    if (retry.status !== 200 || retryText !== 'duplicate') {
      throw new Error(`test purchase retry was not an ack (${retry.status} ${retryText})`);
    }
    const entitlements = db.tables.entitlements ?? [];
    const receipts = db.tables.receipts ?? [];
    if (entitlements.length !== 1 || receipts.length !== 1) {
      throw new Error(`expected one entitlement and one receipt, got ${entitlements.length} and ${receipts.length}`);
    }
    const entitlement = asEntitlement(entitlements[0] ?? {});
    const receipt = asReceipt(receipts[0] ?? {});
    if (entitlement.tier !== 'single' || entitlement.seats !== 1 || entitlement.status !== 'active') {
      throw new Error('test purchase did not grant Single Scholar');
    }
    if (receipt.total_paid_cents !== SINGLE_SCHOLAR.priceCents || receipt.card_last4 !== '4242') {
      throw new Error('test purchase receipt is not the Visa 4242 Single Scholar charge');
    }
    const granted = Date.parse(entitlement.granted_at);
    const expires = Date.parse(entitlement.expires_at ?? '');
    if (!(expires - granted > 360 * 24 * 60 * 60 * 1000 && expires - granted < 370 * 24 * 60 * 60 * 1000)) {
      throw new Error('test purchase term is not about one year');
    }
    return { entitlement, receipt, stripeUrls: urls, retry: retryText };
  } finally {
    globalThis.fetch = previous;
    setPurchaseClient(null);
  }
}
