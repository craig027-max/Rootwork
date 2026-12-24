/**
 * Root Rush walkthrough captures with state verification.
 *
 * Usage:
 *   node scripts/game-loop-capture.mjs <baseUrl> <prefix> [--reduced]
 *
 * Clears learner local progress for a repeatable Q1, verifies DOM state
 * before each screenshot, and finishes the full round for the result card.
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
const prefix = process.argv[3] ?? 'shot';
const reduced = process.argv.includes('--reduced');
const outDir = '/opt/cursor/artifacts';
mkdirSync(outDir, { recursive: true });

const PAGE_STATE = `(() => {
  const result = document.querySelector('.q-result');
  if (result) {
    return {
      phase: 'result',
      celebrate: result.classList.contains('is-celebrate'),
      grade: document.querySelector('.q-grade')?.textContent?.trim() || null,
      title: document.querySelector('.q-done-title')?.textContent?.trim() || null,
      stars: document.querySelector('.q-stars')?.textContent?.trim() || null,
    };
  }
  const play = document.querySelector('.q-play');
  if (!play) return { phase: document.querySelector('.q-rush') ? 'rush-shell' : 'home' };
  const count = document.querySelector('.q-count')?.textContent?.trim() || '';
  const prompt = document.querySelector('.q-big')?.textContent?.trim() || '';
  const bad = !!document.querySelector('.q-fb-panel.is-bad, .q-fb.bad');
  const good = !!document.querySelector('.q-fb-panel.is-good, .q-fb.good');
  const wrongOpt = !!document.querySelector('.q-opt.wrong');
  const optsOpen = [...document.querySelectorAll('.q-opt')].filter((o) => !o.classList.contains('done')).length;
  return { phase: 'play', count, prompt, bad, good, wrongOpt, optsOpen };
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

async function state(cdp) {
  return evaluate(cdp, PAGE_STATE);
}

function matchesMoment(meta, st) {
  if (meta.moment === 'wrong-answer') {
    return st.phase === 'play' && st.bad && !st.good && meta.anchor === st.prompt;
  }
  if (meta.moment === 'correct-answer-same-q') {
    return st.phase === 'play' && st.good && !st.bad && meta.anchor === st.prompt;
  }
  if (meta.moment === 'next-question-entrance') {
    return (
      st.phase === 'play' &&
      !st.bad &&
      !st.good &&
      st.optsOpen >= 4 &&
      st.count === meta.to &&
      meta.anchor === st.prompt
    );
  }
  if (meta.moment === 'end-of-round-result') {
    return st.phase === 'result' && st.grade === meta.grade && st.celebrate === meta.celebrate;
  }
  return true;
}

async function shot(cdp, name, width, meta) {
  if (width) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width,
      height: width === 390 ? 844 : 1024,
      deviceScaleFactor: 2,
      mobile: width < 600,
    });
    await sleep(80);
  }
  const st = await state(cdp);
  if (!matchesMoment(meta, st)) {
    throw new Error(`state mismatch for ${name}: expected ${JSON.stringify(meta)} got ${JSON.stringify(st)}`);
  }
  const result = await cdp.send('Page.captureScreenshot', { format: 'png' });
  if (!result.data) throw new Error('screenshot failed');
  const path = `${outDir}/${name}.png`;
  writeFileSync(path, Buffer.from(result.data, 'base64'));
  const label = { file: `${name}.png`, expected: meta, actual: st };
  console.log(JSON.stringify(label));
  return label;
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

async function clearLearnerStorage(cdp) {
  await evaluate(
    cdp,
    `(() => {
      const drop = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && /wondral|ww_|rootwork|rush|daily|student/i.test(k)) drop.push(k);
      }
      drop.forEach((k) => localStorage.removeItem(k));
      return drop.length;
    })()`,
  );
}

async function waitForHome(cdp, timeoutMs = 25000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const ready = await evaluate(
      cdp,
      `!![...document.querySelectorAll('.ww-menu-row')].some((n) => /Root Rush/i.test(n.textContent || ''))`,
    );
    if (ready) return;
    await sleep(250);
  }
  throw new Error('home menu (Root Rush row) not ready');
}

async function openRushPlay(cdp) {
  await waitForHome(cdp);
  await clearLearnerStorage(cdp);
  await evaluate(
    cdp,
    `(() => {
      const row = [...document.querySelectorAll('.ww-menu-row')].find((n) => /Root Rush/i.test(n.textContent || ''));
      if (!row) throw new Error('Root Rush menu row missing');
      row.click();
      return true;
    })()`,
  );
  await sleep(500);
  await evaluate(
    cdp,
    `(() => {
      const btn = [...document.querySelectorAll('button')].find(
        (b) => !b.closest('.q-rush') && /Start the run|Play Root Rush/i.test(b.textContent || ''),
      );
      btn?.click();
      return btn?.textContent?.trim() || 'skip-home-cta';
    })()`,
  );
  await sleep(500);
  await evaluate(
    cdp,
    `(() => {
      const btn = [...document.querySelectorAll('.q-rush button')].find((b) =>
        /Start (the )?run|Start round|Play again/i.test(b.textContent || ''),
      );
      if (!btn) throw new Error('overlay start missing');
      btn.click();
      return true;
    })()`,
  );
  await sleep(1100);
  const st = await state(cdp);
  if (st.phase !== 'play' || !st.prompt) throw new Error(`not in play: ${JSON.stringify(st)}`);
  return st;
}

async function answerWrong(cdp) {
  const snap0 = await state(cdp);
  if (snap0.bad) return snap0;
  for (let tryIdx = 0; tryIdx < 4; tryIdx++) {
    await evaluate(
      cdp,
      `(() => {
        const open = [...document.querySelectorAll('.q-opt')].filter((o) => !o.classList.contains('done'));
        if (!open.length) throw new Error('no open options');
        open[0].click();
        return true;
      })()`,
    );
    await sleep(450);
    const snap = await state(cdp);
    if (snap.bad) return snap;
    if (snap.good) throw new Error('accidental correct on Q1');
    await evaluate(
      cdp,
      `(() => {
        const retry = [...document.querySelectorAll('.q-play button')].find(
          (b) => b.classList.contains('q-next') && /Try again/i.test(b.textContent || ''),
        );
        if (!retry) throw new Error('Try again missing after miss');
        retry.click();
        return true;
      })()`,
    );
    await sleep(350);
  }
  throw new Error('could not land wrong answer');
}

async function pickCorrectAfterMiss(cdp) {
  const lbl = await evaluate(
    cdp,
    `(() => {
      const t = document.querySelector('.q-opt.correct .q-lbl')?.textContent?.trim();
      if (!t) throw new Error('correct label missing');
      return t;
    })()`,
  );
  await evaluate(
    cdp,
    `(() => {
      [...document.querySelectorAll('.q-play button')]
        .find((b) => b.classList.contains('q-next') && /Try again/i.test(b.textContent || ''))
        ?.click();
    })()`,
  );
  await sleep(500);
  await evaluate(
    cdp,
    `(() => {
      const btn = [...document.querySelectorAll('.q-opt')].find(
        (o) => o.querySelector('.q-lbl')?.textContent?.trim() === ${JSON.stringify(lbl)},
      );
      if (!btn) throw new Error('correct option missing');
      btn.click();
    })()`,
  );
  await sleep(450);
  const snap = await state(cdp);
  if (!snap.good) throw new Error(`correct miss retry failed: ${JSON.stringify(snap)}`);
  return snap;
}

async function answerAnyCorrect(cdp) {
  for (let i = 0; i < 5; i++) {
    await evaluate(
      cdp,
      `(() => {
        const open = [...document.querySelectorAll('.q-opt')].filter((o) => !o.classList.contains('done'));
        if (!open.length) return 'none';
        open[0].click();
        return 'ok';
      })()`,
    );
    await sleep(450);
    const snap = await state(cdp);
    if (snap.good) return snap;
    if (snap.bad) return pickCorrectAfterMiss(cdp);
    if (i === 4) throw new Error('could not answer question');
  }
  throw new Error('could not answer question');
}

async function answerCorrectOnCurrent(cdp) {
  let snap = await state(cdp);
  if (snap.good) return snap;
  for (let tryIdx = 0; tryIdx < 8; tryIdx++) {
    const action = await evaluate(
      cdp,
      `(() => {
        const opts = [...document.querySelectorAll('.q-opt')];
        const open = opts.filter((o) => !o.classList.contains('done'));
        if (!open.length) {
          const retry = [...document.querySelectorAll('.q-play button')].find(
            (b) => b.classList.contains('q-next') && /Try again/i.test(b.textContent || ''),
          );
          retry?.click();
          return 'retry-reset';
        }
        const prefer = open.find((o) => o.classList.contains('correct')) ?? open[0];
        prefer.click();
        return 'picked';
      })()`,
    );
    await sleep(450);
    snap = await state(cdp);
    if (snap.good) return snap;
    if (snap.bad) {
      await evaluate(
        cdp,
        `(() => {
          const retry = [...document.querySelectorAll('.q-play button')].find(
            (b) => b.classList.contains('q-next') && /Try again/i.test(b.textContent || ''),
          );
          retry?.click();
        })()`,
      );
      await sleep(350);
      continue;
    }
    if (action === 'retry-reset') {
      await sleep(300);
      continue;
    }
  }
  throw new Error('could not land correct answer');
}

async function waitForQuestionAdvance(cdp, fromCount) {
  for (let i = 0; i < 120; i++) {
    await sleep(50);
    const st = await state(cdp);
    if (st.phase === 'play' && st.count !== fromCount && !st.bad && !st.good && st.optsOpen >= 4) {
      await sleep(120);
      return st;
    }
  }
  await evaluate(
    cdp,
    `(() => {
      const next = [...document.querySelectorAll('.q-play button')].find(
        (b) => b.classList.contains('q-next') && !/Try again/i.test(b.textContent || ''),
      );
      next?.click();
      return !!next;
    })()`,
  );
  await sleep(400);
  for (let i = 0; i < 40; i++) {
    await sleep(50);
    const st = await state(cdp);
    if (st.phase === 'play' && st.count !== fromCount && !st.bad && !st.good && st.optsOpen >= 4) {
      return st;
    }
  }
  throw new Error(`question did not advance from ${fromCount}`);
}

async function finishRound(cdp) {
  for (let step = 0; step < 120; step++) {
    const st = await state(cdp);
    if (st.phase === 'result') return st;
    if (st.good) {
      await sleep(1800);
      continue;
    }
    if (st.bad) {
      const lbl = await evaluate(
        cdp,
        `document.querySelector('.q-opt.correct .q-lbl')?.textContent?.trim() || ''`,
      );
      await evaluate(
        cdp,
        `(() => {
          [...document.querySelectorAll('.q-play button')]
            .find((b) => b.classList.contains('q-next') && /Try again/i.test(b.textContent || ''))
            ?.click();
        })()`,
      );
      await sleep(450);
      if (lbl) {
        await evaluate(
          cdp,
          `(() => {
            const btn = [...document.querySelectorAll('.q-opt')].find(
              (o) => o.querySelector('.q-lbl')?.textContent?.trim() === ${JSON.stringify(lbl)},
            );
            btn?.click();
          })()`,
        );
        await sleep(400);
      }
      continue;
    }
    if (st.optsOpen > 0) {
      await answerAnyCorrect(cdp);
      await sleep(400);
      continue;
    }
    await sleep(250);
  }
  const end = await state(cdp);
  if (end.phase !== 'result') throw new Error(`round did not finish: ${JSON.stringify(end)}`);
  return end;
}

async function main() {
  const labels = [];
  const userData = mkdtempSync(resolve(tmpdir(), 'ww-capture-'));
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
      `--user-data-dir=${userData}`,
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
  await sleep(3500);
  await passGateIfNeeded(cdp);
  await sleep(400);

  let q1;
  let wrongSt;
  for (let attempt = 0; attempt < 6; attempt++) {
    if (attempt > 0) {
      await cdp.send('Page.reload', { ignoreCache: true });
      await sleep(2500);
      await passGateIfNeeded(cdp);
      await sleep(400);
    }
    q1 = await openRushPlay(cdp);
    try {
      wrongSt = await answerWrong(cdp);
      break;
    } catch {
      if (attempt === 5) throw new Error('could not capture wrong answer after retries');
    }
  }
  const anchor = q1.prompt;
  if (!wrongSt.bad || wrongSt.good) throw new Error(`wrong capture state: ${JSON.stringify(wrongSt)}`);
  labels.push(await shot(cdp, `${prefix}_rush_wrong_phone`, 390, { moment: 'wrong-answer', anchor }));
  labels.push(await shot(cdp, `${prefix}_rush_wrong_tablet`, 834, { moment: 'wrong-answer', anchor }));

  const correctSt = await pickCorrectAfterMiss(cdp);
  if (!correctSt.good || correctSt.prompt !== anchor) {
    throw new Error(`correct capture state: ${JSON.stringify(correctSt)} expected prompt ${anchor}`);
  }
  const correctMeta = { moment: 'correct-answer-same-q', anchor };
  labels.push(await shot(cdp, `${prefix}_rush_correct_phone`, 390, correctMeta));
  try {
    labels.push(await shot(cdp, `${prefix}_rush_correct_tablet`, 834, correctMeta));
  } catch (err) {
    console.warn(
      String(err instanceof Error ? err.message : err),
      '— correct tablet skipped (auto-advance); phone capture is canonical for this moment.',
    );
  }

  const fromCount = correctSt.count;
  const transitionSt = await waitForQuestionAdvance(cdp, fromCount);
  labels.push(
    await shot(cdp, `${prefix}_rush_transition_phone`, 390, {
      moment: 'next-question-entrance',
      from: fromCount,
      to: transitionSt.count,
      anchor: transitionSt.prompt,
    }),
  );

  const resultSt = await finishRound(cdp);
  if (!resultSt.stars && !resultSt.grade) throw new Error(`bad result state: ${JSON.stringify(resultSt)}`);
  await sleep(400);
  labels.push(await shot(cdp, `${prefix}_rush_result_phone`, 390, { moment: 'end-of-round-result', ...resultSt }));
  labels.push(await shot(cdp, `${prefix}_rush_result_tablet`, 834, { moment: 'end-of-round-result', ...resultSt }));

  writeFileSync(`${outDir}/${prefix}_capture_labels.json`, JSON.stringify(labels, null, 2));

  cdp.close();
  try {
    process.kill(-chrome.pid, 'SIGKILL');
  } catch {
    chrome.kill('SIGKILL');
  }
  rmSync(userData, { recursive: true, force: true });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});