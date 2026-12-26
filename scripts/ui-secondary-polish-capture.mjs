/**
 * Secondary-screen before/after captures (disjoint from ui-paywall / ui-unslop / tactile-phase2).
 *
 * Usage:
 *   node scripts/ui-secondary-polish-capture.mjs <baseUrl> <prefix>
 *
 * Saves (mobile 390×844 + desktop 1280×800):
 *   ${prefix}-report-*.png
 *   ${prefix}-redeem-*.png
 *   ${prefix}-celebration-*.png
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

const baseUrl = process.argv[2] ?? 'http://127.0.0.1:4173';
const prefix = process.argv[3] ?? 'secondary-after';
const outDir = '/opt/cursor/artifacts';
mkdirSync(outDir, { recursive: true });

const VIEWS = [
  { tag: 'report-mobile', w: 390, h: 844, path: '/', setup: 'progressReport' },
  { tag: 'report-desktop', w: 1280, h: 800, path: '/', setup: 'progressReport' },
  { tag: 'redeem-mobile', w: 390, h: 844, path: '/', setup: 'redeem' },
  { tag: 'redeem-desktop', w: 1280, h: 800, path: '/', setup: 'redeem' },
  { tag: 'celebration-mobile', w: 390, h: 844, path: '/', setup: 'celebration' },
  { tag: 'celebration-desktop', w: 1280, h: 800, path: '/', setup: 'celebration' },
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
  progressReport: `(async () => {
    const learnedAt = new Date(2026, 8, 2, 15, 0, 0).getTime();
    localStorage.setItem('wondral:progress:v1:sam', JSON.stringify({ bio: { completed: true, completedAt: learnedAt } }));
    localStorage.setItem(
      'wondral:stats:v1:sam',
      JSON.stringify({ runs: 4, streakCurrent: 0, streakBest: 0, xp: 40, level: 1, lastDailyDay: '2026-09-03' }),
    );
    const store = window.__wondralStore;
    if (!store) return false;
    store.setState({
      view: 'report',
      parentGateAt: Date.now(),
      authStatus: 'authenticated',
      authUser: { id: 'parent', email: 'parent@example.com', isAnonymous: false },
      students: [{
        id: 'sam',
        parent_id: 'parent',
        nickname: 'Sam',
        avatar: '🌱',
        created_at: '2026-08-01T00:00:00.000Z',
        updated_at: '2026-08-01T00:00:00.000Z',
      }],
      entitlementLoaded: true,
    });
    await new Promise((r) => setTimeout(r, 400));
    return !!document.querySelector('[data-screen="progress-report"]');
  })()`,
  redeem: `(async () => {
    const store = window.__wondralStore;
    if (!store) return false;
    store.setState({
      view: 'redeem',
      parentGateAt: Date.now(),
      authStatus: 'signed-out',
      authUser: null,
      entitlementLoaded: true,
    });
    await new Promise((r) => setTimeout(r, 350));
    return !!document.querySelector('[data-screen="redeem"]');
  })()`,
  celebration: `(async () => {
    const store = window.__wondralStore;
    if (!store) return false;
    store.setState({
      view: 'home',
      celebration: { kind: 'root', rootId: 'bio' },
    });
    await new Promise((r) => setTimeout(r, 350));
    return !!document.querySelector('.ww-celebrate');
  })()`,
};

async function launch() {
  const userData = mkdtempSync(resolve(tmpdir(), 'ww-secondary-'));
  const debugPort = 9300 + Math.floor(Math.random() * 400);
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
  return { proc, userData, cdp };
}

async function shot(cdp, { w, h, path, setup, tag }) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: w,
    height: h,
    deviceScaleFactor: 1,
    mobile: w < 600,
  });
  await cdp.send('Page.navigate', { url: `${baseUrl}${path}` });
  await sleep(900);
  const ok = await evaluate(cdp, SETUP[setup]);
  if (!ok) console.warn('setup may have failed for', tag);
  await sleep(700);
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