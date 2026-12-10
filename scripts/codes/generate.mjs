#!/usr/bin/env node
/**
 * Generate a batch of activation codes for one approved order.
 *
 *   node scripts/codes/generate.mjs --order MSS-12345 --count 25 --project-ref <ref> \
 *     [--redeem-by 2027-06-30] [--out ./codes-MSS-12345.csv] [--dry-run]
 *
 * Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment, and
 * --project-ref must match the project in SUPABASE_URL (a guard against
 * pointing at the wrong database). Stores only sha256 hashes. Writes the
 * plaintext codes ONCE to a local CSV (mode 600) for a person to send.
 * It never sends email. See docs/activation-codes.md.
 *
 * Node 22.18+ (imports the shared TypeScript module directly).
 */
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  CODE_TERM_MONTHS,
  generateActivationCode,
  normalizeActivationCode,
  sha256Hex,
} from '../../src/core/activationCode.ts';

export const MAX_COUNT = 1000;
const ORDER_RE = /^[A-Za-z0-9._:-]{1,120}$/;

export function parseArgs(argv) {
  const out = { dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === '--order') out.order = next();
    else if (a === '--count') out.count = Number(next());
    else if (a === '--redeem-by') out.redeemBy = next();
    else if (a === '--out') out.out = next();
    else if (a === '--project-ref') out.projectRef = next();
    else if (a === '--dry-run') out.dryRun = true;
    else throw new Error(`unknown argument ${a}`);
  }
  if (!out.order || !ORDER_RE.test(out.order)) throw new Error('--order is required (letters, digits, . _ : -)');
  if (!Number.isInteger(out.count) || out.count < 1 || out.count > MAX_COUNT) {
    throw new Error(`--count must be a whole number from 1 to ${MAX_COUNT}`);
  }
  if (out.redeemBy !== undefined) out.redeemBy = parseRedeemBy(out.redeemBy);
  return out;
}

/** YYYY-MM-DD means the end of that day in UTC; a full ISO time is used as given. */
export function parseRedeemBy(value) {
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T23:59:59.000Z` : value;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) throw new Error('--redeem-by must be YYYY-MM-DD or an ISO time');
  if (d.getTime() <= Date.now()) throw new Error('--redeem-by is in the past');
  return d.toISOString();
}

/** The project ref in https://<ref>.supabase.co, or null. */
export function projectRefOf(url) {
  try {
    const host = new URL(url).hostname;
    const m = host.match(/^([a-z0-9]+)\.supabase\.(co|in)$/);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

/** Fresh, distinct codes with their hashes and the rows to insert. */
export async function buildBatch({ order, count, redeemBy = null, batchId = randomUUID(), random }) {
  const seen = new Set();
  const items = [];
  while (items.length < count) {
    const code = generateActivationCode(random);
    if (seen.has(code)) continue;
    seen.add(code);
    const codeHash = await sha256Hex(normalizeActivationCode(code));
    items.push({ code, codeHash });
  }
  return {
    batchId,
    items,
    rows: items.map((it) => ({
      code_hash: it.codeHash,
      order_id: order,
      batch_id: batchId,
      redeem_by: redeemBy,
    })),
  };
}

const csvCell = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function toCsv(order, items, redeemBy) {
  const lines = ['order_id,code,redeem_by,license'];
  for (const it of items) {
    lines.push(
      [order, it.code, redeemBy ?? '', `${CODE_TERM_MONTHS} months from redemption`].map(csvCell).join(','),
    );
  }
  return lines.join('\n') + '\n';
}

/**
 * The whole run, with side effects injected for tests.
 * Order: write the CSV to <out>.pending, insert hashes, then rename to <out>.
 * If the insert fails the pending file is deleted, so no CSV of unstored codes
 * survives; if it succeeds the plaintext exists only in that one file.
 */
export async function run(argv, env, deps) {
  const args = parseArgs(argv);
  const log = deps.log ?? console.log;
  if (args.dryRun) {
    const sample = await buildBatch({ order: args.order, count: Math.min(3, args.count) });
    log(`Dry run: would create ${args.count} code(s) for order ${args.order}. Nothing stored, no file written.`);
    log(`Example format (not stored, not valid): ${sample.items.map((i) => i.code).join(', ')}`);
    return { dryRun: true };
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set (values are never printed)');
  }
  const ref = projectRefOf(env.SUPABASE_URL);
  if (!args.projectRef || !ref || args.projectRef !== ref) {
    throw new Error('--project-ref must match the project in SUPABASE_URL');
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const out = path.resolve(args.out ?? `codes-${args.order}-${stamp}.csv`);
  const pending = `${out}.pending`;
  if ((await deps.exists(out)) || (await deps.exists(pending))) throw new Error(`${out} already exists`);

  const batch = await buildBatch({ order: args.order, count: args.count, redeemBy: args.redeemBy ?? null });
  await deps.writeFile(pending, toCsv(args.order, batch.items, args.redeemBy ?? null));
  try {
    await deps.insert(batch.rows);
  } catch (err) {
    await deps.remove(pending);
    throw new Error(`insert failed, no codes created: ${err?.message ?? err}`);
  }
  await deps.rename(pending, out);
  log(`Created ${batch.items.length} code(s) for order ${args.order} (batch ${batch.batchId}) in project ${ref}.`);
  log(`Plaintext codes are in ${out} — the only copy. Send them, then delete the file.`);
  return { out, batchId: batch.batchId, count: batch.items.length };
}

async function main() {
  const { createClient } = await import('@supabase/supabase-js');
  const env = process.env;
  await run(process.argv.slice(2), env, {
    exists: (p) => fs.access(p).then(() => true, () => false),
    writeFile: (p, data) => fs.writeFile(p, data, { mode: 0o600, flag: 'wx' }),
    rename: (a, b) => fs.rename(a, b),
    remove: (p) => fs.rm(p, { force: true }),
    insert: async (rows) => {
      const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await supabase.from('activation_codes').insert(rows);
      if (error) throw new Error(error.message);
    },
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  });
}
