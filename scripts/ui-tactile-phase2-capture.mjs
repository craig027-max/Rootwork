/**
 * Phase 2 tactile before/after captures (disjoint from ui-paywall / ui-unslop scripts).
 *
 * Usage:
 *   node scripts/ui-tactile-phase2-capture.mjs <baseUrl> <prefix>
 *
 * Saves:
 *   ${prefix}-home-mobile.png, ${prefix}-home-desktop.png
 *   ${prefix}-quiz-mobile.png, ${prefix}-quiz-desktop.png
 *   ${prefix}-overlay-mobile.png, ${prefix}-overlay-desktop.png
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';

const chromeBin = ['/usr/local/bin/google-chrome', '/usr/bin/google-chrome'].find((p) => existsSync(p));
if (!chromeBin) {
  console.error('chrome not found');
  process.exit(1);
}

const baseUrl = process.argv[2] ?? 'http://127.0.0.1:5173';
const prefix = process.argv[3] ?? 'tactile-after';
const outDir = '/opt/cursor/artifacts';
mkdirSync(outDir, { recursive: true });

const VIEWS = [
  { tag: 'home-mobile', w: 390, h: 844, path: '/', setup: 'home' },
  { tag: 'home-desktop', w: 1280, h: 800, path: '/', setup: 'home' },
  { tag: 'quiz-mobile', w: 390, h: 844, path: '/', setup: 'rushCorrect' },
  { tag: 'quiz-desktop', w: 1280, h: 800, path: '/', setup: 'rushCorrect' },
  { tag: 'overlay-mobile', w: 390, h: 844, path: '/', setup: 'rushStartSegment' },
  { tag: 'overlay-desktop', w: 1280, h: 800, path: '/', setup: 'rushStartSegment' },
];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function connectCdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  const pending = new Map();
  let nextId = 0;
  const cdp = {
    send(method, params = {}) {
      const id = ++nextId;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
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
    if (msg.error) waiter.reject(new Error(msg.error.message));
    else waiter.resolve(msg.result ?? {});
  });
  await new Promise((res, rej) => {
    ws.addEventListener('open', res);
    ws.addEventListener('error', rej);
  });
  return cdp;
}

async function evaluate(cdp, expression) {
  const result = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(
      result.exceptionDetails.exception?.description || result.exceptionDetails.text || 'eval failed',
    );
  }
  return result.result?.value;
}

const SETUP = {
  home: `(() => {
    const ids = ['bio','geo','photo','aqua','tele','therm','graph','scope'];
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k) localStorage.removeItem(k);
    }
    const now = Date.now();
    const progress = Object.fromEntries(ids.map((id) => [id, { completed: true, completedAt: now }]));
    localStorage.setItem('wondral:stats:v1:anon', JSON.stringify({ runs: 2, streakCurrent: 3, streakBest: 3, xp: 120, level: 2 }));
    localStorage.setItem('wondral:progress:v1', JSON.stringify(progress));
    location.reload();
    return true;
  })()`,
  rushStartSegment: `(async () => {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /wondral|ww_|rootwork|rush|daily|student/i.test(k)) localStorage.removeItem(k);
    }
    await new Promise((r) => setTimeout(r, 300));
    const rush = [...document.querySelectorAll('.ww-menu-row')].find((n) => /Root Rush/i.test(n.textContent || ''));
    rush?.click();
    await new Promise((r) => setTimeout(r, 700));
    return !!document.querySelector('.ww-segment-pill, .q-chips');
  })()`,
  rushCorrect: `(async () => {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && /wondral|ww_|rootwork|rush|daily|student/i.test(k)) localStorage.removeItem(k);
    }
    await new Promise((r) => setTimeout(r, 300));
    const rush = [...document.querySelectorAll('.ww-menu-row')].find((n) => /Root Rush/i.test(n.textContent || ''));
    rush?.click();
    await new Promise((r) => setTimeout(r, 500));
    const start = [...document.querySelectorAll('.q-rush button')].find((b) =>
      /Start (the )?run|Start round|Play again/i.test(b.textContent || ''),
    );
    start?.click();
    await new Promise((r) => setTimeout(r, 900));
    for (let attempt = 0; attempt < 4; attempt++) {
      const open = [...document.querySelectorAll('.q-opt')].filter((o) => !o.classList.contains('done'));
      if (!open.length) break;
      open[0].click();
      await new Promise((r) => setTimeout(r, 400));
      if (document.querySelector('.q-fb-panel.is-good')) break;
      const retry = [...document.querySelectorAll('.q-rush button')].find((b) => /Try again/i.test(b.textContent || ''));
      retry?.click();
      await new Promise((r) => setTimeout(r, 250));
    }
    await new Promise((r) => setTimeout(r, 300));
    return !!document.querySelector('.q-fb-panel.is-good');
  })()`,
};

async function launch() {
  const userData = mkdtempSync(resolve(tmpdir(), 'ww-tactile-'));
  const debugPort = 9200 + Math.floor(Math.random() * 400);
  const proc = spawn(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--no-first-run',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userData}`,
      '--window-size=1280,800',
      baseUrl,
    ],
    { stdio: 'ignore', detached: true },
  );
  let wsUrl = '';
  const deadline = Date.now() + 15000;
  while (!wsUrl && Date.now() < deadline) {
    try {
      const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) => r.json());
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) wsUrl = page.webSocketDebuggerUrl;
    } catch {
      /* boot */
    }
    await sleep(100);
  }
  if (!wsUrl) {
    try {
      process.kill(-proc.pid, 'SIGKILL');
    } catch {
      proc.kill('SIGKILL');
    }
    rmSync(userData, { recursive: true, force: true });
    throw new Error('no page target');
  }
  const cdp = await connectCdp(wsUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  return { proc, userData, cdp, debugPort };
}

async function shot(cdp, { w, h, path, setup, tag }) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: w,
    height: h,
    deviceScaleFactor: 1,
    mobile: w < 600,
  });
  await cdp.send('Page.navigate', { url: `${baseUrl}${path}` });
  await sleep(800);
  await evaluate(cdp, SETUP[setup] ?? SETUP.home);
  await sleep(setup === 'home' ? 1600 : 900);
  const png = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  const file = resolve(outDir, `${prefix}-${tag}.png`);
  writeFileSync(file, Buffer.from(png.data, 'base64'));
  console.log('wrote', file);
}

async function main() {
  const { proc, userData, cdp } = await launch();
  try {
    await sleep(1200);
    for (const view of VIEWS) {
      await shot(cdp, view);
    }
  } finally {
    cdp.close();
    try {
      process.kill(-proc.pid, 'SIGKILL');
    } catch {
      proc.kill('SIGKILL');
    }
    rmSync(userData, { recursive: true, force: true });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});