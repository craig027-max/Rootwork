/**
 * Real Chrome screen for one signed test-mode purchase.
 * No Stripe test key is used. The card charge is a local stand-in, and this
 * file is not part of the production build. Checkout flags must stay unset.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, sep } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createServer, type Plugin, type ViteDevServer } from 'vite';
import { currentPurchaseClient } from '../functions/api/stripe/purchaseClient';
import { runSignedTestPurchase, type SignedTestPurchase } from '../functions/api/stripe/runTestPurchase';

const { createClientMock } = vi.hoisted(() => ({ createClientMock: vi.fn() }));

vi.mock('@supabase/supabase-js', () => ({ createClient: createClientMock }));

const chromeBin = ['/usr/local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((path) =>
  existsSync(path),
);

interface CdpResult {
  result?: { value?: unknown };
  exceptionDetails?: { text?: string; exception?: { description?: string } };
  data?: string;
}

interface Cdp {
  send(method: string, params?: Record<string, unknown>): Promise<CdpResult>;
  close(): void;
}

function connectCdp(wsUrl: string): Promise<Cdp> {
  return new Promise((resolveCdp, rejectCdp) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map<number, { resolve: (value: CdpResult) => void; reject: (error: Error) => void }>();
    let nextId = 0;
    const cdp: Cdp = {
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
      const msg = JSON.parse(String(ev.data)) as {
        id?: number;
        error?: { message?: string };
        result?: CdpResult;
      };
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

async function evaluate<T>(cdp: Cdp, expression: string): Promise<T> {
  const result = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || 'page script failed');
  }
  return result.result?.value as T;
}

async function waitForText(cdp: Cdp, needle: string): Promise<string> {
  const start = Date.now();
  let last = '';
  while (Date.now() - start < 15000) {
    last = await evaluate<string>(cdp, 'document.body ? document.body.innerText : ""');
    if (last.includes(needle)) return last;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`timed out waiting for ${needle}\n${last.slice(0, 1400)}`);
}

async function shot(cdp: Cdp, name: string): Promise<void> {
  const dir = '/opt/cursor/artifacts';
  mkdirSync(dir, { recursive: true });
  const result = await cdp.send('Page.captureScreenshot', { format: 'png' });
  if (!result.data) throw new Error('screenshot failed');
  writeFileSync(`${dir}/${name}.png`, Buffer.from(result.data, 'base64'));
}

function smokePlugin(purchase: SignedTestPurchase): Plugin {
  const smokeDir = resolve(process.cwd(), 'scripts/purchase-smoke');
  return {
    name: 'purchase-smoke-seed',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer || importer.includes(`${sep}purchase-smoke${sep}`)) return null;
      const spec = source.replaceAll('\\', '/');
      if (spec === '../core/receipts' || spec.endsWith('/core/receipts')) return resolve(smokeDir, 'receiptsStub.ts');
      if (spec === '../core/profile' || spec.endsWith('/core/profile')) return resolve(smokeDir, 'profileStub.ts');
      return null;
    },
    transformIndexHtml(html) {
      const json = JSON.stringify({ receipt: purchase.receipt, entitlement: purchase.entitlement }).replaceAll(
        '<',
        '\\u003c',
      );
      return html.replace(
        '<div id="root">',
        `<script id="ww-smoke-seed" type="application/json">${json}</script>\n    <div id="root">`,
      );
    },
  };
}

const PAGE = {
  passGate: `(() => {
    const label = document.querySelector('.ww-gate-label')?.textContent ?? '';
    const match = label.match(/What is (\\d+) \\+ (\\d+)\\?/);
    if (!match) return 'no sum';
    const input = document.querySelector('#ww-gate-answer');
    if (!(input instanceof HTMLInputElement)) return 'no input';
    const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    proto?.set?.call(input, String(Number(match[1]) + Number(match[2])));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const button = [...document.querySelectorAll('button')].find((el) => el.textContent.trim() === 'Continue');
    button?.click();
    return 'ok';
  })()`,
  fillNick: `(() => {
    const input = document.querySelector('#ww-student-nick');
    if (!(input instanceof HTMLInputElement)) return 'no nick';
    const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    proto?.set?.call(input, 'Ada');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const button = [...document.querySelectorAll('button')].find((el) => el.textContent.trim() === 'Add student');
    button?.click();
    return 'ok';
  })()`,
  click(label: string) {
    return `(() => {
      const button = [...document.querySelectorAll('button')].find((el) => el.textContent.trim() === ${JSON.stringify(label)});
      if (!button) return 'missing';
      button.click();
      return 'ok';
    })()`;
  },
  mail: `(() => {
    const link = document.querySelector('[data-action="email-receipt"]');
    if (!(link instanceof HTMLAnchorElement)) return null;
    const rect = link.getBoundingClientRect();
    return {
      href: link.href,
      text: (link.textContent || '').replace(/\\s+/g, ' ').trim(),
      height: Math.round(rect.height),
      width: Math.round(rect.width),
    };
  })()`,
  showMail: `(() => {
    document.querySelector('[data-action="email-receipt"]')?.scrollIntoView({ block: 'center' });
    return 'ok';
  })()`,
  yearFirst: `(() => {
    const notice = document.querySelector('[data-screen="unlocked"]');
    const receipt = document.querySelector('[data-screen="parent-receipt"]');
    if (!notice || !receipt) return false;
    const text = notice.textContent || '';
    if (!text.includes('Nothing renews') || text.includes('$')) return false;
    notice.scrollIntoView({ block: 'start' });
    return Boolean(notice.compareDocumentPosition(receipt) & Node.DOCUMENT_POSITION_FOLLOWING);
  })()`,
  heights: `(() => {
    const nodes = [...document.querySelectorAll('#ww-main button, #ww-main input, #ww-main .chip, #ww-main [data-action="email-receipt"], .ww-brand')];
    return nodes.map((el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      const text = (el.getAttribute('aria-label') || el.textContent || el.id || '').replace(/\\s+/g, ' ').trim().slice(0, 60);
      const visible = rect.width >= 8 && rect.height >= 8 && style.visibility !== 'hidden' && style.display !== 'none';
      return { text, height: Math.round(rect.height), width: Math.round(rect.width), visible };
    });
  })()`,
  resources: `performance.getEntriesByType('resource').map((entry) => entry.name)`,
  receiptActions: `(() => {
    const root = document.querySelector('[data-screen="parent-receipt"]');
    return [...(root?.querySelectorAll('button, a') ?? [])].map((el) => (el.textContent || '').replace(/\\s+/g, ' ').trim());
  })()`,
  saveReceipt: `(() => {
    window.__copied = '';
    const record = async (text) => { window.__copied = String(text); };
    const clip = navigator.clipboard;
    let wrapped = false;
    if (clip && clip.writeText) {
      try {
        const write = clip.writeText.bind(clip);
        clip.writeText = async (text) => {
          window.__copied = String(text);
          void write(text).catch(() => {});
        };
        wrapped = true;
      } catch (err) { /* the clipboard object can refuse a replacement */ }
    }
    if (!wrapped) {
      try {
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: record } });
      } catch (err) {
        return 'no-clipboard';
      }
    }
    const orig = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => {
      window.__pdfBlob = blob;
      return orig(blob);
    };
    const copy = [...document.querySelectorAll('button')].find((el) => (el.textContent || '').trim() === 'Copy receipt');
    copy?.click();
    const download = [...document.querySelectorAll('button')].find((el) => (el.textContent || '').trim() === 'Download PDF');
    download?.click();
    return copy && download ? 'ok' : 'missing';
  })()`,
  readSaved: `(async () => {
    const blob = window.__pdfBlob;
    let pdf = '';
    if (blob) {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      for (const b of bytes) pdf += String.fromCharCode(b);
    }
    const copy = [...document.querySelectorAll('button')].find((el) => el.getAttribute('data-action') === 'copy-receipt');
    return { copied: window.__copied || '', pdf, label: (copy?.textContent || '').trim() };
  })()`,
};

function assertTall(controls: { text: string; height: number; width: number; visible: boolean }[], where: string) {
  const short = controls.filter((control) => control.visible && (control.height < 44 || control.width < 44));
  expect(short, `${where} controls under 44px: ${JSON.stringify(controls)}`).toEqual([]);
}

describe.skipIf(!chromeBin)('test-mode purchase on a real screen', () => {
  let server: ViteDevServer | null = null;
  let chrome: ChildProcess | null = null;
  let userData = '';

  beforeEach(() => {
    createClientMock.mockImplementation(() => currentPurchaseClient());
  });

  afterEach(async () => {
    if (chrome && !chrome.killed) {
      try {
        process.kill(-chrome.pid!, 'SIGKILL');
      } catch {
        chrome.kill('SIGKILL');
      }
    }
    chrome = null;
    if (server) await server.close();
    server = null;
    if (userData) rmSync(userData, { recursive: true, force: true });
    userData = '';
  });

  it('walks the gate, the receipt, and the one student', async () => {
    expect(process.env.VITE_CHECKOUT_ENABLED).toBeUndefined();
    expect(process.env.CHECKOUT_ENABLED).toBeUndefined();
    const purchase = await runSignedTestPurchase();
    expect(purchase.stripeUrls).toHaveLength(1);
    expect(purchase.entitlement).toMatchObject({ tier: 'single', seats: 1, status: 'active' });
    expect(purchase.receipt.total_paid_cents).toBe(4900);
    expect(purchase.receipt.card_last4).toBe('4242');

    server = await createServer({
      configFile: resolve(process.cwd(), 'vite.config.ts'),
      root: resolve(process.cwd(), 'scripts/purchase-smoke'),
      publicDir: resolve(process.cwd(), 'public'),
      server: { host: '127.0.0.1', port: 0, strictPort: false },
      plugins: [smokePlugin(purchase)],
      logLevel: 'error',
    });
    await server.listen();
    const url = server.resolvedUrls?.local?.[0];
    if (!url) throw new Error('purchase smoke server has no local url');

    userData = mkdtempSync(resolve(tmpdir(), 'ww-purchase-smoke-'));
    const debugPort = 9300 + Math.floor(Math.random() * 400);
    chrome = spawn(
      chromeBin!,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--no-first-run',
        '--no-default-browser-check',
        `--remote-debugging-port=${debugPort}`,
        `--user-data-dir=${userData}`,
        '--window-size=1280,900',
        url,
      ],
      { stdio: 'ignore', detached: true },
    );

    const started = Date.now();
    let wsUrl = '';
    while (Date.now() - started < 15000) {
      try {
        const res = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
        if (res.ok) {
          const list = (await res.json()) as { type: string; webSocketDebuggerUrl: string }[];
          const page = list.find((target) => target.type === 'page');
          if (page) {
            wsUrl = page.webSocketDebuggerUrl;
            break;
          }
        }
      } catch {
        // Chrome is still starting.
      }
      await new Promise((r) => setTimeout(r, 100));
    }
    if (!wsUrl) throw new Error('chrome did not open a page');
    const cdp = connectCdp(wsUrl);
    const session = await cdp;
    await session.send('Page.enable');
    await session.send('Runtime.enable');

    const gated = await waitForText(session, 'Grown-ups only');
    expect(gated).toContain('Payment received');
    expect(gated).not.toContain('$49');
    expect(gated).not.toContain('Visa');
    expect(gated).not.toContain('Choose');
    expect(gated).not.toContain('Email this receipt');
    expect(gated).not.toContain('Copy receipt');
    expect(gated).not.toContain('parent@example.com');
    await shot(session, 'purchase-gate');

    expect(await evaluate<string>(session, PAGE.passGate)).toBe('ok');
    const receipt = await waitForText(session, 'Thompson Education Apps LLC');
    expect(receipt).toContain('$49.00');
    expect(receipt).toContain('Visa ****4242');
    expect(receipt).toContain(purchase.receipt.receipt_number);
    expect(receipt).toContain('You’re unlocked');
    expect(receipt).toContain('It ends on its own. Nothing renews.');
    expect(receipt).toContain('one student');
    expect(receipt).toContain('Parent account');
    expect(receipt).toContain('parent@example.com');
    expect(receipt).toContain('Email this receipt');
    expect(receipt).toContain('Copy receipt number');
    expect(receipt).not.toContain('Choose');
    const actions = await evaluate<string[]>(session, PAGE.receiptActions);
    expect(actions).toContain('Download PDF');
    expect(actions).toContain('Copy receipt');
    expect(actions).toContain('Copy receipt number');
    expect(actions).toContain('Email this receipt');
    const yearFirst = await evaluate<boolean>(session, PAGE.yearFirst);
    expect(yearFirst).toBe(true);
    await shot(session, 'purchase-year-notice');
    const mail = await evaluate<{ href: string; text: string; height: number; width: number } | null>(
      session,
      PAGE.mail,
    );
    expect(mail?.text).toBe('Email this receipt');
    expect(mail && mail.height >= 44 && mail.width >= 44).toBe(true);
    const decoded = decodeURIComponent(mail?.href ?? '');
    expect(decoded.startsWith('mailto:support@thompsoneducationapps.com?')).toBe(true);
    expect(decoded).toContain(purchase.receipt.receipt_number);
    expect(decoded).toContain('Parent account parent@example.com');
    expect(decoded.indexOf('Parent account parent@example.com')).toBeGreaterThan(decoded.indexOf('Student name'));
    expect(decoded.indexOf('Contact support@thompsoneducationapps.com')).toBeGreaterThan(
      decoded.indexOf('Parent account parent@example.com'),
    );
    expect(decoded).toContain('$49.00');
    expect(decoded).toContain('Visa ****4242');
    expect(decoded.toLowerCase()).not.toContain('refund');
    expect(await evaluate<string>(session, PAGE.showMail)).toBe('ok');
    const desktop = await evaluate<{ text: string; height: number; width: number; visible: boolean }[]>(
      session,
      PAGE.heights,
    );
    assertTall(desktop, 'desktop receipt');
    await shot(session, 'purchase-receipt');

    await session.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    expect(await evaluate<string>(session, PAGE.showMail)).toBe('ok');
    const phone = await evaluate<{ text: string; height: number; width: number; visible: boolean }[]>(
      session,
      PAGE.heights,
    );
    assertTall(phone, 'phone receipt');
    await shot(session, 'purchase-receipt-phone');
    await session.send('Emulation.clearDeviceMetricsOverride');

    expect(await evaluate<string>(session, PAGE.saveReceipt)).toBe('ok');
    const saveStarted = Date.now();
    let saved = { copied: '', pdf: '', label: '' };
    while (Date.now() - saveStarted < 5000) {
      saved = await evaluate<{ copied: string; pdf: string; label: string }>(session, PAGE.readSaved);
      if (
        saved.label === 'Copied' &&
        saved.copied.includes('Parent account parent@example.com') &&
        saved.pdf.includes('Parent account parent@example.com')
      ) {
        break;
      }
      await new Promise((r) => setTimeout(r, 50));
    }
    expect(saved.label).toBe('Copied');
    expect(saved.copied.indexOf('Parent account parent@example.com')).toBeGreaterThan(saved.copied.indexOf('Student name'));
    expect(saved.copied.indexOf('Contact support@thompsoneducationapps.com')).toBeGreaterThan(
      saved.copied.indexOf('Parent account parent@example.com'),
    );
    expect(saved.copied).toContain('$49.00');
    expect(saved.copied).toContain('Visa ****4242');
    expect(saved.pdf.indexOf('Parent account parent@example.com')).toBeGreaterThan(saved.pdf.indexOf('Student name'));
    expect(saved.pdf.indexOf('Contact support@thompsoneducationapps.com')).toBeGreaterThan(
      saved.pdf.indexOf('Parent account parent@example.com'),
    );
    expect(saved.pdf).toContain('Visa ****4242');
    expect(saved.pdf).not.toMatch(/mailing address|EIN/);

    expect(await evaluate<string>(session, PAGE.fillNick)).toBe('ok');
    const added = await waitForText(session, 'Ada');
    expect(added).toContain('This plan includes one student profile, and it is in use.');
    expect(added).toContain('Tap Start to open every root for this student.');
    expect(added).toContain('Use Ada on this receipt');
    await session.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    const useOnPhone = await evaluate<{ height: number; width: number; className: string } | null>(session, `(() => {
      const button = [...document.querySelectorAll('[data-action="use-learner"]')].find((el) => el.textContent.trim() === 'Use Ada on this receipt');
      if (!(button instanceof HTMLElement)) return null;
      const rect = button.getBoundingClientRect();
      return { height: Math.round(rect.height), width: Math.round(rect.width), className: button.className };
    })()`);
    expect(useOnPhone?.className).not.toContain('btn-sm');
    expect(useOnPhone && useOnPhone.height >= 44 && useOnPhone.width >= 44).toBe(true);
    await evaluate(session, `document.querySelector('[data-action="use-learner"]')?.scrollIntoView({ block: 'center' })`);
    await shot(session, 'purchase-use-learner-phone');
    await session.send('Emulation.clearDeviceMetricsOverride');
    const withStudent = await evaluate<{ text: string; height: number; width: number; visible: boolean }[]>(
      session,
      PAGE.heights,
    );
    assertTall(withStudent, 'after adding the student');
    await shot(session, 'purchase-student');

    expect(await evaluate<string>(session, PAGE.click('Use Ada on this receipt'))).toBe('ok');
    const studentStarted = Date.now();
    let studentLine = '';
    while (Date.now() - studentStarted < 5000) {
      studentLine = await evaluate<string>(session, `(() => {
        const term = [...document.querySelectorAll('dt')].find((el) => el.textContent === 'Student name');
        return term?.nextElementSibling?.textContent ?? '';
      })()`);
      if (studentLine === 'Ada') break;
      await new Promise((r) => setTimeout(r, 100));
    }
    expect(studentLine).toBe('Ada');
    const named = await evaluate<string>(session, 'document.body ? document.body.innerText : ""');
    expect(named).not.toContain('Use Ada on this receipt');
    await shot(session, 'purchase-learner-on-receipt');

    expect(await evaluate<string>(session, PAGE.click('Download PDF'))).toBe('ok');
    const afterPdf = await waitForText(session, purchase.receipt.receipt_number);
    expect(afterPdf).not.toContain('Could not download');

    expect(
      await evaluate<string>(
        session,
        `(() => {
          const button = document.querySelector('[data-start-student]');
          if (!button) return 'missing Start';
          button.click();
          return 'ok';
        })()`,
      ),
    ).toBe('ok');
    const home = await waitForText(session, 'For grown-ups');
    expect(home).not.toContain('$49');
    expect(home).not.toContain('Visa');
    expect(home).not.toContain('Choose');
    expect(home).not.toContain('Go Premium');
    expect(home).not.toContain(purchase.receipt.receipt_number);
    await shot(session, 'purchase-home');

    expect(await evaluate<string>(session, PAGE.click('For grown-ups'))).toBe('ok');
    const again = await waitForText(session, 'Grown-ups only');
    expect(again).not.toContain('$49');
    expect(again).not.toContain('Visa');
    expect(await evaluate<string>(session, PAGE.passGate)).toBe('ok');
    const learners = await waitForText(session, 'Ada');
    expect(learners).toContain(purchase.receipt.receipt_number);
    expect(learners).toContain('$49.00');
    expect(learners).not.toContain('Choose');

    const resources = await evaluate<string[]>(session, PAGE.resources);
    expect(resources.filter((entry) => entry.includes('api.stripe.com') || entry.includes('create-checkout-session'))).toEqual(
      [],
    );
    session.close();
  }, 120000);
});
