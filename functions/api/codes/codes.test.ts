import { describe, expect, it } from 'vitest';
import { handleStart, type StartDeps } from './start';
import { handleConfirm, type ConfirmDeps } from './confirm';
import { confirmationEmail, mailerFromEnv, type MailMessage } from './mailer';
import {
  activationEmailHash,
  decideConfirm,
  decideStart,
  hashActivationCode,
  sha256Hex,
  type RedeemResult,
  type StoredActivationCode,
  type StoredConfirmation,
} from '../../../src/core/activationCode';
import { isEntitlementActive } from '../../../src/core/entitlement';
import type { Entitlement } from '../../../src/core/supabase';

const CODE = 'WW-7KQ3-MZ9T-PXRA';
const EMAIL = 'family@example.com';
const T1 = 'A'.repeat(43);
const T2 = 'B'.repeat(43);

type DbCode = StoredActivationCode & { id: string; redeemed_by: string | null };
type DbConf = StoredConfirmation & { id: string; code_id: string; token_hash: string };

/**
 * In-memory stand-in for the SQL functions. It runs the same decisions
 * (decideStart / decideConfirm) one call at a time, the way the SQL functions
 * hold row locks for the whole transaction. The SQL itself was run on Postgres.
 */
function fakeDb(now: () => Date) {
  const codes = new Map<string, DbCode>();
  const confs: DbConf[] = [];
  const consents: Array<{ code_id: string; parent_id: string; method: string; consented_at: string }> = [];
  const entitlements = new Map<string, Entitlement>();
  const parents = new Set<string>(['parent_1', 'parent_2']);
  const failures: string[] = [];
  let lock: Promise<unknown> = Promise.resolve();
  const serial = <T>(fn: () => T): Promise<T> => {
    const run = lock.then(async () => {
      await Promise.resolve();
      return fn();
    });
    lock = run.catch(() => undefined);
    return run;
  };
  const licenseOf = (userId: string) => {
    const ent = entitlements.get(userId) ?? null;
    return { hasActiveLicense: isEntitlementActive(ent, now().getTime()), activeUntil: ent?.expires_at ?? null };
  };
  const start: StartDeps['start'] = ({ userId, codeHash, emailHash, tokenHash }) =>
    serial((): RedeemResult => {
      if (!parents.has(userId)) return { status: 'consent_required' };
      const at = now();
      const code = codes.get(codeHash) ?? null;
      for (const c of confs) if (!c.used_at && !c.cancelled_at && new Date(c.expires_at) <= at) c.cancelled_at = at.toISOString();
      const open = code ? (confs.find((c) => c.code_id === code.id && !c.used_at && !c.cancelled_at) ?? null) : null;
      const d = decideStart({ code, emailHash, userId, open, ...licenseOf(userId), now: at });
      if (!['pending', 'already_active', 'rate_limited'].includes(d.status)) failures.push(d.status);
      if (d.status === 'pending' && code) {
        if (open) open.cancelled_at = at.toISOString();
        confs.push({
          id: 'conf_' + confs.length,
          code_id: code.id,
          user_id: userId,
          token_hash: tokenHash,
          created_at: at.toISOString(),
          expires_at: d.expires_at!,
          used_at: null,
          cancelled_at: null,
        });
      }
      return d;
    });
  const cancel: StartDeps['cancel'] = async (tokenHash) => {
    const c = confs.find((x) => x.token_hash === tokenHash && !x.used_at);
    if (c) c.cancelled_at = now().toISOString();
  };
  const confirm: ConfirmDeps['confirm'] = ({ tokenHash }) =>
    serial((): RedeemResult => {
      const at = now();
      const conf = confs.find((c) => c.token_hash === tokenHash) ?? null;
      const code = conf ? ([...codes.values()].find((c) => c.id === conf.code_id) ?? null) : null;
      const d = decideConfirm({
        confirmation: conf,
        code,
        ...(conf ? licenseOf(conf.user_id) : { hasActiveLicense: false, activeUntil: null }),
        now: at,
      });
      if (d.status === 'link_invalid') failures.push('link_invalid');
      if (d.status === 'redeemed' && conf && code) {
        code.redeemed_at = at.toISOString();
        code.redeemed_by = conf.user_id;
        conf.used_at = at.toISOString();
        consents.push({ code_id: code.id, parent_id: conf.user_id, method: 'email_plus', consented_at: at.toISOString() });
        entitlements.set(conf.user_id, {
          id: 'ent_' + conf.user_id,
          parent_id: conf.user_id,
          tier: 'single',
          seats: 1,
          status: 'active',
          source: 'code',
          stripe_customer_id: null,
          stripe_payment_intent_id: null,
          granted_at: at.toISOString(),
          expires_at: d.expires_at ?? null,
          created_at: at.toISOString(),
          updated_at: at.toISOString(),
        });
      }
      return d;
    });
  return { codes, confs, consents, entitlements, parents, failures, start, cancel, confirm };
}

async function setup(opts: { configured?: boolean; sendFails?: boolean; now?: Date } = {}) {
  let clock = opts.now ?? new Date('2027-01-15T14:30:00.000Z');
  const db = fakeDb(() => clock);
  const codeHash = (await hashActivationCode(CODE))!;
  db.codes.set(codeHash, {
    id: 'code_1',
    email_hash: (await activationEmailHash(codeHash, EMAIL))!,
    redeemed_at: null,
    revoked_at: null,
    redeem_by: null,
    redeemed_by: null,
  });
  const sent: MailMessage[] = [];
  const tokens = [T1, T2, 'C'.repeat(43)];
  const delays: number[] = [];
  const start: StartDeps = {
    getUser: async (tok) =>
      tok === 'anon' ? { id: 'anon_1', isAnonymous: true } : tok.startsWith('tok_') ? { id: tok.slice(4), isAnonymous: false } : null,
    start: db.start,
    cancel: db.cancel,
    mailer:
      opts.configured === false
        ? null
        : {
            send: async (m) => {
              if (opts.sendFails) throw new Error('provider down');
              sent.push(m);
            },
          },
    origin: 'https://words.wondral.app',
    newToken: () => tokens.shift() ?? 'Z'.repeat(43),
    delay: async (ms) => void delays.push(ms),
  };
  const confirm: ConfirmDeps = { confirm: db.confirm, delay: start.delay };
  return { db, start, confirm, sent, delays, codeHash, advance: (ms: number) => (clock = new Date(clock.getTime() + ms)) };
}

function postStart(code: unknown, email: unknown, token: string | null = 'tok_parent_1') {
  const headers: Record<string, string> = { 'content-type': 'application/json', 'CF-Connecting-IP': '203.0.113.9' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return new Request('https://words.wondral.app/api/codes/start', { method: 'POST', headers, body: JSON.stringify({ code, email }) });
}
const postConfirm = (token: unknown) =>
  new Request('https://words.wondral.app/api/codes/confirm', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'CF-Connecting-IP': '203.0.113.9' },
    body: JSON.stringify({ token }),
  });
async function out(res: Response) {
  return { http: res.status, body: (await res.json()) as RedeemResult };
}

describe('POST /api/codes/start', () => {
  it('on a matching email, sends the link and holds the code without granting a seat', async () => {
    const { db, start, sent, codeHash } = await setup();
    const res = await out(await handleStart(postStart(' ww 7kq3-mz9t pxra ', '  Family@Example.COM '), start));
    expect(res).toEqual({ http: 202, body: { status: 'pending', expires_at: '2027-01-16T14:30:00.000Z' } });
    expect(sent).toHaveLength(1);
    expect(sent[0]!.to).toBe(EMAIL);
    expect(sent[0]!.text).toContain('https://words.wondral.app/redeem?confirm=' + T1);
    expect(sent[0]!.text).toContain('24 hours');
    expect(sent[0]!.text).not.toContain('7KQ3');
    expect(db.entitlements.size).toBe(0);
    expect(db.codes.get(codeHash)!.redeemed_at).toBeNull();
    expect(db.consents).toHaveLength(0);
  });

  it('only a hash of the token is stored; the link token never reaches the database call', async () => {
    const { db, start } = await setup();
    await handleStart(postStart(CODE, EMAIL), start);
    expect(db.confs[0]!.token_hash).toBe(await sha256Hex(T1));
    expect(JSON.stringify(db.confs)).not.toContain(T1);
  });

  it('says the email does not match, sends nothing, and counts a failed attempt', async () => {
    const { db, start, sent, delays } = await setup();
    const res = await out(await handleStart(postStart(CODE, 'someone-else@example.com'), start));
    expect(res).toEqual({ http: 403, body: { status: 'email_mismatch' } });
    expect(sent).toHaveLength(0);
    expect(db.confs).toHaveLength(0);
    expect(db.failures).toEqual(['email_mismatch']);
    expect(delays).toHaveLength(1);
  });

  it('answers used, expired, revoked and unknown', async () => {
    const { db, start, codeHash } = await setup();
    const code = db.codes.get(codeHash)!;
    expect((await out(await handleStart(postStart('WW-2222-3333-4444', EMAIL), start))).body.status).toBe('unknown');
    expect((await out(await handleStart(postStart('nope', EMAIL), start))).body.status).toBe('unknown');
    code.redeem_by = '2027-01-01T00:00:00.000Z';
    expect((await out(await handleStart(postStart(CODE, EMAIL), start))).body.status).toBe('expired');
    code.redeem_by = null;
    code.revoked_at = '2027-01-02T00:00:00.000Z';
    expect((await out(await handleStart(postStart(CODE, EMAIL), start))).body.status).toBe('revoked');
    code.revoked_at = null;
    code.redeemed_at = '2027-01-03T00:00:00.000Z';
    expect((await out(await handleStart(postStart(CODE, EMAIL), start))).body.status).toBe('used');
  });

  it('needs a signed-in, non-anonymous grown-up and a plausible email', async () => {
    const { start, db } = await setup();
    expect((await out(await handleStart(postStart(CODE, EMAIL, null), start))).body.status).toBe('unauthenticated');
    expect((await out(await handleStart(postStart(CODE, EMAIL, 'anon'), start))).body.status).toBe('unauthenticated');
    expect((await out(await handleStart(postStart(CODE, EMAIL, 'bogus'), start))).body.status).toBe('unauthenticated');
    expect((await out(await handleStart(postStart(CODE, 'not-an-email'), start))).body.status).toBe('email_invalid');
    expect((await out(await handleStart(postStart(CODE, 42), start))).body.status).toBe('email_invalid');
    expect(db.confs).toHaveLength(0);
  });

  it('asks for consent first when the account has no parent role yet', async () => {
    const { start } = await setup();
    expect((await out(await handleStart(postStart(CODE, EMAIL, 'tok_new_parent'), start))).body.status).toBe('consent_required');
  });

  it('keeps the code for an account that already has an active license', async () => {
    const { start, db, sent } = await setup();
    db.entitlements.set('parent_1', {
      id: 'e', parent_id: 'parent_1', tier: 'single', seats: 1, status: 'active', source: 'stripe',
      stripe_customer_id: null, stripe_payment_intent_id: null, granted_at: '2027-01-01T00:00:00.000Z',
      expires_at: '2027-12-01T00:00:00.000Z', created_at: '', updated_at: '',
    });
    const res = await out(await handleStart(postStart(CODE, EMAIL), start));
    expect(res.body).toEqual({ status: 'already_active', expires_at: '2027-12-01T00:00:00.000Z' });
    expect(sent).toHaveLength(0);
    expect(db.confs).toHaveLength(0);
  });

  it('a second account cannot take a code that is pending for the first', async () => {
    const { start, db, sent } = await setup();
    await handleStart(postStart(CODE, EMAIL, 'tok_parent_1'), start);
    const res = await out(await handleStart(postStart(CODE, EMAIL, 'tok_parent_2'), start));
    expect(res).toEqual({ http: 409, body: { status: 'in_progress' } });
    expect(sent).toHaveLength(1);
    expect(db.confs.filter((c) => !c.cancelled_at)).toHaveLength(1);
  });

  it('two accounts starting at the same instant: one pending, one in_progress', async () => {
    const { start, db } = await setup();
    const [a, b] = await Promise.all([
      handleStart(postStart(CODE, EMAIL, 'tok_parent_1'), start).then(out),
      handleStart(postStart(CODE, EMAIL, 'tok_parent_2'), start).then(out),
    ]);
    expect([a.body.status, b.body.status].sort()).toEqual(['in_progress', 'pending']);
    expect(db.confs).toHaveLength(1);
  });

  it('lets the same account ask again after a minute; the new link replaces the old', async () => {
    const { start, db, sent, advance } = await setup();
    await handleStart(postStart(CODE, EMAIL), start);
    expect((await out(await handleStart(postStart(CODE, EMAIL), start))).body.status).toBe('rate_limited');
    expect(sent).toHaveLength(1);
    advance(61_000);
    expect((await out(await handleStart(postStart(CODE, EMAIL), start))).body.status).toBe('pending');
    expect(sent).toHaveLength(2);
    expect(db.confs.filter((c) => !c.cancelled_at)).toHaveLength(1);
  });

  it('after the first account\'s link goes stale, another account may start', async () => {
    const { start, advance } = await setup();
    await handleStart(postStart(CODE, EMAIL, 'tok_parent_1'), start);
    advance(24 * 3600_000 + 1000);
    expect((await out(await handleStart(postStart(CODE, EMAIL, 'tok_parent_2'), start))).body.status).toBe('pending');
  });

  it('drops the hold and says so when the email cannot be sent', async () => {
    const { start, db } = await setup({ sendFails: true });
    const res = await out(await handleStart(postStart(CODE, EMAIL), start));
    expect(res).toEqual({ http: 502, body: { status: 'email_failed' } });
    expect(db.confs.every((c) => c.cancelled_at)).toBe(true);
  });

  it('with no email provider configured it answers unavailable and touches nothing', async () => {
    const { start, db, sent } = await setup({ configured: false });
    const res = await out(await handleStart(postStart(CODE, EMAIL), start));
    expect(res).toEqual({ http: 503, body: { status: 'unavailable' } });
    expect(db.confs).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it('answers unavailable when the migration is not applied, and a generic error otherwise', async () => {
    const { start } = await setup();
    const missing: StartDeps = { ...start, start: async () => { throw { code: 'PGRST202' }; } };
    expect((await out(await handleStart(postStart(CODE, EMAIL), missing))).body.status).toBe('unavailable');
    const broken: StartDeps = { ...start, start: async () => { throw { code: '57014' }; } };
    expect((await out(await handleStart(postStart(CODE, EMAIL), broken))).body.status).toBe('error');
  });

  it('hashes before the database: no plaintext code, email, token or raw IP in the call', async () => {
    const { start } = await setup();
    const seen: unknown[] = [];
    await handleStart(postStart(CODE, EMAIL), { ...start, start: async (a) => (seen.push(a), start.start(a)) });
    const json = JSON.stringify(seen);
    for (const secret of ['7KQ3', 'family@example.com', T1, '203.0.113.9']) expect(json).not.toContain(secret);
    expect(json).toMatch(/"codeHash":"[0-9a-f]{64}"/);
  });
});

describe('POST /api/codes/confirm', () => {
  async function pendingFor(userToken = 'tok_parent_1') {
    const s = await setup();
    await handleStart(postStart(CODE, EMAIL, userToken), s.start);
    return s;
  }

  it('grants exactly 12 months to the account that started it, and records the consent', async () => {
    const s = await pendingFor();
    s.advance(3600_000);
    const res = await out(await handleConfirm(postConfirm(T1), s.confirm));
    expect(res).toEqual({ http: 200, body: { status: 'redeemed', expires_at: '2028-01-15T15:30:00.000Z' } });
    expect(s.db.entitlements.get('parent_1')).toMatchObject({ tier: 'single', seats: 1, status: 'active', source: 'code' });
    expect(s.db.codes.get(s.codeHash)).toMatchObject({ redeemed_by: 'parent_1', redeemed_at: '2027-01-15T15:30:00.000Z' });
    expect(s.db.consents).toEqual([
      { code_id: 'code_1', parent_id: 'parent_1', method: 'email_plus', consented_at: '2027-01-15T15:30:00.000Z' },
    ]);
  });

  it('the seat goes to the starter even though anyone holding the link can open it', async () => {
    const s = await pendingFor('tok_parent_2');
    await handleConfirm(postConfirm(T1), s.confirm);
    expect(s.db.entitlements.has('parent_2')).toBe(true);
    expect(s.db.entitlements.has('parent_1')).toBe(false);
  });

  it('there is no seat before the link is opened, and a pending code stays unused', async () => {
    const s = await pendingFor();
    expect(s.db.entitlements.size).toBe(0);
    expect(s.db.codes.get(s.codeHash)!.redeemed_at).toBeNull();
  });

  it('a link works once', async () => {
    const s = await pendingFor();
    await handleConfirm(postConfirm(T1), s.confirm);
    expect(await out(await handleConfirm(postConfirm(T1), s.confirm))).toEqual({ http: 410, body: { status: 'link_used' } });
    expect(s.db.consents).toHaveLength(1);
  });

  it('a link stops working after 24 hours and the code is still free', async () => {
    const s = await pendingFor();
    s.advance(24 * 3600_000);
    expect(await out(await handleConfirm(postConfirm(T1), s.confirm))).toEqual({ http: 410, body: { status: 'link_expired' } });
    expect(s.db.entitlements.size).toBe(0);
    expect(s.db.codes.get(s.codeHash)!.redeemed_at).toBeNull();
  });

  it('is still good one second before it expires', async () => {
    const s = await pendingFor();
    s.advance(24 * 3600_000 - 1000);
    expect((await out(await handleConfirm(postConfirm(T1), s.confirm))).body.status).toBe('redeemed');
  });

  it('an older link is dead once a newer one was sent', async () => {
    const s = await pendingFor();
    s.advance(61_000);
    await handleStart(postStart(CODE, EMAIL), s.start);
    expect((await out(await handleConfirm(postConfirm(T1), s.confirm))).body.status).toBe('link_expired');
    expect((await out(await handleConfirm(postConfirm(T2), s.confirm))).body.status).toBe('redeemed');
  });

  it('a made-up or malformed link is invalid, counted as a failure, and slowed', async () => {
    const s = await pendingFor();
    expect((await out(await handleConfirm(postConfirm('D'.repeat(43)), s.confirm))).body.status).toBe('link_invalid');
    expect((await out(await handleConfirm(postConfirm('short'), s.confirm))).body.status).toBe('link_invalid');
    expect((await out(await handleConfirm(postConfirm(null), s.confirm))).body.status).toBe('link_invalid');
    expect(s.db.failures.filter((f) => f === 'link_invalid')).toHaveLength(1);
    expect(s.delays.length).toBeGreaterThanOrEqual(3);
  });

  it('a revoked code, or one past its redeem-by date, is not granted', async () => {
    const s = await pendingFor();
    s.db.codes.get(s.codeHash)!.revoked_at = '2027-01-15T15:00:00.000Z';
    expect((await out(await handleConfirm(postConfirm(T1), s.confirm))).body.status).toBe('revoked');
    s.db.codes.get(s.codeHash)!.revoked_at = null;
    s.db.codes.get(s.codeHash)!.redeem_by = '2027-01-15T14:31:00.000Z';
    s.advance(120_000);
    expect((await out(await handleConfirm(postConfirm(T1), s.confirm))).body.status).toBe('expired');
    expect(s.db.entitlements.size).toBe(0);
  });

  it('three simultaneous opens of one link grant once', async () => {
    const s = await pendingFor();
    const results = await Promise.all([1, 2, 3].map(() => handleConfirm(postConfirm(T1), s.confirm).then(out)));
    expect(results.map((r) => r.body.status).sort()).toEqual(['link_used', 'link_used', 'redeemed']);
    expect(s.db.consents).toHaveLength(1);
    expect(s.db.entitlements.size).toBe(1);
  });

  it('the race between two accounts ends with one seat, for the one who got the hold', async () => {
    const s = await setup();
    const [a, b] = await Promise.all([
      handleStart(postStart(CODE, EMAIL, 'tok_parent_1'), s.start).then(out),
      handleStart(postStart(CODE, EMAIL, 'tok_parent_2'), s.start).then(out),
    ]);
    const winner = a.body.status === 'pending' ? 'parent_1' : 'parent_2';
    // Only the winner's link was emailed, so only it can be opened.
    await handleConfirm(postConfirm(T1), s.confirm);
    expect([...s.db.entitlements.keys()]).toEqual([winner]);
    expect(b.body.status === 'in_progress' || a.body.status === 'in_progress').toBe(true);
  });

  it('keeps the code when the account already got a license some other way', async () => {
    const s = await pendingFor();
    s.db.entitlements.set('parent_1', {
      id: 'e', parent_id: 'parent_1', tier: 'single', seats: 1, status: 'active', source: 'stripe',
      stripe_customer_id: null, stripe_payment_intent_id: null, granted_at: '', expires_at: '2027-12-01T00:00:00.000Z',
      created_at: '', updated_at: '',
    });
    expect((await out(await handleConfirm(postConfirm(T1), s.confirm))).body.status).toBe('already_active');
    expect(s.db.codes.get(s.codeHash)!.redeemed_at).toBeNull();
  });

  it('access stops at expires_at', async () => {
    const s = await pendingFor();
    await handleConfirm(postConfirm(T1), s.confirm);
    const ent = s.db.entitlements.get('parent_1')!;
    expect(isEntitlementActive(ent, Date.parse('2028-01-15T14:29:59.999Z'))).toBe(true);
    expect(isEntitlementActive(ent, Date.parse('2028-01-15T14:30:00.000Z'))).toBe(false);
  });

  it('answers unavailable without the migration and passes rate limiting through', async () => {
    const s = await pendingFor();
    const missing: ConfirmDeps = { ...s.confirm, confirm: async () => { throw { code: '42883' }; } };
    expect((await out(await handleConfirm(postConfirm(T1), missing))).body.status).toBe('unavailable');
    const limited: ConfirmDeps = { ...s.confirm, confirm: async () => ({ status: 'rate_limited' }) };
    expect((await out(await handleConfirm(postConfirm(T1), limited))).http).toBe(429);
  });
});

describe('mailer', () => {
  it('is null (not configured) unless both secrets are set', () => {
    expect(mailerFromEnv({})).toBeNull();
    expect(mailerFromEnv({ RESEND_API_KEY: 'k' })).toBeNull();
    expect(mailerFromEnv({ EMAIL_FROM: 'a@b.co' })).toBeNull();
  });

  it('posts to the provider with the key, and reports only a status on failure', async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const ok = mailerFromEnv({ RESEND_API_KEY: 'k', EMAIL_FROM: 'Wondral Words <s@x.co>' }, (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response('{}', { status: 200 });
    }) as unknown as typeof fetch)!;
    await ok.send(confirmationEmail({ to: EMAIL, link: 'https://x/y', supportEmail: 's@x.co', hours: 24 }));
    expect(calls[0]!.url).toBe('https://api.resend.com/emails');
    expect(JSON.parse(String(calls[0]!.init.body))).toMatchObject({ to: [EMAIL], from: 'Wondral Words <s@x.co>' });
    const bad = mailerFromEnv({ RESEND_API_KEY: 'k', EMAIL_FROM: 'a@b.co' }, (async () => new Response('{"to":"x"}', { status: 422 })) as unknown as typeof fetch)!;
    await expect(bad.send(confirmationEmail({ to: EMAIL, link: 'l', supportEmail: 's', hours: 24 }))).rejects.toThrow('422');
  });
});
