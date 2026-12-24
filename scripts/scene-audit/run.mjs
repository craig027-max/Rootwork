/**
 * Renders every SCENES entry offscreen in Chrome, measures legibility,
 * writes PNGs + audit JSON under docs/scene-audit/.
 *
 * Usage: node scripts/scene-audit/run.mjs [--only=key1,key2]
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const chromeBin = ['/usr/local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) =>
  existsSync(p),
);

const OUT = resolve(process.cwd(), 'docs/scene-audit');
const onlyFilter = process.argv.find((a) => a.startsWith('--only='))?.slice(7)?.split(',').filter(Boolean);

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

  mkdirSync(resolve(OUT, 'captures', 'still'), { recursive: true });
  mkdirSync(resolve(OUT, 'captures', 'mid'), { recursive: true });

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

  const rows = await evaluate(cdp, 'window.__sceneAuditRows()');
  const flaggedKeys = rows.filter((r) => r.flags.length > 0).map((r) => r.key);
  const keysForShots = onlyFilter?.length ? onlyFilter : flaggedKeys;

  const report = {
    generatedAt: new Date().toISOString(),
    sceneCount: rows.length,
    flagged: rows.filter((r) => r.flags.length > 0),
    all: rows,
  };
  writeFileSync(resolve(OUT, 'audit-report.json'), JSON.stringify(report, null, 2));
  writeFileSync(resolve(OUT, 'AUDIT.md'), renderMarkdown(report));

  if (!onlyFilter?.length) {
    const contact = await evaluate(cdp, `window.__sceneAuditContact(${JSON.stringify(rows.map((r) => r.key))})`);
    writeDataUrl(resolve(OUT, 'contact-sheet-still-phone.png'), contact);
  }

  for (const mode of ['still', 'mid']) {
    const sub = mode === 'still' ? 'still' : 'mid';
    for (let i = 0; i < keysForShots.length; i += 8) {
      const chunk = keysForShots.slice(i, i + 8);
      const shots = await evaluate(
        cdp,
        `window.__sceneAuditShots(${JSON.stringify(chunk)}, ${JSON.stringify(mode)})`,
      );
      for (const [name, dataUrl] of Object.entries(shots)) {
        writeDataUrl(resolve(OUT, 'captures', sub, `${name}.png`), dataUrl);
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

  console.log(`Wrote ${rows.length} scenes to ${OUT}`);
  console.log(`Flagged: ${report.flagged.length}`);
}

function renderMarkdown(report) {
  const lines = [
    '# Scene consistency audit',
    '',
    `Generated: ${report.generatedAt}`,
    '',
    `Scenes audited: **${report.sceneCount}**. Flagged: **${report.flagged.length}**.`,
    '',
    '## Flagged scenes',
    '',
    '| Scene | Sample root | Flags | Notes |',
    '| --- | --- | --- | --- |',
  ];
  for (const row of report.flagged) {
    const notes = [];
    if (row.duplicateOf) notes.push(`similar still to \`${row.duplicateOf}\``);
    notes.push(
      `still cov ${(row.still.coverage * 100).toFixed(1)}%, Δluma ${row.still.meanLumaDelta.toFixed(1)}`,
    );
    lines.push(
      `| \`${row.key}\` | ${row.sampleRoot ?? '—'} | ${row.flags.join(', ')} | ${notes.join('; ')} |`,
    );
  }
  lines.push(
    '',
    '### Fixes in this pass',
    '',
    'See the PR description for scene code changes. Before/after phone stills live in `captures/before/` and `captures/after/`.',
    '',
    '## Captures',
    '',
    '- `contact-sheet-still-phone.png` — all scenes (still, phone thumb)',
    '- `captures/still/` and `captures/mid/` — per-scene phone + tablet PNGs for flagged scenes',
    '',
  );
  return lines.join('\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});