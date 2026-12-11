/* Tend (stretch) — a ~7s story scene: a round furry ball naps on a rug in a sunbeam with separate dust-mote dots drifting; it wakes, and a cat unrolls into a long, long stretch, front paws reaching forward and tail up; then three pictograms (Extend, Tension, Attend) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(180,230,110)';
    x.fillRect(-R * 0.14, -R * 0.1, R * 0.28, R * 0.2);
    line(x, [-R * 0.2, 0, -R * 0.45, 0], 'rgb(230,235,245)', Math.max(1.6, R * 0.07));
    line(x, [R * 0.2, 0, R * 0.45, 0], 'rgb(230,235,245)', Math.max(1.6, R * 0.07));
    line(x, [-R * 0.34, -R * 0.1, -R * 0.45, 0, -R * 0.34, R * 0.1], 'rgb(230,235,245)', Math.max(1.6, R * 0.07));
    line(x, [R * 0.34, -R * 0.1, R * 0.45, 0, R * 0.34, R * 0.1], 'rgb(230,235,245)', Math.max(1.6, R * 0.07));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(150,110,80)';
    x.fillRect(-R * 0.46, -R * 0.3, R * 0.1, R * 0.6);
    x.fillRect(R * 0.36, -R * 0.3, R * 0.1, R * 0.6);
    line(x, [-R * 0.36, -R * 0.1, R * 0.36, -R * 0.1], 'rgb(240,200,120)', Math.max(1.6, R * 0.07));
  } else {
    disc(x, 0, -R * 0.05, R * 0.16, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(90,160,240)';
    x.fillRect(-R * 0.18, R * 0.12, R * 0.36, R * 0.3);
    line(x, [R * 0.16, R * 0.16, R * 0.32, -R * 0.4], 'rgb(240,200,160)', Math.max(1.6, R * 0.08));
  }
}

const LABELS = ['Extend', 'Tension', 'Attend'];

export const tend: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(32,26,22)';
  x.fillRect(0, 0, W, H);

  // window light falling on the rug
  x.fillStyle = 'rgba(250,220,150,0.12)';
  x.beginPath();
  x.moveTo(W * 0.62, 0);
  x.lineTo(W * 0.8, 0);
  x.lineTo(W * 0.7, H);
  x.lineTo(W * 0.3, H);
  x.closePath();
  x.fill();
  ell(x, W * 0.5, H * 0.9, W * 0.32, H * 0.07, 'rgb(170,60,70)');
  for (let i = 0; i < 28; i++) {
    const ph = ((still ? 0.4 : tt * 0.06) + rnd(i, 1)) % 1;
    const mx = W * (0.36 + 0.36 * rnd(i, 2)) + Math.sin(tt * 0.8 + i) * W * 0.01;
    const my = H * (0.36 + 0.5 * ph);
    disc(x, mx, my, dot(S), 'rgba(255,240,200,' + (0.35 + 0.4 * rnd(i, 3)).toFixed(3) + ')');
  }
  const s = smooth((tt - 1.2) / 1.4);
  const cx = W * 0.5;
  const base = H * 0.86;
  const rx = lerp(W * 0.09, W * 0.2, s);
  const ry = lerp(H * 0.11, H * 0.065, s);
  const by = base - ry;
  const col = 'rgb(240,150,60)';
  // tail curls round when asleep, stands up when stretching
  if (s < 0.5) line(x, [cx + rx * 0.6, base - ry * 0.2, cx + rx * 0.2, base + H * 0.01, cx - rx * 0.4, base], col, Math.max(2, H * 0.03));
  else line(x, [cx + rx * 0.9, by, cx + rx * 1.1, by - H * 0.12 * s, cx + rx * 1.2, by - H * 0.2 * s], col, Math.max(2, H * 0.03));
  // front paws reach forward
  if (s > 0) {
    line(x, [cx - rx * 0.6, base - ry * 0.3, cx - rx * 0.6 - W * 0.08 * s, base], col, Math.max(2, H * 0.035));
    line(x, [cx + rx * 0.7, base - ry * 0.3, cx + rx * 0.8, base], col, Math.max(2, H * 0.035));
  }
  ell(x, cx, by, rx, ry, col);
  for (let i = 0; i < 3; i++) x.fillRect(cx - rx * 0.3 + i * rx * 0.3, by - ry * 0.9, rx * 0.08, ry * 0.5);
  const hx = cx - rx - H * 0.02 * s;
  const hy = by - ry * 0.4 - H * 0.05 * s;
  if (s > 0.05) {
    disc(x, hx, hy, H * 0.075, col);
    x.fillStyle = col;
    x.beginPath();
    x.moveTo(hx - H * 0.07, hy - H * 0.02);
    x.lineTo(hx - H * 0.05, hy - H * 0.12);
    x.lineTo(hx - H * 0.01, hy - H * 0.06);
    x.moveTo(hx + H * 0.07, hy - H * 0.02);
    x.lineTo(hx + H * 0.05, hy - H * 0.12);
    x.lineTo(hx + H * 0.01, hy - H * 0.06);
    x.fill();
    const eye = tt > 2.6 ? 'rgb(40,60,30)' : 'rgb(120,70,30)';
    disc(x, hx - H * 0.025, hy - H * 0.01, H * 0.012, eye);
    disc(x, hx + H * 0.025, hy - H * 0.01, H * 0.012, eye);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
