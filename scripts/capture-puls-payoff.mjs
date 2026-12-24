/**
 * Puls payoff still — top pictogram row (still frame ≈ t 6.4).
 * Usage: node scripts/capture-puls-payoff.mjs <prefix> [--reduced]
 * Runs scene-audit still for puls and crops upper 42% where badges sit.
 */
import { execSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const chromeBin = ['/usr/local/bin/google-chrome', '/usr/bin/google-chrome'].find((p) => existsSync(p));
const prefix = process.argv[2] ?? 'puls';
const reduced = process.argv.includes('--reduced');
const outDir = '/opt/cursor/artifacts';
mkdirSync(outDir, { recursive: true });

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
      if (msg.error) waiter.reject(new Error(msg.error.message));
      else waiter.resolve(msg.result ?? {});
    });
    ws.addEventListener('open', () => resolveCdp(cdp));
    ws.addEventListener('error', () => rejectCdp(new Error('cdp failed')));
  });
}

async function evaluate(cdp, expression) {
  const result = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || 'eval failed');
  return result.result?.value;
}

function cropTopPng(path, outPath, ratio = 0.42) {
  const pyPath = `${path}.crop.py`;
  writeFileSync(
    pyPath,
    `from PIL import Image
im=Image.open(${JSON.stringify(path)})
w,h=im.size
crop=im.crop((0,0,w,int(h*${ratio})))
crop.save(${JSON.stringify(outPath)})
`,
  );
  execSync(`python3 ${JSON.stringify(pyPath)}`);
  rmSync(pyPath);
}

async function main() {
  if (!chromeBin) throw new Error('chrome missing');
  const server = await createServer({
    root: process.cwd(),
    configFile: resolve(process.cwd(), 'vite.config.ts'),
    server: { host: '127.0.0.1', port: 0 },
    logLevel: 'error',
  });
  await server.listen();
  const url = server.resolvedUrls?.local?.[0];
  if (!url) throw new Error('no vite url');
  const auditUrl = `${url.replace(/\/$/, '')}/scripts/scene-audit/index.html`;

  const userData = mkdtempSync(resolve(tmpdir(), 'ww-puls-cap-'));
  const debugPort = 9500 + Math.floor(Math.random() * 200);
  const chrome = spawn(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      `--user-data-dir=${userData}`,
      `--remote-debugging-port=${debugPort}`,
      auditUrl,
    ],
    { stdio: 'ignore',
      detached: true },
  );

  let wsUrl = '';
  for (let t = 0; t < 150; t++) {
    try {
      const list = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) => r.json());
      const page = list.find((x) => x.type === 'page');
      if (page?.webSocketDebuggerUrl) {
        wsUrl = page.webSocketDebuggerUrl;
        break;
      }
    } catch {
      /* */
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  if (!wsUrl) throw new Error('no page');
  const cdp = await connectCdp(wsUrl);
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  if (reduced) {
    await cdp.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });
  }
  for (let i = 0; i < 60; i++) {
    const ready = await evaluate(cdp, 'window.__sceneAuditReady === true');
    if (ready) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  const shots = await evaluate(
    cdp,
    `window.__sceneAuditShots(['puls'], 'still')`,
  );
  const tmp = mkdtempSync(resolve(tmpdir(), 'ww-puls-png-'));
  for (const [name, dataUrl] of Object.entries(shots)) {
    const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
    const full = resolve(tmp, `${name}.png`);
    writeFileSync(full, Buffer.from(base64, 'base64'));
    if (name.includes('phone')) {
      cropTopPng(full, `${outDir}/${prefix}_puls_payoff_row_phone.png`);
    }
    if (name.includes('tablet')) {
      cropTopPng(full, `${outDir}/${prefix}_puls_payoff_row_tablet.png`);
    }
    if (name.includes('phone')) {
      writeFileSync(`${outDir}/${prefix}_puls_payoff_full_phone.png`, readFileSync(full));
    }
  }
  console.log(
    JSON.stringify({
      prefix,
      reduced,
      files: [
        `${prefix}_puls_payoff_row_phone.png`,
        `${prefix}_puls_payoff_full_phone.png`,
        `${prefix}_puls_payoff_row_tablet.png`,
      ],
      note: 'Row crop is upper 42% of puls still (payoff pictograms at top)',
    }),
  );

  cdp.close();
  try {
    process.kill(-chrome.pid, 'SIGKILL');
  } catch {
    chrome.kill('SIGKILL');
  }
  rmSync(userData, { recursive: true, force: true });
  rmSync(tmp, { recursive: true, force: true });
  await server.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});