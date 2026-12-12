/* Cis (cut) — a ~7s story scene: a big red ribbon is stretched between two posts; a pair of scissors glides in, snips it in the middle, and the two ends drop away while separate confetti dots burst up; then three pictograms (Incision, Precise, Pesticide) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    line(x, [-R * 0.4, 0, R * 0.4, 0], 'rgb(240,120,120)', Math.max(1.6, R * 0.07));
    for (let i = -2; i <= 2; i++) line(x, [i * R * 0.15, -R * 0.12, i * R * 0.15, R * 0.12], 'rgb(230,235,245)', Math.max(1, R * 0.04));
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(230,235,245)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.beginPath();
    x.arc(0, 0, R * 0.32, 0, TAU);
    x.stroke();
    line(x, [-R * 0.45, 0, R * 0.45, 0], 'rgb(230,235,245)', Math.max(1.2, R * 0.05));
    line(x, [0, -R * 0.45, 0, R * 0.45], 'rgb(230,235,245)', Math.max(1.2, R * 0.05));
    disc(x, 0, 0, R * 0.08, 'rgb(240,90,90)');
  } else {
    ell(x, 0, 0, R * 0.22, R * 0.3, 'rgb(90,160,90)');
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) line(x, [s * R * 0.2, k * R * 0.15, s * R * 0.38, k * R * 0.2], 'rgb(90,160,90)', Math.max(1, R * 0.04));
    line(x, [-R * 0.38, -R * 0.38, R * 0.38, R * 0.38], 'rgb(240,90,90)', Math.max(1.6, R * 0.08));
  }
}

const LABELS = ['Incision', 'Precise', 'Pesticide'];

export const cis: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,22,34)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,60,80)';
  x.fillRect(0, H * 0.92, W, H * 0.08);
  x.fillStyle = 'rgb(200,170,120)';
  x.fillRect(W * 0.16, H * 0.5, W * 0.025, H * 0.42);
  x.fillRect(W * 0.815, H * 0.5, W * 0.025, H * 0.42);
  const ry = H * 0.6;
  const snip = 2.0;
  const drop = smooth((tt - snip) / 0.7);
  const red = 'rgb(220,50,60)';
  const rw = Math.max(3, H * 0.05);
  if (tt < snip) line(x, [W * 0.18, ry, W * 0.5, ry + H * 0.03, W * 0.82, ry], red, rw);
  else {
    line(x, [W * 0.18, ry, lerp(W * 0.48, W * 0.2, drop), lerp(ry + H * 0.03, H * 0.88, drop)], red, rw);
    line(x, [W * 0.82, ry, lerp(W * 0.52, W * 0.8, drop), lerp(ry + H * 0.03, H * 0.88, drop)], red, rw);
  }
  if (tt < snip) disc(x, W * 0.5, ry - H * 0.02, H * 0.05, 'rgb(240,80,90)');
  // scissors glide in and close
  const sx = lerp(W * 1.0, W * 0.5, smooth((tt - 0.6) / 1.0));
  const sy = ry + H * 0.02;
  const close = tt < 1.6 ? 0.45 : tt < snip ? 0.45 * (1 - smooth((tt - 1.6) / 0.4)) : 0.05;
  const away = smooth((tt - 2.6) / 0.8);
  const ax = sx + away * W * 0.6;
  for (const s of [-1, 1]) {
    const a = s * close;
    line(x, [ax, sy, ax - Math.cos(a) * W * 0.09, sy - Math.sin(a) * W * 0.09], 'rgb(210,215,230)', Math.max(2, H * 0.025));
    x.strokeStyle = 'rgb(240,170,60)';
    x.lineWidth = Math.max(2, H * 0.025);
    x.beginPath();
    x.arc(ax + Math.cos(a) * W * 0.03, sy + Math.sin(a) * W * 0.03, H * 0.04, 0, TAU);
    x.stroke();
  }
  // confetti burst as separate dots
  const cols = ['250,200,80', '120,200,250', '240,120,180', '140,230,140'];
  for (let i = 0; i < 32; i++) {
    const k = tt - snip - rnd(i, 1) * 0.2;
    if (k < 0 || k > 1.8) continue;
    const a = -Math.PI * (0.15 + 0.7 * rnd(i, 2));
    const v = W * (0.12 + 0.15 * rnd(i, 3));
    disc(x, W * 0.5 + Math.cos(a) * v * k, Math.max(H * 0.36, ry + Math.sin(a) * v * k + k * k * H * 0.25), dot(S), 'rgba(' + (cols[i % 4] ?? '250,200,80') + ',' + (1 - k / 1.8).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
