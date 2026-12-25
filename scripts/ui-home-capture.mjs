/**
 * Home dashboard captures (Daily + Rush mode tiles + garden path).
 *
 * Usage:
 *   node scripts/ui-home-capture.mjs <baseUrl> <prefix> [--reduced]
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
const prefix = process.argv[3] ?? 'home';
const reduced = process.argv.includes('--reduced');
const outDir = '/opt/cursor/artifacts';
mkdirSync(outDir, { recursive: true });

const PAGE_STATE = `(() => {
  const modes = [...document.querySelectorAll('.ww-menu-row.is-mode')];
  const garden = document.querySelector('.ww-garden');
  const daily = modes.find((n) => /Daily Challenge/i.test(n.textContent || ''));
  const rush = modes.find((n) => /Root Rush/i.test(n.textContent || ''));
  const firstMode = modes[0];
  const cs = firstMode ? getComputedStyle(firstMode) : null;
  return {
    screen: 'home-dashboard',
    modeCount: modes.length,
    hasGarden: !!garden,
    hasDaily: !!daily,
    hasRush: !!rush,
    modeShadow: cs?.boxShadow?.slice(0, 48) || null,
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
})()`;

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

async function passGateIfNeeded(cdp) {
  await evaluate(
    cdp,
    `(() => {
      const label = document.querySelector('.ww-gate-label')?.textContent ?? '';
      const match = label.match(/What is (\\d+) \\+ (\\d+)\\?/);
      if (!match) return 'skip';
      const input = document.querySelector('#ww-gate-answer');
      if (!(input instanceof HTMLInputElement)) return 'no-input';
      const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      proto?.set?.call(input, String(Number(match[1]) + Number(match[2])));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      [...document.querySelectorAll('button')].find((el) => el.textContent?.trim() === 'Continue')?.click();
      return 'ok';
    })()`,
  );
}

const FREE_TRIAL_IDS = [
  'bio', 'geo', 'photo', 'aqua', 'tele', 'therm', 'graph', 'scope', 'phon', 'port', 'dict',
  'struct', 'uni', 'bi', 'tri', 'trans', 'sub', 'ped', 'pre', 're', 'anim', 'dec', 'flor',
  'avi', 'digit', 'sal',
];

async function seedReturningLearner(cdp) {
  const idsJson = JSON.stringify(FREE_TRIAL_IDS);
  await evaluate(
    cdp,
    `(() => {
      const ids = ${idsJson};
      const drop = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) drop.push(k);
      }
      drop.forEach((k) => localStorage.removeItem(k));
      const now = Date.now();
      const progress = Object.fromEntries(
        ids.map((id) => [id, { completed: true, completedAt: now }]),
      );
      const stats = {
        runs: 2,
        lastDailyDay: null,
        streakCurrent: 1,
        streakBest: 1,
        xp: 120,
        level: 2,
        rushBestGrade: 'B',
        rushBestScore: 4,
      };
      localStorage.setItem('wondral:stats:v1:anon', JSON.stringify(stats));
      localStorage.setItem('wondral:progress:v1', JSON.stringify(progress));
      return ids.length;
    })()`,
  );
}

async function waitForDashboard(cdp, timeoutMs = 25000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const ready = await evaluate(
      cdp,
      `(() => {
        const modes = document.querySelectorAll('.ww-menu-row.is-mode');
        const garden = document.querySelector('.ww-garden');
        return modes.length >= 2 && !!garden;
      })()`,
    );
    if (ready) return;
    await sleep(250);
  }
  throw new Error('home dashboard (mode tiles + garden) not ready');
}

async function scrollToModeTiles(cdp) {
  await evaluate(
    cdp,
    `(() => {
      const row =
        document.querySelector('.ww-menu-row.is-mode') ||
        document.querySelector('.ww-garden');
      row?.scrollIntoView({ block: 'center', behavior: 'instant' });
      return !!row;
    })()`,
  );
}

async function shot(cdp, name, width) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height: width === 390 ? 844 : 1024,
    deviceScaleFactor: 2,
    mobile: width < 600,
  });
  await scrollToModeTiles(cdp);
  await sleep(reduced ? 120 : 700);
  const st = await evaluate(cdp, PAGE_STATE);
  if (st.screen !== 'home-dashboard' || st.modeCount < 2 || !st.hasGarden || !st.hasDaily || !st.hasRush) {
    throw new Error(`state mismatch for ${name}: ${JSON.stringify(st)}`);
  }
  if (reduced !== st.reduced) {
    throw new Error(`reduced-motion mismatch for ${name}: expected ${reduced} got ${st.reduced}`);
  }
  const result = await cdp.send('Page.captureScreenshot', { format: 'png' });
  if (!result.data) throw new Error('screenshot failed');
  const path = `${outDir}/${name}.png`;
  writeFileSync(path, Buffer.from(result.data, 'base64'));
  const label = { file: `${name}.png`, actual: st };
  console.log(JSON.stringify(label));
  writeFileSync(`${outDir}/${name}_labels.json`, JSON.stringify(label, null, 2));
  return label;
}

async function main() {
  const labels = [];
  const userDataDir = mkdtempSync(resolve(tmpdir(), 'ww-home-cap-'));
  const debugPort = 9100 + Math.floor(Math.random() * 500);
  const chrome = spawn(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--no-first-run',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      '--window-size=1280,900',
      baseUrl,
    ],
    { stdio: 'ignore', detached: true },
  );
  let wsUrl = '';
  const started = Date.now();
  while (Date.now() - started < 15000) {
    try {
      const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) => r.json());
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) {
        wsUrl = page.webSocketDebuggerUrl;
        break;
      }
    } catch {
      /* boot */
    }
    await sleep(100);
  }
  if (!wsUrl) throw new Error('no page target');
  const cdp = await connectCdp(wsUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  if (reduced) {
    await cdp.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
  }
  await sleep(2500);
  await passGateIfNeeded(cdp);
  await seedReturningLearner(cdp);
  await cdp.send('Page.reload', { ignoreCache: true });
  await sleep(2500);
  await passGateIfNeeded(cdp);
  await waitForDashboard(cdp);
  const tag = reduced ? 'reduced' : 'main';
  labels.push(await shot(cdp, `${prefix}_home_dashboard_phone_${tag}`, 390));
  labels.push(await shot(cdp, `${prefix}_home_dashboard_tablet_${tag}`, 820));
  writeFileSync(`${outDir}/${prefix}_capture_labels.json`, JSON.stringify(labels, null, 2));
  cdp.close();
  try {
    process.kill(-chrome.pid, 'SIGKILL');
  } catch {
    chrome.kill('SIGKILL');
  }
  rmSync(userDataDir, { recursive: true, force: true });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});