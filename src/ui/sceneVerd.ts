/* Verd (green / lush) — a ~7s story scene: a bare grey boulder sits on a grey forest floor in the gloom; tiny green specks appear on it, moss creeps and spreads until the whole rock is a soft lush green cushion, ferns uncurl beside it and tiny mushrooms pop up as separate spore dots float; then three pictograms (Verdant, Verdure, Verdigris) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (let i = 0; i < 3; i++) {
      x.fillStyle = 'rgb(90,190,90)';
      x.beginPath();
      x.moveTo(-R * 0.24 + i * R * 0.24, R * 0.26);
      x.lineTo(-R * 0.34 + i * R * 0.24, R * 0.26);
      x.lineTo(-R * 0.24 + i * R * 0.24 - R * 0.05, -R * 0.24 + (i % 2) * R * 0.1);
      x.closePath();
      x.fill();
    }
  } else if (kind === 1) {
    ell(x, 0, 0, R * 0.3, R * 0.16, 'rgb(110,200,110)');
    line(x, [-R * 0.26, 0, R * 0.26, 0], 'rgb(60,140,70)', Math.max(1, R * 0.04));
  } else {
    x.fillStyle = 'rgb(90,190,170)';
    x.beginPath();
    x.arc(0, R * 0.1, R * 0.26, Math.PI, 0);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(200,140,80)';
    x.fillRect(-R * 0.3, R * 0.1, R * 0.6, R * 0.12);
  }
}

const LABELS = ['Verdant', 'Verdure', 'Verdigris'];

export const verd: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(26, 24, smooth((tt - 1) / 3))) + ',' + Math.round(lerp(28, 44, smooth((tt - 1) / 3))) + ',' + Math.round(lerp(32, 34, smooth((tt - 1) / 3))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,65,60)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const cx = W * 0.5;
  const cy = H * 0.72;
  const grow = smooth((tt - 0.8) / 2.6);
  // boulder
  ell(x, cx, cy, H * 0.32, H * 0.17, 'rgb(130,130,135)');
  // moss patches spreading from a few seeds
  for (let i = 0; i < 26; i++) {
    const a = rnd(i, 1) * TAU;
    const r = Math.sqrt(rnd(i, 2));
    const start = rnd(i, 3) * 0.6;
    const k = Math.max(0, Math.min(1, (grow - start) / 0.4));
    if (k <= 0) continue;
    const px = cx + Math.cos(a) * H * 0.26 * r;
    const py = cy - H * 0.02 + Math.sin(a) * H * 0.13 * r;
    ell(x, px, py, H * 0.09 * k, H * 0.06 * k, i % 3 === 0 ? 'rgb(110,190,80)' : 'rgb(80,160,70)');
  }
  // ferns uncurling beside the rock
  for (const [fx, s] of [[W * 0.28, -1], [W * 0.72, 1]] as const) {
    const u = smooth((tt - 1.6) / 1.6);
    const pts: number[] = [];
    for (let i = 0; i <= 10; i++) {
      const v = i / 10;
      const curl = (1 - u) * v * 4;
      pts.push(fx + s * Math.sin(curl) * H * 0.06 + s * v * W * 0.04 * u, H * 0.86 - v * H * 0.3 * (0.4 + 0.6 * u) + (1 - Math.cos(curl)) * H * 0.04);
    }
    line(x, pts, 'rgb(90,170,80)', Math.max(2, H * 0.02));
    if (u > 0.5) for (let i = 2; i < 10; i += 2) {
      const px = pts[i * 2] ?? fx;
      const py = pts[i * 2 + 1] ?? H * 0.8;
      line(x, [px, py, px - W * 0.03, py - H * 0.02], 'rgb(90,170,80)', Math.max(1.5, H * 0.015));
      line(x, [px, py, px + W * 0.03, py - H * 0.02], 'rgb(90,170,80)', Math.max(1.5, H * 0.015));
    }
  }
  // tiny mushrooms pop up
  const pop = smooth((tt - 2.8) / 0.5);
  if (pop > 0) for (let i = 0; i < 3; i++) {
    const mx = W * (0.36 + i * 0.13);
    line(x, [mx, H * 0.86, mx, H * 0.86 - H * 0.05 * pop], 'rgb(240,230,210)', Math.max(1.5, H * 0.015));
    x.fillStyle = 'rgb(230,90,70)';
    x.beginPath();
    x.arc(mx, H * 0.86 - H * 0.05 * pop, H * 0.025 * pop, Math.PI, 0);
    x.fill();
  }
  // floating spores, separate dots
  for (let i = 0; i < 16; i++) {
    const k = (tt * 0.25 + rnd(i, 4)) % 1;
    disc(x, W * (0.1 + 0.8 * rnd(i, 5)) + Math.sin(k * 6 + i) * W * 0.02, H * 0.85 - k * H * 0.4, dot(S), 'rgba(200,240,160,' + ((1 - k) * (0.3 + 0.6 * grow)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
