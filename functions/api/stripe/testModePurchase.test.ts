import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Stripe from 'stripe';
import { checkoutRecordFromStored } from '../../../src/core/checkoutRecord';
import { buildReceipt } from '../../../src/core/receipt';
import { SINGLE_SCHOLAR } from '../../../src/core/singleScholar';

// Real Stripe signing and the real Stripe client. The card charge is a local
// stand-in for Visa 4242. This does not call api.stripe.com and does not create
// a price.

const { createClientMock } = vi.hoisted(() => ({ createClientMock: vi.fn() }));

vi.mock('@supabase/supabase-js', () => ({ createClient: createClientMock }));

import { onRequestPost } from './webhook';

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
    profiles: [{ id: 'parent_1', role: null, consent_at: null, consent_method: null, vpc_payment_ref: null }],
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
        const payload = pending.payload ?? {};
        const duplicate =
          (table === 'stripe_events' && all.some((row) => row.event_id === payload.event_id)) ||
          (table === 'receipts' &&
            all.some(
              (row) =>
                row.checkout_session_id === payload.checkout_session_id ||
                row.receipt_number === payload.receipt_number,
            ));
        if (duplicate) return { data: null, error: { code: '23505', message: 'duplicate key' } };
        all.push({ ...payload });
        return { data: payload, error: null };
      }
      if (pending.method === 'upsert') {
        const payload = pending.payload ?? {};
        const key = pending.onConflict ?? 'id';
        const idx = all.findIndex((row) => row[key] === payload[key]);
        if (idx >= 0) all[idx] = { ...all[idx], ...payload };
        else all.push({ ...payload });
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

  return { tables, client: { from } };
}

const SECRET = 'whsec_test_mode_purchase';
const ENV = {
  STRIPE_SECRET_KEY: 'sk_test_purchase_real',
  STRIPE_WEBHOOK_SECRET: SECRET,
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
};

const CREATED = Math.floor(Date.parse('2026-03-15T00:00:00.000Z') / 1000);

function paidEvent(livemode: boolean) {
  return {
    id: livemode ? 'evt_live_ignored' : 'evt_test_4242',
    object: 'event',
    livemode,
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_test_parent_4242',
        object: 'checkout.session',
        created: CREATED,
        livemode,
        currency: 'usd',
        amount_subtotal: SINGLE_SCHOLAR.priceCents,
        amount_total: SINGLE_SCHOLAR.priceCents,
        total_details: { amount_discount: 0, amount_tax: 0, amount_shipping: 0 },
        payment_status: 'paid',
        payment_intent: 'pi_test_4242',
        customer: 'cus_test_4242',
        client_reference_id: 'parent_1',
        metadata: { parent_id: 'parent_1', tier: 'single' },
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

function stubCardCharge() {
  const urls: string[] = [];
  vi.stubGlobal('fetch', async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    urls.push(url);
    expect(url.startsWith('https://api.stripe.com/')).toBe(true);
    if (!url.includes('/v1/payment_intents/pi_test_4242')) {
      return new Response(JSON.stringify({ error: { message: 'not found', type: 'invalid_request_error' } }), {
        status: 404,
        headers: { 'content-type': 'application/json', 'request-id': 'req_missing' },
      });
    }
    return new Response(
      JSON.stringify({
        id: 'pi_test_4242',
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
  });
  return urls;
}

let db: ReturnType<typeof memoryDb>;

beforeEach(() => {
  db = memoryDb();
  createClientMock.mockImplementation(() => db.client);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('signed test-mode purchase', () => {
  it('writes one Single Scholar receipt for Visa 4242 and ignores a retry', async () => {
    const urls = stubCardCharge();
    const first = await onRequestPost({
      request: await signedRequest(paidEvent(false)),
      env: ENV,
    } as unknown as Parameters<typeof onRequestPost>[0]);
    expect(first.status).toBe(200);
    expect(await first.text()).toBe('ok');
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain('/v1/payment_intents/pi_test_4242');

    const entitlements = db.tables.entitlements ?? [];
    const receipts = db.tables.receipts ?? [];
    expect(entitlements).toHaveLength(1);
    expect(entitlements[0]).toMatchObject({
      parent_id: 'parent_1',
      tier: 'single',
      seats: 1,
      status: 'active',
      source: 'stripe',
      stripe_payment_intent_id: 'pi_test_4242',
    });
    expect(entitlements[0]?.granted_at).toBe(new Date(CREATED * 1000).toISOString());
    const granted = Date.parse(String(entitlements[0]?.granted_at));
    const expires = Date.parse(String(entitlements[0]?.expires_at));
    expect(expires - granted).toBeGreaterThan(360 * 24 * 60 * 60 * 1000);
    expect(expires - granted).toBeLessThan(370 * 24 * 60 * 60 * 1000);

    expect(receipts).toHaveLength(1);
    const stored = receipts[0] as unknown as Parameters<typeof checkoutRecordFromStored>[0];
    const receipt = buildReceipt(checkoutRecordFromStored(stored));
    expect(receipt.seller).toBe('Thompson Education Apps LLC');
    expect(receipt.totalPaid).toBe('$49.00');
    expect(receipt.paymentMethod).toBe('Visa ****4242');
    expect(receipt.paidInFull).toBe('Paid in full');
    expect(stored.card_last4).toBe('4242');
    expect(stored.total_paid_cents).toBe(4900);

    const retry = await onRequestPost({
      request: await signedRequest(paidEvent(false)),
      env: ENV,
    } as unknown as Parameters<typeof onRequestPost>[0]);
    expect(retry.status).toBe(200);
    expect(await retry.text()).toBe('duplicate');
    expect(receipts).toHaveLength(1);
    expect(urls).toHaveLength(1);
  });

  it('acks a signed livemode event and does not read the card or write a row', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const urls = stubCardCharge();
    const res = await onRequestPost({
      request: await signedRequest(paidEvent(true)),
      env: ENV,
    } as unknown as Parameters<typeof onRequestPost>[0]);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'livemode_rejected' });
    expect(urls).toHaveLength(0);
    expect(db.tables.receipts).toHaveLength(0);
    expect(db.tables.entitlements).toHaveLength(0);
    expect(db.tables.stripe_events).toHaveLength(0);
    consoleError.mockRestore();
  });
});
