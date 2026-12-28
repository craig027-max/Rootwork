/** Paywall + parent dashboard phone captures. Usage: node scripts/ui-merge-capture.mjs <baseUrl> <prefix> */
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
const prefix = process.argv[3] ?? 'merge_after';
const outDir = '/opt/cursor/artifacts';
mkdirSync(outDir, { recursive: true });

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
  if (result.exceptionDetails) throw new Error('eval failed');
  return result.result?.value;
}

async function passGate(cdp) {
  await evaluate(
    cdp,
    `(() => {
      const label = document.querySelector('.ww-gate-label')?.textContent ?? '';
      const match = label.match(/What is (\\d+) \\+ (\\d+)\\?/);
      if (!match) return;
      const input = document.querySelector('#ww-gate-answer');
      if (!(input instanceof HTMLInputElement)) return;
      const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      proto?.set?.call(input, String(Number(match[1]) + Number(match[2])));
      input.dispatchEvent(new Event('input', { bubbles: true }));
      [...document.querySelectorAll('button')].find((el) => el.textContent?.trim() === 'Continue')?.click();
    })()`,
  );
}

async function clickByText(cdp, label) {
  return evaluate(
    cdp,
    `(() => {
      const rows = [...document.querySelectorAll('button')];
      const hit = rows.find((el) => {
        const row = el.querySelector('.ww-link-row__label');
        const text = (row?.textContent ?? el.textContent ?? '').trim();
        return text === ${JSON.stringify(label)};
      });
      hit?.click();
      return !!hit;
    })()`,
  );
}

async function shot(cdp, name, probe) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await sleep(500);
  const st = await evaluate(cdp, probe);
  const result = await cdp.send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${outDir}/${name}.png`, Buffer.from(result.data, 'base64'));
  const label = { file: `${name}.png`, actual: st };
  writeFileSync(`${outDir}/${name}_labels.json`, JSON.stringify(label, null, 2));
  console.log(JSON.stringify(label));
}

async function main() {
  const userDataDir = mkdtempSync(resolve(tmpdir(), 'ww-merge-cap-'));
  const debugPort = 9400 + Math.floor(Math.random() * 400);
  const chrome = spawn(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${userDataDir}`,
      baseUrl,
    ],
    { stdio: 'ignore',
      detached: true },
  );
  let wsUrl = '';
  for (let i = 0; i < 150; i++) {
    try {
      const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) => r.json());
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) {
        wsUrl = page.webSocketDebuggerUrl;
        break;
      }
    } catch {
      /* */
    }
    await sleep(100);
  }
  if (!wsUrl) throw new Error('no cdp');
  const cdp = await connectCdp(wsUrl);
  await sleep(2000);

  await evaluate(
    cdp,
    `(() => {
      [...document.querySelectorAll('button')].find((el) => (el.textContent ?? '').includes('For grown-ups'))?.click();
    })()`,
  );
  await sleep(400);
  await passGate(cdp);
  await sleep(400);
  await evaluate(cdp, `(() => [...document.querySelectorAll('button')].find(b => b.textContent?.includes('Continue'))?.click())()`);
  await sleep(500);
  await passGate(cdp);
  await sleep(500);

  await shot(
    cdp,
    `${prefix}_paywall_phone`,
    `(() => {
      const pw = document.querySelector('[data-screen="paywall"]');
      const legal = [...document.querySelectorAll('[data-screen="paywall"] p')].map((p) => p.textContent?.slice(0, 80));
      return {
        screen: pw?.getAttribute('data-screen') ?? null,
        signInSpark: [...document.querySelectorAll('[data-screen="paywall-actions"] button')].some((b) => (b.textContent ?? '').trim() === 'Sign in' && b.className.includes('btn')),
        linkRows: document.querySelectorAll('.ww-link-row').length,
        agreementPlain: (pw?.textContent ?? '').includes('Terms of Service and Privacy Policy'),
        legalParagraphs: legal.length,
      };
    })()`,
  );

  await clickByText(cdp, 'Parent account');
  await sleep(400);
  await passGate(cdp);
  await sleep(400);
  await clickByText(cdp, 'Dashboard');
  await sleep(400);
  await passGate(cdp);
  await sleep(600);

  await shot(
    cdp,
    `${prefix}_parent_dashboard_phone`,
    `(() => ({
      screen: document.querySelector('.ww-parent-dashboard') ? 'parent-dashboard' : document.querySelector('[data-screen="parent-dashboard-loading"]')?.getAttribute('data-screen') ?? null,
      title: document.querySelector('.ww-parent-dashboard h1')?.textContent ?? null,
      skel: !!document.querySelector('.ww-skel'),
    }))()`,
  );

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