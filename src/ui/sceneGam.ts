/* Gam (marriage) — a ~7s story scene: two little birds sit apart on two far branches in the dusk, and something glints between them; they flutter together onto one branch, twigs fly in and they build a cosy nest side by side while separate petal dots drift down; then three pictograms (Monogamy, Polygamy, Bigamy) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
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

function bird(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string, dir: number, flap: number): void {
  ell(x, cx, cy, r * 1.2, r, c);
  disc(x, cx + dir * r * 0.9, cy - r * 0.6, r * 0.6, c);
  disc(x, cx + dir * r * 1.1, cy - r * 0.7, r * 0.12, 'rgb(20,20,30)');
  x.fillStyle = 'rgb(250,180,60)';
  x.beginPath();
  x.moveTo(cx + dir * r * 1.4, cy - r * 0.7);
  x.lineTo(cx + dir * r * 1.9, cy - r * 0.55);
  x.lineTo(cx + dir * r * 1.4, cy - r * 0.45);
  x.closePath();
  x.fill();
  ell(x, cx - dir * r * 0.2, cy - flap * r * 0.6, r * 0.7, r * 0.35, 'rgba(255,255,255,0.35)');
}

function rings(x: CanvasRenderingContext2D, n: number, R: number): void {
  x.lineWidth = Math.max(1.5, R * 0.07);
  for (let i = 0; i < n; i++) {
    x.strokeStyle = i % 2 ? 'rgb(220,225,240)' : 'rgb(250,200,60)';
    x.beginPath();
    x.arc((i - (n - 1) / 2) * R * 0.2, 0, R * 0.16, 0, TAU);
    x.stroke();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  rings(x, kind === 0 ? 2 : kind === 1 ? 4 : 3, R);
}

const LABELS = ['Monogamy', 'Polygamy', 'Bigamy'];

export const gam: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(40,28,50)';
  x.fillRect(0, 0, W, H);

  // two branches
  line(x, [0, H * 0.7, W * 0.3, H * 0.66], 'rgb(110,75,50)', Math.max(3, H * 0.04));
  line(x, [W, H * 0.7, W * 0.7, H * 0.66], 'rgb(110,75,50)', Math.max(3, H * 0.04));
  line(x, [W * 0.38, H * 0.9, W * 0.5, H * 0.78, W * 0.62, H * 0.9], 'rgb(110,75,50)', Math.max(3, H * 0.04));
  const come = smooth((tt - 1.0) / 1.0);
  const flap = come > 0 && come < 1 ? Math.sin(tt * 30) : 0;
  const hop = Math.sin(Math.PI * come) * H * 0.2;
  // the nest builds up
  const nest = smooth((tt - 2.1) / 1.4);
  ell(x, W * 0.5, H * 0.8, W * 0.1 * nest, H * 0.06 * nest, 'rgb(150,105,60)');
  for (let i = 0; i < 6; i++) if (nest > i / 6) line(x, [W * (0.42 + i * 0.03), H * (0.78 + (i % 2) * 0.03), W * (0.46 + i * 0.03), H * (0.82 - (i % 2) * 0.03)], 'rgb(190,140,80)', Math.max(1.5, H * 0.015));
  const by = lerp(H * 0.6, H * 0.71, come) - hop;
  bird(x, lerp(W * 0.18, W * 0.45, come), by, H * 0.06, 'rgb(240,120,140)', 1, flap);
  bird(x, lerp(W * 0.82, W * 0.55, come), by, H * 0.06, 'rgb(110,170,240)', -1, flap);
  if (tt < 1.0) disc(x, W * 0.5, H * 0.6, H * 0.015, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // twigs fly in
  if (tt > 2.0 && tt < 3.4) {
    for (let i = 0; i < 4; i++) {
      const k = (tt - 2.0 - i * 0.25) / 0.6;
      if (k < 0 || k > 1) continue;
      const sx = i % 2 ? W * 0.95 : W * 0.05;
      line(x, [lerp(sx, W * 0.5, k), lerp(H * 0.5, H * 0.78, k), lerp(sx, W * 0.5, k) + W * 0.03, lerp(H * 0.5, H * 0.78, k) + H * 0.01], 'rgb(190,140,80)', Math.max(1.5, H * 0.015));
    }
  }
  // separate petal dots drift down
  if (tt > 1.6 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.6) * 0.6 + rnd(i, 1)) % 1;
      disc(x, W * (0.15 + 0.7 * rnd(i, 2)) + Math.sin(k * 7 + i) * W * 0.03, H * (0.42 + 0.46 * k), dot(S), 'rgba(255,170,200,' + (1 - k * 0.7).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
