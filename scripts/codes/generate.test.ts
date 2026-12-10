import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error plain ESM script without types
import { buildBatch, parseArgs, projectRefOf, run, toCsv } from './generate.mjs';
import { hashActivationCode } from '../../src/core/activationCode';

const ENV = { SUPABASE_URL: 'https://abcd1234.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'x' };

function fakeFs() {
  const files = new Map<string, string>();
  return {
    files,
    deps: {
      exists: async (p: string) => files.has(p),
      writeFile: async (p: string, d: string) => void files.set(p, d),
      rename: async (a: string, b: string) => {
        files.set(b, files.get(a)!);
        files.delete(a);
      },
      remove: async (p: string) => void files.delete(p),
      insert: vi.fn(async () => {}),
      log: () => {},
    },
  };
}

describe('scripts/codes/generate.mjs', () => {
  it('builds distinct codes whose hashes match the shared normalizer', async () => {
    const batch = await buildBatch({ order: 'MSS-1', count: 50 });
    expect(new Set(batch.items.map((i: { code: string }) => i.code)).size).toBe(50);
    for (const it of batch.items.slice(0, 5)) {
      expect(await hashActivationCode(it.code.toLowerCase())).toBe(it.codeHash);
    }
    expect(batch.rows[0]).toEqual({ code_hash: batch.items[0].codeHash, order_id: 'MSS-1', batch_id: batch.batchId, redeem_by: null });
    expect(JSON.stringify(batch.rows)).not.toContain(batch.items[0].code);
  });

  it('validates arguments', () => {
    expect(() => parseArgs(['--count', '5'])).toThrow(/--order/);
    expect(() => parseArgs(['--order', 'MSS-1', '--count', '0'])).toThrow(/--count/);
    expect(() => parseArgs(['--order', 'MSS-1', '--count', '1001'])).toThrow(/--count/);
    expect(() => parseArgs(['--order', 'bad id', '--count', '1'])).toThrow(/--order/);
    expect(() => parseArgs(['--order', 'MSS-1', '--count', '1', '--redeem-by', '2020-01-01'])).toThrow(/past/);
    expect(parseArgs(['--order', 'MSS-1', '--count', '2', '--redeem-by', '2099-06-30']).redeemBy).toBe('2099-06-30T23:59:59.000Z');
  });

  it('reads the project ref from the URL', () => {
    expect(projectRefOf('https://abcd1234.supabase.co')).toBe('abcd1234');
    expect(projectRefOf('https://evil.example.com')).toBeNull();
  });

  it('writes a CSV of order_id, code, redeem_by', () => {
    expect(toCsv('MSS-1', [{ code: 'WW-2222-3333-4444' }], '2099-06-30T23:59:59.000Z')).toBe(
      'order_id,code,redeem_by,license\nMSS-1,WW-2222-3333-4444,2099-06-30T23:59:59.000Z,12 months from redemption\n',
    );
  });

  it('refuses to run when --project-ref does not match SUPABASE_URL', async () => {
    const { deps } = fakeFs();
    await expect(run(['--order', 'MSS-1', '--count', '1', '--project-ref', 'other'], ENV, deps)).rejects.toThrow(/project-ref/);
    await expect(run(['--order', 'MSS-1', '--count', '1'], ENV, deps)).rejects.toThrow(/project-ref/);
    expect(deps.insert).not.toHaveBeenCalled();
  });

  it('inserts hashes then leaves exactly one CSV with the plaintext', async () => {
    const { deps, files } = fakeFs();
    const res = await run(['--order', 'MSS-1', '--count', '3', '--project-ref', 'abcd1234', '--out', '/tmp/x.csv'], ENV, deps);
    expect(res.count).toBe(3);
    expect([...files.keys()]).toEqual(['/tmp/x.csv']);
    const csv = files.get('/tmp/x.csv')!;
    const codes = csv.trim().split('\n').slice(1).map((l) => l.split(',')[1]);
    expect(codes).toHaveLength(3);
    const rows = (deps.insert.mock.calls[0] as unknown as [Array<{ code_hash: string }>])[0];
    expect(rows.map((r) => r.code_hash)).toEqual(await Promise.all(codes.map((c) => hashActivationCode(c!))));
    expect(JSON.stringify(rows)).not.toContain(codes[0]);
  });

  it('removes the CSV when the insert fails, so no unstored codes are handed out', async () => {
    const { deps, files } = fakeFs();
    deps.insert.mockRejectedValueOnce(new Error('relation does not exist'));
    await expect(
      run(['--order', 'MSS-1', '--count', '2', '--project-ref', 'abcd1234', '--out', '/tmp/y.csv'], ENV, deps),
    ).rejects.toThrow(/no codes created/);
    expect(files.size).toBe(0);
  });

  it('a dry run touches nothing', async () => {
    const { deps, files } = fakeFs();
    await run(['--order', 'MSS-1', '--count', '2', '--dry-run'], {}, deps);
    expect(deps.insert).not.toHaveBeenCalled();
    expect(files.size).toBe(0);
  });
});
