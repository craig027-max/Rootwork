/**
 * Child lesson / game / results / word-map captures.
 *
 * Usage:
 *   node scripts/ui-child-flow-capture.mjs <baseUrl> <prefix>
 *
 * Saves mobile 390×844 and desktop 1280×800 PNGs under /opt/cursor/artifacts.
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
const prefix = process.argv[3] ?? 'child-before';
const outDir = '/opt/cursor/artifacts';
mkdirSync(outDir, { recursive: true });

const VIEWS = [
  { tag: 'teach-mobile', w: 390, h: 844, setup: 'teach' },
  { tag: 'teach-desktop', w: 1280, h: 800, setup: 'teach' },
  { tag: 'card-quiz-mobile', w: 390, h: 844, setup: 'cardQuiz' },
  { tag: 'card-quiz-desktop', w: 1280, h: 800, setup: 'cardQuiz' },
  { tag: 'daily-start-mobile', w: 390, h: 844, setup: 'dailyStart' },
  { tag: 'daily-start-desktop', w: 1280, h: 800, setup: 'dailyStart' },
  { tag: 'daily-play-mobile', w: 390, h: 844, setup: 'dailyPlay' },
  { tag: 'daily-play-desktop', w: 1280, h: 800, setup: 'dailyPlay' },
  { tag: 'rush-start-mobile', w: 390, h: 844, setup: 'rushStart' },
  { tag: 'rush-start-desktop', w: 1280, h: 800, setup: 'rushStart' },
  { tag: 'rush-play-mobile', w: 390, h: 844, setup: 'rushPlay' },
  { tag: 'rush-play-desktop', w: 1280, h: 800, setup: 'rushPlay' },
  { tag: 'rush-result-mobile', w: 390, h: 844, setup: 'rushResult' },
  { tag: 'rush-result-desktop', w: 1280, h: 800, setup: 'rushResult' },
  { tag: 'index-mobile', w: 390, h: 844, setup: 'index' },
  { tag: 'index-desktop', w: 1280, h: 800, setup: 'index' },
  { tag: 'ask-mobile', w: 390, h: 844, setup: 'ask' },
  { tag: 'ask-desktop', w: 1280, h: 800, setup: 'ask' },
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

const CLEAR = `(() => {
  const drop = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k) drop.push(k);
  }
  drop.forEach((k) => localStorage.removeItem(k));
  return true;
})()`;

const SEED_RETURNING = `(() => {
  const ids = ['bio','geo','photo','aqua','tele','therm','graph','scope','phon','port','dict','struct','uni','bi','tri','trans','sub','ped','pre','re','anim','dec','flor','avi','digit','sal'];
  const drop = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k) drop.push(k);
  }
  drop.forEach((k) => localStorage.removeItem(k));
  const now = Date.now();
  const progress = Object.fromEntries(ids.map((id) => [id, { completed: true, completedAt: now }]));
  localStorage.setItem('wondral:stats:v1:anon', JSON.stringify({
    runs: 2, streakCurrent: 3, streakBest: 3, xp: 120, level: 2, rushBestGrade: 'B', rushBestScore: 4,
    choseMode: true,
  }));
  localStorage.setItem('wondral:progress:v1', JSON.stringify(progress));
  return true;
})()`;

const SETUP = {
  teach: `(async () => {
    const play = [...document.querySelectorAll('button')].find((b) =>
      /Play|Continue/i.test(b.textContent || '') && !/Daily|Rush|grown/i.test(b.textContent || ''),
    );
    play?.click();
    await new Promise((r) => setTimeout(r, 900));
    return {
      card: !!document.querySelector('.ww-card2'),
      title: document.querySelector('.ww-root')?.textContent || null,
      body: document.body.innerText.slice(0, 280),
    };
  })()`,
  cardQuiz: `(async () => {
    const play = [...document.querySelectorAll('button')].find((b) =>
      /Play|Continue/i.test(b.textContent || '') && !/Daily|Rush|grown/i.test(b.textContent || ''),
    );
    play?.click();
    await new Promise((r) => setTimeout(r, 900));
    const show = [...document.querySelectorAll('button')].find((b) =>
      /Show the questions|I know this/i.test(b.textContent || ''),
    );
    show?.click();
    await new Promise((r) => setTimeout(r, 700));
    return {
      card: !!document.querySelector('.ww-card2'),
      helper: [...document.querySelectorAll('.ww-muted, .ww-lead2')].map((n) => n.textContent).join(' | '),
      actions: document.querySelector('.ww-card-actions')?.innerText || null,
      body: document.body.innerText.slice(0, 360),
    };
  })()`,
  dailyStart: `(async () => {
    const daily = [...document.querySelectorAll('.ww-menu-row, button')].find((n) =>
      /Daily Challenge/i.test(n.textContent || ''),
    );
    daily?.click();
    await new Promise((r) => setTimeout(r, 400));
    const start = [...document.querySelectorAll('button')].find((b) =>
      /Start daily|Continue Daily|Play Daily/i.test(b.textContent || ''),
    );
    if (!document.querySelector('.q-daily')) start?.click();
    await new Promise((r) => setTimeout(r, 700));
    if (!document.querySelector('.q-daily .q-start, .q-daily .q-result')) {
      const open = [...document.querySelectorAll('button')].find((b) => /Daily/i.test(b.textContent || ''));
      open?.click();
      await new Promise((r) => setTimeout(r, 700));
    }
    return {
      overlay: !!document.querySelector('.q-daily'),
      start: !!document.querySelector('.q-daily .q-start'),
      text: document.querySelector('.q-daily')?.innerText?.slice(0, 240) || document.body.innerText.slice(0, 240),
    };
  })()`,
  dailyPlay: `(async () => {
    const daily = [...document.querySelectorAll('.ww-menu-row, button')].find((n) =>
      /Daily Challenge/i.test(n.textContent || ''),
    );
    daily?.click();
    await new Promise((r) => setTimeout(r, 500));
    const go = [...document.querySelectorAll('.q-daily button, button')].find((b) =>
      /Start daily|Continue Daily/i.test(b.textContent || ''),
    );
    go?.click();
    await new Promise((r) => setTimeout(r, 800));
    return {
      play: !!document.querySelector('.q-daily .q-play'),
      sceneH: document.querySelector('.q-scene')?.getBoundingClientRect().height || 0,
    };
  })()`,
  rushStart: `(async () => {
    const rush = [...document.querySelectorAll('.ww-menu-row, button')].find((n) =>
      /Root Rush/i.test(n.textContent || ''),
    );
    rush?.click();
    await new Promise((r) => setTimeout(r, 700));
    return {
      start: !!document.querySelector('.q-rush .q-start'),
      text: document.querySelector('.q-rush .q-start')?.innerText?.slice(0, 280) || document.body.innerText.slice(0, 240),
    };
  })()`,
  rushPlay: `(async () => {
    const rush = [...document.querySelectorAll('.ww-menu-row, button')].find((n) =>
      /Root Rush/i.test(n.textContent || ''),
    );
    rush?.click();
    await new Promise((r) => setTimeout(r, 500));
    const start = [...document.querySelectorAll('.q-rush button')].find((b) =>
      /Start|Play again|Go/i.test(b.textContent || ''),
    );
    start?.click();
    await new Promise((r) => setTimeout(r, 800));
    return { play: !!document.querySelector('.q-rush .q-play') };
  })()`,
  rushResult: `(async () => {
    const rush = [...document.querySelectorAll('.ww-menu-row, button')].find((n) =>
      /Root Rush/i.test(n.textContent || ''),
    );
    rush?.click();
    await new Promise((r) => setTimeout(r, 500));
    const start = [...document.querySelectorAll('.q-rush button')].find((b) =>
      /Start|Play again|Go/i.test(b.textContent || ''),
    );
    start?.click();
    await new Promise((r) => setTimeout(r, 700));
    for (let q = 0; q < 16; q++) {
      if (document.querySelector('.q-result')) break;
      const opts = [...document.querySelectorAll('.q-opt')].filter((o) => !o.classList.contains('done'));
      if (opts.length) {
        let hit = false;
        for (const opt of opts) {
          opt.click();
          await new Promise((r) => setTimeout(r, 280));
          if (document.querySelector('.q-fb-panel.is-good')) { hit = true; break; }
          const retry = [...document.querySelectorAll('.q-rush button')].find((b) => /Try again/i.test(b.textContent || ''));
          retry?.click();
          await new Promise((r) => setTimeout(r, 220));
        }
        if (hit) {
          await new Promise((r) => setTimeout(r, 900));
        }
      } else {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
    return {
      result: !!document.querySelector('.q-result'),
      stats: document.querySelector('.q-stats')?.innerText || null,
      text: document.querySelector('.q-result')?.innerText?.slice(0, 320) || null,
    };
  })()`,
  index: `(async () => {
    const browse = [...document.querySelectorAll('button')].find((b) =>
      /Browse roots|See all|All Roots|☰/i.test(b.textContent || b.getAttribute('aria-label') || ''),
    );
    browse?.click();
    await new Promise((r) => setTimeout(r, 700));
    if (!document.querySelector('.ww-index')) {
      document.querySelector('[aria-label="Open index"], .ww-nav-btn[aria-label*="index" i], .ww-nav-btn[aria-label*="All"]')?.click();
      await new Promise((r) => setTimeout(r, 500));
    }
    return {
      index: !!document.querySelector('.ww-index'),
      chips: document.querySelectorAll('.ww-ichip').length,
      heading: document.querySelector('.ww-index-head h2')?.textContent || null,
      body: document.body.innerText.slice(0, 200),
    };
  })()`,
  ask: `(async () => {
    const locked = [...document.querySelectorAll('.ww-garden-bed.is-locked, button')].find((n) =>
      /Locked|Builder|Scholar/i.test(n.textContent || ''),
    );
    locked?.click();
    await new Promise((r) => setTimeout(r, 400));
    const open = [...document.querySelectorAll('button')].find((b) =>
      /Ask a grown-up|Locked/i.test(b.textContent || ''),
    );
    open?.click();
    await new Promise((r) => setTimeout(r, 600));
    return {
      ask: !!document.querySelector('[data-screen="ask-grownup"]'),
      text: document.querySelector('[data-screen="ask-grownup"]')?.innerText || document.body.innerText.slice(0, 240),
    };
  })()`,
};

const SEED_FOR = {
  teach: CLEAR,
  cardQuiz: CLEAR,
  dailyStart: SEED_RETURNING,
  dailyPlay: SEED_RETURNING,
  rushStart: SEED_RETURNING,
  rushPlay: SEED_RETURNING,
  rushResult: SEED_RETURNING,
  index: SEED_RETURNING,
  ask: CLEAR,
};

async function launch() {
  const userData = mkdtempSync(resolve(tmpdir(), 'ww-child-'));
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

async function shot(cdp, { w, h, setup, tag }) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: w,
    height: h,
    deviceScaleFactor: 1,
    mobile: w < 600,
  });
  await cdp.send('Page.navigate', { url: `${baseUrl}/` });
  await sleep(700);
  await evaluate(cdp, SEED_FOR[setup] ?? CLEAR);
  await cdp.send('Page.reload', { ignoreCache: true });
  await sleep(1100);
  const state = await evaluate(cdp, SETUP[setup]);
  await sleep(500);
  const png = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  const file = resolve(outDir, `${prefix}-${tag}.png`);
  writeFileSync(file, Buffer.from(png.data, 'base64'));
  const label = { file: `${prefix}-${tag}.png`, state };
  writeFileSync(resolve(outDir, `${prefix}-${tag}_labels.json`), JSON.stringify(label, null, 2));
  console.log(JSON.stringify(label));
}

async function main() {
  const { proc, userData, cdp } = await launch();
  try {
    await sleep(800);
    for (const view of VIEWS) {
      try {
        await shot(cdp, view);
      } catch (err) {
        console.error('failed', view.tag, err);
      }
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
