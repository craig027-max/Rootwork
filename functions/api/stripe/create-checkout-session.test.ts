import { describe, it, expect, vi, beforeEach } from 'vitest';

// Stub-tests the (request, env) handler: Stripe's sessions.create and the
// Supabase auth/entitlement reads are mocked; requests are real Request objects.

const { sessionsCreate, pricesRetrieve, getUser, createClientMock } = vi.hoisted(() => ({
  sessionsCreate: vi.fn(),
  pricesRetrieve: vi.fn(),
  getUser: vi.fn(),
  createClientMock: vi.fn(),
}));

vi.mock('stripe', () => {
  class FakeStripe {
    checkout = { sessions: { create: sessionsCreate } };
    prices = { retrieve: pricesRetrieve };
    static createFetchHttpClient = vi.fn(() => ({}));
  }
  return { default: FakeStripe };
});

vi.mock('@supabase/supabase-js', () => ({ createClient: createClientMock }));

import { onRequest, onRequestPost } from './create-checkout-session';

type EntitlementRow = { status: string; expires_at: string | null } | null;

/** Supabase stub: auth.getUser + the entitlements pre-check query chain. */
function stubSupabase(entitlement: EntitlementRow, entitlementError: { message: string } | null = null) {
  createClientMock.mockImplementation(() => ({
    auth: { getUser },
    from: (table: string) => {
      expect(table).toBe('entitlements');
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: entitlement, error: entitlementError }),
          }),
        }),
      };
    },
  }));
}

const ENV = {
  STRIPE_SECRET_KEY: 'sk_test_1',
  STRIPE_PRICE_SINGLE: 'price_single_test',
  CHECKOUT_ENABLED: 'true',
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role-key',
};

function makeRequest(body: unknown = { tier: 'single' }, token: string | null = 'jwt-token') {
  return new Request('https://words.example/api/stripe/create-checkout-session', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
}

function invoke(request = makeRequest(), env: typeof ENV | Omit<typeof ENV, 'CHECKOUT_ENABLED'> = ENV) {
  return onRequestPost({ request, env } as unknown as Parameters<typeof onRequestPost>[0]);
}

function signedInUser(overrides: Record<string, unknown> = {}) {
  getUser.mockResolvedValue({
    data: { user: { id: 'parent_1', email: 'p@example.com', is_anonymous: false, ...overrides } },
    error: null,
  });
}

const FUTURE = '2099-01-01T00:00:00.000Z';
const PAST = '2020-01-01T00:00:00.000Z';

beforeEach(() => {
  vi.clearAllMocks();
  sessionsCreate.mockResolvedValue({ url: 'https://checkout.stripe.com/pay/cs_test' });
  pricesRetrieve.mockResolvedValue({
    id: 'price_single_test',
    active: true,
    type: 'one_time',
    currency: 'usd',
    unit_amount: 4900,
  });
  stubSupabase(null);
});

describe('create-checkout-session: auth', () => {
  it('rejects a non-POST method with 405 and Cache-Control no-store', async () => {
    const res = await onRequest({
      request: new Request('https://words.example/api/stripe/create-checkout-session', {
        method: 'GET',
      }),
      env: ENV,
    } as unknown as Parameters<typeof onRequest>[0]);
    expect(res.status).toBe(405);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('allow')).toBe('POST');
    expect(await res.json()).toEqual({ error: 'method_not_allowed' });
    expect(sessionsCreate).not.toHaveBeenCalled();
  });

  it('rejects a missing bearer token (401)', async () => {
    const res = await invoke(makeRequest({ tier: 'single' }, null));
    expect(res.status).toBe(401);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ error: 'unauthenticated' });
    expect(sessionsCreate).not.toHaveBeenCalled();
  });

  it('rejects a non-Bearer Authorization header (401)', async () => {
    const res = await invoke(
      new Request('https://words.example/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { authorization: 'Basic abcdef' },
        body: '{}',
      }),
    );
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'unauthenticated' });
    expect(getUser).not.toHaveBeenCalled();
    expect(sessionsCreate).not.toHaveBeenCalled();
  });

  it('rejects an invalid token (401)', async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: { message: 'bad jwt' } });
    const res = await invoke();
    expect(res.status).toBe(401);
    const body = await res.text();
    expect(JSON.parse(body)).toEqual({ error: 'unauthenticated' });
    expect(body).not.toContain('jwt-token');
    expect(body).not.toContain('bad jwt');
    expect(sessionsCreate).not.toHaveBeenCalled();
  });

  it('rejects an anonymous session (403 account_required) — consent needs a durable account', async () => {
    signedInUser({ is_anonymous: true });
    const res = await invoke();
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'account_required' });
    expect(sessionsCreate).not.toHaveBeenCalled();
  });
});

describe('create-checkout-session: double-purchase guard', () => {
  it('returns 409 already_entitled when an active, unexpired entitlement exists', async () => {
    signedInUser();
    stubSupabase({ status: 'active', expires_at: FUTURE });
    const res = await invoke();
    expect(res.status).toBe(409);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ error: 'already_entitled' });
    expect(sessionsCreate).not.toHaveBeenCalled();
  });

  it('returns 409 for an active entitlement with no expiry', async () => {
    signedInUser();
    stubSupabase({ status: 'active', expires_at: null });
    const res = await invoke();
    expect(res.status).toBe(409);
    expect(sessionsCreate).not.toHaveBeenCalled();
  });

  it('lets an EXPIRED entitlement buy again', async () => {
    signedInUser();
    stubSupabase({ status: 'active', expires_at: PAST });
    const res = await invoke();
    expect(res.status).toBe(200);
    expect(sessionsCreate).toHaveBeenCalledTimes(1);
  });

  it('lets a REFUNDED entitlement buy again', async () => {
    signedInUser();
    stubSupabase({ status: 'refunded', expires_at: FUTURE });
    const res = await invoke();
    expect(res.status).toBe(200);
    expect(sessionsCreate).toHaveBeenCalledTimes(1);
  });

  it('fails OPEN when the pre-check errors (a flaky read must not block all purchases)', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    signedInUser();
    stubSupabase(null, { message: 'db down' });
    const res = await invoke();
    expect(res.status).toBe(200);
    expect(sessionsCreate).toHaveBeenCalledTimes(1);
    consoleError.mockRestore();
  });
});

describe('create-checkout-session: session creation', () => {
  it('refuses when checkout is not explicitly enabled', async () => {
    signedInUser();
    const res = await invoke(makeRequest({ tier: 'single' }), { ...ENV, CHECKOUT_ENABLED: '' });
    expect(res.status).toBe(403);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ error: 'checkout_disabled' });
    expect(sessionsCreate).not.toHaveBeenCalled();
  });

  it('refuses unless CHECKOUT_ENABLED is the exact string true', async () => {
    signedInUser();
    for (const flag of ['TRUE', 'True', '1', 'yes', 'true ']) {
      const res = await invoke(makeRequest({ tier: 'single' }), { ...ENV, CHECKOUT_ENABLED: flag });
      expect(res.status).toBe(403);
      expect(await res.json()).toEqual({ error: 'checkout_disabled' });
    }
    expect(sessionsCreate).not.toHaveBeenCalled();
  });

  it('refuses when CHECKOUT_ENABLED is unset', async () => {
    const withoutFlag = {
      STRIPE_SECRET_KEY: ENV.STRIPE_SECRET_KEY,
      STRIPE_PRICE_SINGLE: ENV.STRIPE_PRICE_SINGLE,
      SUPABASE_URL: ENV.SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY: ENV.SUPABASE_SERVICE_ROLE_KEY,
    };
    const res = await invoke(makeRequest({ tier: 'single' }), withoutFlag);
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'checkout_disabled' });
    expect(sessionsCreate).not.toHaveBeenCalled();
  });

  it('stays disabled even when a live key is present', async () => {
    const res = await invoke(makeRequest({ tier: 'single' }), {
      ...ENV,
      CHECKOUT_ENABLED: '',
      STRIPE_SECRET_KEY: 'sk_live_nope',
    });
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'checkout_disabled' });
    expect(sessionsCreate).not.toHaveBeenCalled();
    expect(pricesRetrieve).not.toHaveBeenCalled();
  });

  it('refuses a live key when checkout is enabled and does not call Stripe', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await invoke(makeRequest({ tier: 'single' }), {
      ...ENV,
      STRIPE_SECRET_KEY: 'sk_live_nope',
    });
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'stripe_error' });
    expect(sessionsCreate).not.toHaveBeenCalled();
    expect(pricesRetrieve).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('creates a single-student session and ignores a multi body', async () => {
    signedInUser();
    const res = await invoke(makeRequest({ tier: 'multi' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ url: 'https://checkout.stripe.com/pay/cs_test' });
    expect(sessionsCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'payment',
        line_items: [{ price: 'price_single_test', quantity: 1 }],
        client_reference_id: 'parent_1',
        metadata: { parent_id: 'parent_1', tier: 'single' },
        payment_intent_data: {
          metadata: { parent_id: 'parent_1', tier: 'single' },
          statement_descriptor_suffix: 'WONDRAL WORDS',
          description:
            'Wondral Words — Single Scholar one-year license, no auto-renew',
        },
      }),
    );
    const arg = sessionsCreate.mock.calls[0]?.[0] as { payment_intent_data?: object };
    expect(arg.payment_intent_data).not.toHaveProperty('statement_descriptor');
  });

  it('defaults an unknown/missing tier to single', async () => {
    signedInUser();
    const res = await invoke(makeRequest({}));
    expect(res.status).toBe(200);
    expect(sessionsCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        line_items: [{ price: 'price_single_test', quantity: 1 }],
        metadata: { parent_id: 'parent_1', tier: 'single' },
      }),
    );
  });

  it('returns 500 price_not_configured when the tier price env is missing', async () => {
    signedInUser();
    const res = await invoke(makeRequest({ tier: 'single' }), { ...ENV, STRIPE_PRICE_SINGLE: '' });
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'price_not_configured' });
    expect(pricesRetrieve).not.toHaveBeenCalled();
  });

  it('refuses a Price that is not the one-time $49 Single Scholar charge', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    signedInUser();
    pricesRetrieve.mockResolvedValue({
      id: 'price_wrong',
      active: true,
      type: 'recurring',
      currency: 'usd',
      unit_amount: 7900,
    });
    const res = await invoke();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'price_not_configured' });
    expect(sessionsCreate).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('refuses an inactive Price', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    signedInUser();
    pricesRetrieve.mockResolvedValue({
      id: 'price_single_test',
      active: false,
      type: 'one_time',
      currency: 'usd',
      unit_amount: 4900,
    });
    const res = await invoke();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'price_not_configured' });
    expect(sessionsCreate).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('refuses a Price that is not usd 4900', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    signedInUser();
    pricesRetrieve.mockResolvedValue({
      id: 'price_single_test',
      active: true,
      type: 'one_time',
      currency: 'eur',
      unit_amount: 4900,
    });
    const eur = await invoke();
    expect(eur.status).toBe(500);
    expect(await eur.json()).toEqual({ error: 'price_not_configured' });

    pricesRetrieve.mockResolvedValue({
      id: 'price_single_test',
      active: true,
      type: 'one_time',
      currency: 'usd',
      unit_amount: 4800,
    });
    const amount = await invoke();
    expect(amount.status).toBe(500);
    expect(await amount.json()).toEqual({ error: 'price_not_configured' });
    expect(sessionsCreate).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('returns a generic 502 stripe_error when Stripe fails (no detail leaked)', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    signedInUser();
    sessionsCreate.mockRejectedValue(new Error('No such price: price_single_test'));
    const res = await invoke();
    expect(res.status).toBe(502);
    const body = await res.text();
    expect(JSON.parse(body)).toEqual({ error: 'stripe_error' });
    expect(body).not.toContain('price_single_test');
    expect(body).not.toContain('No such price');
    consoleError.mockRestore();
  });

  it('sets Cache-Control no-store on a created session', async () => {
    signedInUser();
    const res = await invoke();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
  });
});
