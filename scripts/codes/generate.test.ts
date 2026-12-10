import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error plain ESM script without types
import { buildBatch, parseArgs, parseFamilies, projectRefOf, redeemByFor, run, toCsv } from './generate.mjs';
import { activationEmailHash, defaultRedeemBy, hashActivationCode } from '../../src/core/activationCode';

const ENV = { SUPABASE_URL: 'https://abcd1234.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'x' };
const NOW = new Date('2026-12-10T12:00:00.000Z');

function fakeFs(input: string) {
  const files = new Map<string, string>();
  return {
    files,
    deps: {
      now: () => NOW,
      readFile: async () => input,
      exists: async (p: string) => files.has(p),
      writeFile: async (p: string, d: string) => void files.set(p, d),
      rename: async (a: string, b: string) => {
        files.set(b, files.get(a)!);
        files.delete(a);
      },
      remove: async (p: string) => void files.delete(p),
      insert: vi.fn<(rows: unknown[]) => Promise<void>>(async () => {}),
      log: () => {},
    },
  };
}
const CSV = 'order_id,email,note\nMSS-1,Fam.One@Example.com ,x\nMSS-1,two@example.com,y\nMSS-2,"three@example.com",z\n';

describe('scripts/codes/generate.mjs', () => {
  it('reads families from a CSV (order_id, email) or from a list for one order', () => {
    expect(parseFamilies(parseArgs(['--input', 'f.csv']), CSV)).toEqual([
      { order: 'MSS-1', email: 'fam.one@example.com' },
      { order: 'MSS-1', email: 'two@example.com' },
      { order: 'MSS-2', email: 'three@example.com' },
    ]);
    expect(parseFamilies(parseArgs(['--order', 'MSS-9', '--emails', 'e.txt']), '# families\nA@x.com\n\nb@x.com\r\n')).toEqual([
      { order: 'MSS-9', email: 'a@x.com' },
      { order: 'MSS-9', email: 'b@x.com' },
    ]);
  });

  it('rejects bad input with a line number, and a wrong --count', () => {
    const a = parseArgs(['--input', 'f.csv']);
    expect(() => parseFamilies(a, 'order_id,email\nMSS-1,not-an-email\n')).toThrow(/line 2.*email/);
    expect(() => parseFamilies(a, 'order_id,email\n,a@x.com\n')).toThrow(/line 2.*order_id/);
    expect(() => parseFamilies(a, 'order,mail\nMSS-1,a@x.com\n')).toThrow(/header/);
    expect(() => parseFamilies(a, 'order_id,email\n')).toThrow(/no families/);
    expect(() => parseFamilies(parseArgs(['--input', 'f.csv', '--count', '5']), CSV)).toThrow(/does not match/);
  });

  it('validates arguments', () => {
    expect(() => parseArgs([])).toThrow(/--input/);
    expect(() => parseArgs(['--order', 'MSS-1', '--count', '5'])).toThrow(/--input/);
    expect(() => parseArgs(['--input', 'f.csv', '--order', 'MSS-1'])).toThrow(/either/);
    expect(() => parseArgs(['--order', 'bad id', '--emails', 'e.txt'])).toThrow(/--order/);
    expect(() => parseArgs(['--input', 'f.csv', '--redeem-by', '2020-01-01'])).toThrow(/past/);
    expect(parseArgs(['--input', 'f.csv', '--redeem-by', '2099-06-30']).redeemBy).toBe('2099-06-30T23:59:59.000Z');
  });

  it('the default redeem-by is the issue date plus 12 months; --redeem-by overrides it', () => {
    expect(redeemByFor({}, NOW)).toBe('2027-12-10T12:00:00.000Z');
    expect(redeemByFor({}, NOW)).toBe(defaultRedeemBy(NOW).toISOString());
    expect(redeemByFor({ redeemBy: '2099-06-30T23:59:59.000Z' }, NOW)).toBe('2099-06-30T23:59:59.000Z');
    expect(redeemByFor({}, new Date('2028-02-29T00:00:00.000Z'))).toBe('2029-02-28T00:00:00.000Z');
  });

  it('builds distinct codes whose hashes and email hashes match the shared code', async () => {
    const families = Array.from({ length: 50 }, (_, i) => ({ order: 'MSS-1', email: 'f' + i + '@example.com' }));
    const batch = await buildBatch({ families, redeemBy: '2027-12-10T12:00:00.000Z' });
    expect(new Set(batch.items.map((i: { code: string }) => i.code)).size).toBe(50);
    for (const it of batch.items.slice(0, 5)) {
      expect(await hashActivationCode(it.code.toLowerCase())).toBe(it.codeHash);
      expect(await activationEmailHash(it.codeHash, it.email.toUpperCase())).toBe(it.emailHash);
    }
    expect(batch.rows[0]).toEqual({
      code_hash: batch.items[0].codeHash,
      email_hash: batch.items[0].emailHash,
      order_id: 'MSS-1',
      batch_id: batch.batchId,
      redeem_by: '2027-12-10T12:00:00.000Z',
    });
    const stored = JSON.stringify(batch.rows);
    expect(stored).not.toContain(batch.items[0].code);
    expect(stored).not.toContain('f0@example.com');
  });

  it('reads the project ref from the URL', () => {
    expect(projectRefOf('https://abcd1234.supabase.co')).toBe('abcd1234');
    expect(projectRefOf('https://evil.example.com')).toBeNull();
  });

  it('writes a CSV of order_id, email, code, redeem_by', () => {
    expect(toCsv([{ order: 'MSS-1', email: 'a@x.com', code: 'WW-2222-3333-4444' }], '2027-12-10T12:00:00.000Z')).toBe(
      'order_id,email,code,redeem_by,license\nMSS-1,a@x.com,WW-2222-3333-4444,2027-12-10T12:00:00.000Z,12 months from confirmation\n',
    );
  });

  it('refuses to run when --project-ref does not match SUPABASE_URL', async () => {
    const { deps } = fakeFs(CSV);
    await expect(run(['--input', 'f.csv', '--project-ref', 'other'], ENV, deps)).rejects.toThrow(/project-ref/);
    await expect(run(['--input', 'f.csv'], ENV, deps)).rejects.toThrow(/project-ref/);
    expect(deps.insert).not.toHaveBeenCalled();
  });

  it('inserts hashes (with the default redeem-by) then leaves exactly one CSV with the plaintext', async () => {
    const { deps, files } = fakeFs(CSV);
    const res = await run(['--input', 'f.csv', '--project-ref', 'abcd1234', '--out', '/tmp/x.csv'], ENV, deps);
    expect(res.count).toBe(3);
    expect([...files.keys()]).toEqual(['/tmp/x.csv']);
    const lines = files.get('/tmp/x.csv')!.trim().split('\n').slice(1).map((l) => l.split(','));
    expect(lines.map((l) => l[1])).toEqual(['fam.one@example.com', 'two@example.com', 'three@example.com']);
    expect(lines.every((l) => l[3] === '2027-12-10T12:00:00.000Z')).toBe(true);
    const rows = (deps.insert.mock.calls[0] as unknown as [Array<{ code_hash: string; email_hash: string; redeem_by: string }>])[0];
    expect(rows.map((r) => r.code_hash)).toEqual(await Promise.all(lines.map((l) => hashActivationCode(l[2]!))));
    expect(rows.every((r) => r.redeem_by === '2027-12-10T12:00:00.000Z')).toBe(true);
    expect(JSON.stringify(rows)).not.toContain(lines[0]![2]);
    expect(JSON.stringify(rows)).not.toContain('example.com');
  });

  it('removes the CSV when the insert fails, so no unstored codes are handed out', async () => {
    const { deps, files } = fakeFs(CSV);
    deps.insert.mockRejectedValueOnce(new Error('relation does not exist'));
    await expect(run(['--input', 'f.csv', '--project-ref', 'abcd1234', '--out', '/tmp/y.csv'], ENV, deps)).rejects.toThrow(/no codes created/);
    expect(files.size).toBe(0);
  });

  it('a dry run touches nothing and needs no database settings', async () => {
    const { deps, files } = fakeFs(CSV);
    const res = await run(['--input', 'f.csv', '--dry-run'], {}, deps);
    expect(res).toMatchObject({ dryRun: true, count: 3, redeemBy: '2027-12-10T12:00:00.000Z' });
    expect(deps.insert).not.toHaveBeenCalled();
    expect(files.size).toBe(0);
  });
});
