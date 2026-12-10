#!/usr/bin/env node
/**
 * Generate activation codes for approved MyScholarShop / Step Up orders.
 * One code per family. Each code is tied to that family's primary Step Up email.
 *
 *   node scripts/codes/generate.mjs --input families.csv --project-ref <ref> \
 *     [--redeem-by 2027-06-30] [--out ./codes-<batch>.csv] [--dry-run]
 *
 *   node scripts/codes/generate.mjs --order MSS-12345 --emails emails.txt --project-ref <ref>
 *
 * Input (one code per row):
 *   --input   CSV with a header row containing order_id and email.
 *   --emails  A text file, one email per line (# comments and blank lines are
 *             skipped), all for the one --order.
 *   --count   Optional check: must equal the number of rows.
 *
 * Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment, and
 * --project-ref must match the project in SUPABASE_URL (a guard against
 * pointing at the wrong database). Stores only hashes (the code, and the email
 * per code). Writes the plaintext codes ONCE to a local CSV (mode 600) with
 * the emails, for a person to send. It never sends email.
 *
 * Redeem-by defaults to the issue date plus 12 months. --redeem-by overrides it.
 *
 * Node 22.18+ (imports the shared TypeScript module directly).
 */
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  CODE_TERM_MONTHS,
  activationEmailHash,
  defaultRedeemBy,
  generateActivationCode,
  normalizeActivationCode,
  normalizeEmail,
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
    else if (a === '--emails') out.emails = next();
    else if (a === '--input') out.input = next();
    else if (a === '--count') out.count = Number(next());
    else if (a === '--redeem-by') out.redeemBy = next();
    else if (a === '--out') out.out = next();
    else if (a === '--project-ref') out.projectRef = next();
    else if (a === '--dry-run') out.dryRun = true;
    else throw new Error(`unknown argument ${a}`);
  }
  if (out.input && (out.emails || out.order)) throw new Error('use either --input, or --order with --emails');
  if (!out.input && !(out.order && out.emails)) throw new Error('give --input <csv>, or --order <id> with --emails <file>');
  if (out.order !== undefined && !ORDER_RE.test(out.order)) throw new Error('--order may use letters, digits, . _ : - only');
  if (out.count !== undefined && (!Number.isInteger(out.count) || out.count < 1)) {
    throw new Error('--count must be a whole number of 1 or more');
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

/** The deadline a batch gets without --redeem-by: the issue date plus 12 months. */
export function redeemByFor(args, issuedAt = new Date()) {
  return args.redeemBy ?? defaultRedeemBy(issuedAt).toISOString();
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

/** Split one CSV line, honoring double quotes. */
function splitCsvLine(line) {
  const cells = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      cells.push(cur);
      cur = '';
    } else cur += ch;
  }
  cells.push(cur);
  return cells.map((c) => c.trim());
}

/** [{ order, email }] from either input shape. Throws a line-numbered error on bad rows. */
export function parseFamilies(args, text) {
  const rows = [];
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  if (args.input) {
    const header = splitCsvLine(lines[0] ?? '').map((h) => h.toLowerCase());
    const oi = header.indexOf('order_id');
    const ei = header.indexOf('email');
    if (oi < 0 || ei < 0) throw new Error('the CSV needs a header row with order_id and email');
    for (let n = 1; n < lines.length; n++) {
      if (!lines[n].trim()) continue;
      const cells = splitCsvLine(lines[n]);
      rows.push(checkRow(cells[oi] ?? '', cells[ei] ?? '', n + 1));
    }
  } else {
    for (let n = 0; n < lines.length; n++) {
      const line = lines[n].trim();
      if (!line || line.startsWith('#')) continue;
      rows.push(checkRow(args.order, line, n + 1));
    }
  }
  if (rows.length === 0) throw new Error('no families found in the input');
  if (rows.length > MAX_COUNT) throw new Error(`at most ${MAX_COUNT} codes per run`);
  if (args.count !== undefined && args.count !== rows.length) {
    throw new Error(`--count ${args.count} does not match ${rows.length} row(s) in the input`);
  }
  return rows;
}

function checkRow(order, rawEmail, line) {
  if (!ORDER_RE.test(order)) throw new Error(`line ${line}: order_id missing or has odd characters`);
  const email = normalizeEmail(rawEmail);
  if (!email) throw new Error(`line ${line}: not a valid email address`);
  return { order, email };
}

/** Fresh, distinct codes with their hashes and the rows to insert. */
export async function buildBatch({ families, redeemBy, batchId = randomUUID(), random }) {
  const seen = new Set();
  const items = [];
  for (const fam of families) {
    let code;
    do code = generateActivationCode(random);
    while (seen.has(code));
    seen.add(code);
    const codeHash = await sha256Hex(normalizeActivationCode(code));
    items.push({ ...fam, code, codeHash, emailHash: await activationEmailHash(codeHash, fam.email) });
  }
  return {
    batchId,
    items,
    rows: items.map((it) => ({
      code_hash: it.codeHash,
      email_hash: it.emailHash,
      order_id: it.order,
      batch_id: batchId,
      redeem_by: redeemBy,
    })),
  };
}

const csvCell = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function toCsv(items, redeemBy) {
  const lines = ['order_id,email,code,redeem_by,license'];
  for (const it of items) {
    lines.push(
      [it.order, it.email, it.code, redeemBy, `${CODE_TERM_MONTHS} months from confirmation`].map(csvCell).join(','),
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
  const families = parseFamilies(args, await deps.readFile(args.input ?? args.emails));
  const redeemBy = redeemByFor(args, deps.now?.() ?? new Date());
  if (args.dryRun) {
    const sample = await buildBatch({ families: families.slice(0, 3), redeemBy });
    log(`Dry run: would create ${families.length} code(s). Redeem-by ${redeemBy}. Nothing stored, no file written.`);
    log(`Example format (not stored, not valid): ${sample.items.map((i) => i.code).join(', ')}`);
    return { dryRun: true, count: families.length, redeemBy };
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set (values are never printed)');
  }
  const ref = projectRefOf(env.SUPABASE_URL);
  if (!args.projectRef || !ref || args.projectRef !== ref) {
    throw new Error('--project-ref must match the project in SUPABASE_URL');
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const out = path.resolve(args.out ?? `codes-${stamp}.csv`);
  const pending = `${out}.pending`;
  if ((await deps.exists(out)) || (await deps.exists(pending))) throw new Error(`${out} already exists`);

  const batch = await buildBatch({ families, redeemBy });
  await deps.writeFile(pending, toCsv(batch.items, redeemBy));
  try {
    await deps.insert(batch.rows);
  } catch (err) {
    await deps.remove(pending);
    throw new Error(`insert failed, no codes created: ${err?.message ?? err}`);
  }
  await deps.rename(pending, out);
  log(`Created ${batch.items.length} code(s) (batch ${batch.batchId}) in project ${ref}. Redeem-by ${redeemBy}.`);
  log(`Plaintext codes and emails are in ${out} — the only copy. Send them, then delete the file.`);
  return { out, batchId: batch.batchId, count: batch.items.length, redeemBy };
}

async function main() {
  const { createClient } = await import('@supabase/supabase-js');
  const env = process.env;
  await run(process.argv.slice(2), env, {
    readFile: (p) => fs.readFile(p, 'utf8'),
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
