/* Tex (weave) — a ~7s story scene: a frame of upright threads waits in the dark, then a little
   shuttle zips back and forth, laying colored rows over and under one by one until a patterned
   cloth grows, with separate wisps of fluff; then three pictograms (textile, texture, context)
   snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, p0, p1, rr, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (let k = 0; k < 3; k++) {
      x.fillStyle = 'rgb(' + ['240,120,140', '120,190,240', '250,210,100'][k] + ')';
      rr(x, -R * 0.5, -R * 0.4 + k * R * 0.28, R * 1.0, R * 0.24, R * 0.06);
      x.fill();
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,160,110)';
    rr(x, -R * 0.5, -R * 0.45, R * 1.0, R * 0.9, R * 0.1);
    x.fill();
    for (let k = 0; k < 9; k++) disc(x, -R * 0.3 + (k % 3) * R * 0.3, -R * 0.25 + Math.floor(k / 3) * R * 0.25, R * 0.08, 'rgb(150,110,70)');
  } else {
    x.fillStyle = 'rgb(140,210,150)';
    x.fillRect(-R * 0.4, -R * 0.4, R * 0.8, R * 0.8);
    disc(x, R * 0.4, 0, R * 0.15, 'rgb(140,210,150)');
    disc(x, 0, -R * 0.4, R * 0.15, 'rgb(140,210,150)');
    disc(x, -R * 0.4, 0, R * 0.15, 'rgb(14,14,20)');
  }
}

const LABELS = ['Textile', 'Texture', 'Context'];
export const tex: SceneFn = (x, W, H, t, pal, opts) => {
  const tt = opts?.still === true ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const c0 = p0(pal);
  const c1 = p1(pal);
  const rowCols = [c0, c1, c0, c1, c0];
  x.fillStyle = 'rgba(7,6,15,0.93)';
  x.fillRect(0, 0, W, H);
  const fx0 = W * 0.28;
  const fx1 = W * 0.72;
  const top = H * 0.36;
  const bot = H * 0.95;
  const nW = 12;
  x.fillStyle = 'rgb(90,58,38)';
  x.fillRect(fx0 - 18, top - 8, 10, bot - top + 14);
  x.fillRect(fx1 + 8, top - 8, 10, bot - top + 14);
  x.fillStyle = 'rgb(120,85,55)';
  x.fillRect(fx0 - 6, top - 6, fx1 - fx0 + 12, 6);
  x.fillRect(fx0 - 6, bot, fx1 - fx0 + 12, 5);
  for (let k = 0; k < nW; k++) {
    x.fillStyle = 'rgba(230,225,210,0.6)';
    x.fillRect(fx0 + ((k + 0.5) / nW) * (fx1 - fx0) - 1, top, 2, bot - top);
  }
  // rows woven bottom-up, over-under
  const rows = 9;
  const rh = (bot - top) / rows;
  const prog = Math.max(0, Math.min(rows, (tt - 0.6) / 0.35));
  const done = Math.floor(prog);
  for (let r = 0; r < Math.min(rows, Math.ceil(prog)); r++) {
    const frac = r < done ? 1 : prog - done;
    const ry = bot - (r + 1) * rh;
    const ltr = r % 2 === 0;
    for (let k = 0; k < nW; k++) {
      const kk = ltr ? k : nW - 1 - k;
      if (k / nW > frac) break;
      if ((kk + r) % 2 === 0) {
        x.fillStyle = 'rgb(' + (rowCols[r % rowCols.length] ?? c0) + ')';
        x.fillRect(fx0 + (kk / nW) * (fx1 - fx0), ry + 1, (fx1 - fx0) / nW + 0.5, rh - 2);
      } else {
        x.fillStyle = 'rgba(' + (rowCols[r % rowCols.length] ?? c0) + ',0.55)';
        x.fillRect(fx0 + (kk / nW) * (fx1 - fx0), ry + rh * 0.3, (fx1 - fx0) / nW + 0.5, rh * 0.4);
      }
    }
    if (r === done && r < rows) {
      const sx = fx0 + (ltr ? frac : 1 - frac) * (fx1 - fx0);
      x.fillStyle = 'rgb(200,150,90)';
      x.beginPath();
      x.ellipse(sx, ry + rh / 2, H * 0.06, H * 0.025, 0, 0, TAU);
      x.fill();
    }
  }
  if (done >= rows - 1) {
    const drape = smooth((tt - 2.8) / 0.6);
    if (drape > 0) {
      x.fillStyle = `rgba(${c1},${(0.85 * drape).toFixed(3)})`;
      x.beginPath();
      x.moveTo(fx0, bot);
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        const xk = fx0 + u * (fx1 - fx0);
        const yk = bot + H * 0.02 + Math.sin(u * Math.PI) * H * 0.08 * drape;
        if (k === 0) x.moveTo(xk, yk);
        else x.lineTo(xk, yk);
      }
      x.lineTo(fx1, bot);
      x.closePath();
      x.fill();
      for (let k = 0; k < 9; k++) {
        const xk = fx0 + (k / 8) * (fx1 - fx0);
        x.strokeStyle = `rgba(${c0},${(0.7 * drape).toFixed(3)})`;
        x.lineWidth = 1.5;
        x.beginPath();
        x.moveTo(xk, bot);
        x.lineTo(xk, bot + H * 0.055 * drape);
        x.stroke();
      }
    }
  }
  // fluff wisps: separate dots drifting off the cloth
  for (let i = 0; i < 14; i++) {
    const st = 0.8 + rnd(i, 1) * 2.8;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    const side = i % 2 ? fx1 + 6 : fx0 - 6;
    disc(x, side + (i % 2 ? 1 : -1) * u * W * 0.12, bot - rnd(i, 2) * (bot - top) - u * H * 0.1, dot(S), 'rgba(' + (rowCols[i % rowCols.length] ?? c0) + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, opts?.still === true);
};
