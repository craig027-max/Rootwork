/**
 * Audits canvas scenes that catalog roots actually render (sceneForRoot).
 *
 * Usage:
 *   node scripts/scene-audit/run.mjs
 *   node scripts/scene-audit/run.mjs --only=punct,cosm --out-subdir=before
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const chromeBin = ['/usr/local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) =>
  existsSync(p),
);

const OUT = resolve(process.cwd(), 'docs/scene-audit');
const onlyFilter = process.argv.find((a) => a.startsWith('--only='))?.slice(7)?.split(',').filter(Boolean);
const outSubdir = process.argv.find((a) => a.startsWith('--out-subdir='))?.slice(13)?.replace(/[^a-z0-9_-]/gi, '') || '';
const captureOnly = process.argv.includes('--capture-only');
const edgeClipOnly = process.argv.includes('--edge-clip');

function connectCdp(wsUrl) {
  return new Promise((resolveCdp, rejectCdp) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map();
    let nextId = 0;
    const cdp = {
      send(method, params = {}) {
        const id = ++nextId;
        return new Promise((resolveSend, rejectSend) => {
          pending.set(id, { resolve: resolveSend, reject: rejectSend });
          ws.send(JSON.stringify({ id, method, params }));
        });
      },
      close() {
        ws.close();
      },
    };
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (!msg.id || !pending.has(msg.id)) return;
      const waiter = pending.get(msg.id);
      pending.delete(msg.id);
      if (!waiter) return;
      if (msg.error) waiter.reject(new Error(msg.error.message ?? 'cdp error'));
      else waiter.resolve(msg.result ?? {});
    });
    ws.addEventListener('open', () => resolveCdp(cdp));
    ws.addEventListener('error', () => rejectCdp(new Error('chrome debugging socket failed')));
  });
}

async function evaluate(cdp, expression) {
  const result = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || 'page script failed');
  }
  return result.result?.value;
}

async function waitReady(cdp) {
  const start = Date.now();
  while (Date.now() - start < 30000) {
    const ok = await evaluate(cdp, 'window.__sceneAuditReady === true');
    if (ok) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('scene audit page did not become ready');
}

function writeDataUrl(path, dataUrl) {
  const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
  writeFileSync(path, Buffer.from(base64, 'base64'));
}

async function main() {
  if (!chromeBin) {
    console.error('Chrome not found — scene audit requires a real browser canvas.');
    process.exit(2);
  }

  const captureRoot = outSubdir ? resolve(OUT, 'captures', outSubdir) : resolve(OUT, 'captures');
  mkdirSync(captureRoot, { recursive: true });

  const server = await createServer({
    root: process.cwd(),
    configFile: resolve(process.cwd(), 'vite.config.ts'),
    server: { host: '127.0.0.1', port: 0, strictPort: false },
    logLevel: 'error',
  });
  await server.listen();
  const url = server.resolvedUrls?.local?.[0];
  if (!url) throw new Error('vite server has no url');
  const auditUrl = `${url.replace(/\/$/, '')}/scripts/scene-audit/index.html`;

  const userData = mkdtempSync(resolve(tmpdir(), 'ww-scene-audit-'));
  const debugPort = 9400 + Math.floor(Math.random() * 400);
  const chrome = spawn(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--no-first-run',
      `--user-data-dir=${userData}`,
      '--window-size=1280,800',
      `--remote-debugging-port=${debugPort}`,
      auditUrl,
    ],
    { stdio: 'ignore', detached: true },
  );

  let wsUrl = '';
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      }
    } catch {
      /* chrome still booting */
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  if (!wsUrl) throw new Error('chrome did not open a page');

  const cdp = await connectCdp(wsUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await waitReady(cdp);

  if (edgeClipOnly) {
    const clips = await evaluate(cdp, 'window.__sceneAuditEdgeClips()');
    console.log(JSON.stringify(clips, null, 2));
    cdp.close();
    try {
      process.kill(-chrome.pid, 'SIGKILL');
    } catch {
      chrome.kill('SIGKILL');
    }
    rmSync(userData, { recursive: true, force: true });
    await server.close();
    return;
  }

  const rows = captureOnly ? [] : await evaluate(cdp, 'window.__sceneAuditRows()');
  const keysForShots =
    onlyFilter?.length ? onlyFilter : captureOnly ? onlyFilter ?? [] : rows.filter((r) => r.flags.length > 0).map((r) => r.key);

  if (!captureOnly) {
    const summary = {
      generatedAt: new Date().toISOString(),
      usedSceneCount: rows.length,
      flaggedCount: rows.filter((r) => r.flags.length > 0).length,
      flagged: rows
        .filter((r) => r.flags.length > 0)
        .map((r) => ({
          key: r.key,
          roots: r.roots,
          flags: r.flags,
          duplicateOf: r.duplicateOf,
          stillCoverage: r.still.coverage,
          midCoverage: r.mid.coverage,
        })),
    };
    try {
      unlinkSync(resolve(OUT, 'audit-report.json'));
    } catch {
      /* removed bulky report from earlier pass */
    }
    writeFileSync(resolve(OUT, 'audit-summary.json'), JSON.stringify(summary, null, 2));
    writeFileSync(resolve(OUT, 'AUDIT.md'), renderMarkdown(summary, rows));

    const contact = await evaluate(cdp, 'window.__sceneAuditContact()');
    writeDataUrl(resolve(OUT, 'contact-sheet-used-still-phone.png'), contact);
  }

  for (const mode of ['still', 'mid']) {
    for (let i = 0; i < keysForShots.length; i += 6) {
      const chunk = keysForShots.slice(i, i + 6);
      if (!chunk.length) continue;
      const shots = await evaluate(
        cdp,
        `window.__sceneAuditShots(${JSON.stringify(chunk)}, ${JSON.stringify(mode)})`,
      );
      for (const [name, dataUrl] of Object.entries(shots)) {
        writeDataUrl(resolve(captureRoot, `${name}.png`), dataUrl);
      }
    }
  }

  cdp.close();
  try {
    process.kill(-chrome.pid, 'SIGKILL');
  } catch {
    chrome.kill('SIGKILL');
  }
  rmSync(userData, { recursive: true, force: true });
  await server.close();

  if (!captureOnly) {
    console.log(`Used scenes audited: ${rows.length}, flagged: ${rows.filter((r) => r.flags.length > 0).length}`);
  }
  if (keysForShots.length) console.log(`Captured ${keysForShots.length} scene(s) → ${captureRoot}`);
}

function renderMarkdown(summary, rows) {
  const lines = [
    '# Scene consistency audit (used scenes only)',
    '',
    `Generated: ${summary.generatedAt}`,
    '',
    `Catalog roots map to **${summary.usedSceneCount}** distinct scene keys via \`sceneForRoot\`. **${summary.flaggedCount}** flagged by pixel heuristics (review off-center by eye for story scenes).`,
    '',
    '## Flagged used scenes',
    '',
    '| Scene | Roots | Flags | still cov | mid cov |',
    '| --- | --- | --- | ---: | ---: |',
  ];
  for (const row of summary.flagged) {
    lines.push(
      `| \`${row.key}\` | ${row.roots.join(', ')} | ${row.flags.join(', ')} | ${(row.stillCoverage * 100).toFixed(1)}% | ${(row.midCoverage * 100).toFixed(1)}% |`,
    );
  }
  lines.push(
    '',
    '## Artifacts',
    '',
    '- `audit-summary.json` — compact flagged list',
    '- `contact-sheet-used-still-phone.png` — all **used** scenes (still)',
    '- `captures/before/` and `captures/after/` — evidence for changed scenes',
    '',
  );
  return lines.join('\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});