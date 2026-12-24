/* Cosm (universe · order) — a ~7s story scene: an empty black sky; separate star dots wink on everywhere, then slowly swirl inward into the arms of a spiral galaxy around a glowing core while two little planets circle; then three pictograms (Cosmos, Cosmopolitan, Microcosm) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, p0, p1, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.1, 'rgb(255,240,200)');
    for (let i = 0; i < 14; i++) {
      const a = i * 0.9;
      const d = R * (0.1 + i * 0.022);
      disc(x, Math.cos(a) * d, Math.sin(a) * d * 0.7, R * 0.04, 'rgb(190,170,250)');
    }
  } else if (kind === 1) {
    for (let i = 0; i < 4; i++) {
      x.fillStyle = ['rgb(120,170,240)', 'rgb(240,150,120)', 'rgb(150,210,140)', 'rgb(250,210,90)'][i] ?? 'rgb(120,170,240)';
      const h = R * [0.5, 0.7, 0.4, 0.6][i]!;
      x.fillRect(-R * 0.42 + i * R * 0.22, R * 0.36 - h, R * 0.18, h);
    }
  } else {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.beginPath();
    x.arc(0, 0, R * 0.36, 0, TAU);
    x.stroke();
    disc(x, 0, 0, R * 0.08, 'rgb(250,200,90)');
    disc(x, R * 0.18, -R * 0.1, R * 0.04, 'rgb(120,200,250)');
    disc(x, -R * 0.14, R * 0.14, R * 0.04, 'rgb(240,140,140)');
  }
}

const LABELS = ['Cosmos', 'Cosmopolitan', 'Microcosm'];

export const cosm: SceneFn = (x, W, H, t, pal, opts) => {
  const tt = opts?.still === true ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const c0 = p0(pal);
  const c1 = p1(pal);
  x.fillStyle = 'rgba(7,6,15,0.95)';
  x.fillRect(0, 0, W, H);

  const cx = W * 0.5;
  const cy = H * 0.66;
  const swirl = smooth((tt - 1.4) / 2.2);
  const core = smooth((tt - 2.4) / 0.8);
  if (core > 0) {
    glow(x, cx, cy, H * 0.22 * core, c1, 0.22 * core);
    disc(x, cx, cy, H * 0.14 * core, `rgba(${c1},0.2)`);
    disc(x, cx, cy, H * 0.06 * core, `rgb(${c0})`);
  }
  for (let i = 0; i < 60; i++) {
    const on = smooth((tt - 0.15 - rnd(i, 1) * 0.6) / 0.28);
    if (on <= 0) continue;
    // scattered home spot
    const hx = W * rnd(i, 2);
    const hy = H * (0.38 + 0.6 * rnd(i, 3));
    // spiral spot: two arms
    const arm = i % 2 ? Math.PI : 0;
    const t2 = (i / 60) * 2.6;
    const a = arm + t2 * 2.2 + (opts?.still ? 0 : tt * 0.4 * swirl);
    const d = H * (0.04 + t2 * 0.1);
    const sx = cx + Math.cos(a) * d * 1.8;
    const sy = cy + Math.sin(a) * d * 0.9;
    const px = lerp(hx, sx, swirl);
    const py = Math.max(H * 0.36, lerp(hy, sy, swirl));
    const tw = 0.65 + 0.35 * Math.sin(tt * 4 + i);
    const col = i % 2 ? c1 : c0;
    const sz = dot(S) * (1 + (i % 4 === 0 ? 0.35 : 0));
    disc(x, px, py, sz, `rgba(${col},${(on * tw).toFixed(3)})`);
  }
  const pl = smooth((tt - 2.4) / 0.55);
  if (pl > 0) {
    for (let k = 0; k < 2; k++) {
      const a = tt * (k ? 1.2 : 0.8) + k * 2;
      const r = H * (k ? 0.26 : 0.18);
      const col = k ? c1 : c0;
      disc(x, cx + Math.cos(a) * r * 1.8, cy + Math.sin(a) * r * 0.7, H * 0.035 * pl, `rgb(${col})`);
      glow(x, cx + Math.cos(a) * r * 1.8, cy + Math.sin(a) * r * 0.7, H * 0.08, col, 0.18 * pl);
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, opts?.still === true);
};
