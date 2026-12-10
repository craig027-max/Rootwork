import { describe, expect, it } from 'vitest';
import { handleRedeem, type RedeemDeps } from './redeem';
import { decideRedeem, sha256Hex, type RedeemResult, type StoredActivationCode } from '../../../src/core/activationCode';
import { isEntitlementActive } from '../../../src/core/entitlement';
import type { Entitlement } from '../../../src/core/supabase';

const CODE = 'WW-7KQ3-MZ9T-PXRA';

/**
 * In-memory stand-in for public.redeem_activation_code. It runs the same
 * decision (decideRedeem) under a single lock, the way the SQL function holds
 * row locks for the whole transaction.
 */
function fakeDb(now: () => Date) {
  const codes = new Map<string, StoredActivationCode & { redeemed_by: string | null }>();
  const entitlements = new Map<string, Entitlement>();
  const parents = new Set<string>();
  let lock: Promise<unknown> = Promise.resolve();
  const redeem: RedeemDeps['redeem'] = ({ userId, codeHash }) => {
    const run = lock.then(async (): Promise<RedeemResult> => {
      await Promise.resolve(); // let a racing call queue up
      if (!parents.has(userId)) return { status: 'consent_required' };
      const at = now();
      const ent = entitlements.get(userId) ?? null;
      const code = codes.get(codeHash) ?? null;
      const decision = decideRedeem({
        code,
        hasActiveLicense: isEntitlementActive(ent, at.getTime()),
        activeUntil: ent?.expires_at ?? null,
        now: at,
      });
      if (decision.status === 'redeemed' && code) {
        code.redeemed_at = at.toISOString();
        code.redeemed_by = userId;
        entitlements.set(userId, {
          id: 'ent_' + userId,
          parent_id: userId,
          tier: 'single',
          seats: 1,
          status: 'active',
          source: 'code',
          stripe_customer_id: null,
          stripe_payment_intent_id: null,
          granted_at: at.toISOString(),
          expires_at: decision.expires_at ?? null,
          created_at: at.toISOString(),
          updated_at: at.toISOString(),
        });
      }
      return decision;
    });
    lock = run.catch(() => undefined);
    return run;
  };
  return { codes, entitlements, parents, redeem };
}

async function setup(opts: { now?: Date } = {}) {
  let clock = opts.now ?? new Date('2027-01-15T14:30:00.000Z');
  const db = fakeDb(() => clock);
  db.parents.add('parent_1');
  db.parents.add('parent_2');
  const hash = await sha256Hex('WW7KQ3MZ9TPXRA');
  db.codes.set(hash, { redeemed_at: null, revoked_at: null, redeem_by: null, redeemed_by: null });
  const delays: number[] = [];
  const deps: RedeemDeps = {
    getUser: async (token) =>
      token === 'anon' ? { id: 'anon_1', isAnonymous: true } : token.startsWith('tok_') ? { id: token.slice(4), isAnonymous: false } : null,
    redeem: db.redeem,
    delay: async (ms) => {
      delays.push(ms);
    },
  };
  return { db, deps, hash, delays, setNow: (d: Date) => (clock = d) };
}

function post(code: unknown, token: string | null = 'tok_parent_1', ip = '203.0.113.9') {
  const headers: Record<string, string> = { 'content-type': 'application/json', 'CF-Connecting-IP': ip };
  if (token) headers.Authorization = `Bearer ${token}`;
  return new Request('https://words.wondral.app/api/codes/redeem', {
    method: 'POST',
    headers,
    body: JSON.stringify({ code }),
  });
}

async function call(req: Request, deps: RedeemDeps) {
  const res = await handleRedeem(req, deps);
  return { http: res.status, body: (await res.json()) as RedeemResult };
}

describe('POST /api/codes/redeem', () => {
  it('redeems a code typed any way and grants exactly 12 months', async () => {
    const { deps, db } = await setup();
    const out = await call(post(' ww 7kq3-mz9t pxra '), deps);
    expect(out.http).toBe(200);
    expect(out.body).toEqual({ status: 'redeemed', expires_at: '2028-01-15T14:30:00.000Z' });
    const ent = db.entitlements.get('parent_1');
    expect(ent).toMatchObject({ tier: 'single', seats: 1, status: 'active', source: 'code' });
  });

  it('says used when the code was already redeemed', async () => {
    const { deps } = await setup();
    await call(post(CODE), deps);
    const out = await call(post(CODE, 'tok_parent_2'), deps);
    expect(out).toEqual({ http: 409, body: { status: 'used' } });
  });

  it('says expired after the redeem-by deadline', async () => {
    const { deps, db, hash } = await setup();
    db.codes.get(hash)!.redeem_by = '2027-01-01T00:00:00.000Z';
    expect(await call(post(CODE), deps)).toEqual({ http: 410, body: { status: 'expired' } });
  });

  it('says revoked for a revoked code', async () => {
    const { deps, db, hash } = await setup();
    db.codes.get(hash)!.revoked_at = '2027-01-02T00:00:00.000Z';
    expect(await call(post(CODE), deps)).toEqual({ http: 410, body: { status: 'revoked' } });
  });

  it('says unknown for a code that does not exist or cannot exist, and slows down', async () => {
    const { deps, delays } = await setup();
    expect(await call(post('WW-2222-3333-4444'), deps)).toEqual({ http: 404, body: { status: 'unknown' } });
    expect(await call(post('WW-0000-OOOO-1111'), deps)).toEqual({ http: 404, body: { status: 'unknown' } });
    expect(await call(post(42), deps)).toEqual({ http: 404, body: { status: 'unknown' } });
    expect(delays.length).toBe(3);
  });

  it('needs a signed-in, non-anonymous grown-up', async () => {
    const { deps, db, hash } = await setup();
    expect(await call(post(CODE, null), deps)).toEqual({ http: 401, body: { status: 'unauthenticated' } });
    expect(await call(post(CODE, 'anon'), deps)).toEqual({ http: 401, body: { status: 'unauthenticated' } });
    expect(await call(post(CODE, 'bogus'), deps)).toEqual({ http: 401, body: { status: 'unauthenticated' } });
    expect(db.codes.get(hash)!.redeemed_at).toBeNull();
  });

  it('asks for consent first when the account has no parent role yet', async () => {
    const { deps } = await setup();
    expect(await call(post(CODE, 'tok_new_parent'), deps)).toEqual({ http: 403, body: { status: 'consent_required' } });
  });

  it('keeps the code when the account already has an active license', async () => {
    const { deps, db, hash } = await setup();
    await call(post(CODE), deps);
    const second = await sha256Hex('WW2345ABCDEFGH');
    db.codes.set(second, { redeemed_at: null, revoked_at: null, redeem_by: null, redeemed_by: null });
    const out = await call(post('WW-2345-ABCD-EFGH'), deps);
    expect(out).toEqual({ http: 409, body: { status: 'already_active', expires_at: '2028-01-15T14:30:00.000Z' } });
    expect(db.codes.get(second)!.redeemed_at).toBeNull();
    expect(db.codes.get(hash)!.redeemed_by).toBe('parent_1');
  });

  it('lets only one of two racing submits redeem the code', async () => {
    const { deps, db, hash } = await setup();
    const [a, b] = await Promise.all([
      call(post(CODE, 'tok_parent_1'), deps),
      call(post(CODE, 'tok_parent_2'), deps),
    ]);
    const statuses = [a.body.status, b.body.status].sort();
    expect(statuses).toEqual(['redeemed', 'used']);
    expect(db.entitlements.size).toBe(1);
    expect(db.codes.get(hash)!.redeemed_by).toBe(a.body.status === 'redeemed' ? 'parent_1' : 'parent_2');
  });

  it('a double tap by the same parent redeems once', async () => {
    const { deps } = await setup();
    const results = await Promise.all([call(post(CODE), deps), call(post(CODE), deps)]);
    expect(results.map((r) => r.body.status).sort()).toEqual(['redeemed', 'used']);
  });

  it('stops granting access at expires_at', async () => {
    const { deps, db } = await setup();
    await call(post(CODE), deps);
    const ent = db.entitlements.get('parent_1')!;
    expect(isEntitlementActive(ent, Date.parse('2028-01-15T14:29:59.999Z'))).toBe(true);
    expect(isEntitlementActive(ent, Date.parse('2028-01-15T14:30:00.000Z'))).toBe(false);
  });

  it('hashes before the database: plaintext and raw IP never leave the handler', async () => {
    const { deps } = await setup();
    const seen: unknown[] = [];
    const spy: RedeemDeps = { ...deps, redeem: async (args) => (seen.push(args), deps.redeem(args)) };
    await call(post(CODE), spy);
    const json = JSON.stringify(seen);
    expect(json).not.toContain('7KQ3');
    expect(json).not.toContain('203.0.113.9');
    expect(json).toMatch(/"codeHash":"[0-9a-f]{64}"/);
  });

  it('answers unavailable when the migration is not applied', async () => {
    const { deps } = await setup();
    const missing: RedeemDeps = {
      ...deps,
      redeem: async () => {
        throw { code: 'PGRST202', message: 'Could not find the function' };
      },
    };
    expect(await call(post(CODE), missing)).toEqual({ http: 503, body: { status: 'unavailable' } });
  });

  it('answers a generic error for any other database failure', async () => {
    const { deps } = await setup();
    const broken: RedeemDeps = {
      ...deps,
      redeem: async () => {
        throw { code: '57014' };
      },
    };
    expect(await call(post(CODE), broken)).toEqual({ http: 500, body: { status: 'error' } });
  });

  it('passes rate limiting through', async () => {
    const { deps } = await setup();
    const limited: RedeemDeps = { ...deps, redeem: async () => ({ status: 'rate_limited' }) };
    expect(await call(post(CODE), limited)).toEqual({ http: 429, body: { status: 'rate_limited' } });
  });
});
