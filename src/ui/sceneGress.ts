/* Gress (step) — a ~7s story scene: a kid stands at the edge of a dark stream with a row of stepping stones, the far bank glinting; the kid hops from stone to stone, one step at a time, each landing sending up separate splash dots, and reaches the far side with arms raised; then three pictograms (Progress, Gradual, Digress) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(140,200,250)';
    for (let i = 0; i < 3; i++) x.fillRect(-R * 0.3 + i * R * 0.2, R * 0.24 - (i + 1) * R * 0.14, R * 0.2, (i + 1) * R * 0.14);
    line(x, [-R * 0.2, -R * 0.12, R * 0.22, -R * 0.34], 'rgb(250,200,60)', Math.max(1.5, R * 0.06));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,220,160)';
    x.beginPath();
    x.moveTo(-R * 0.34, R * 0.24);
    x.lineTo(R * 0.34, R * 0.24);
    x.lineTo(R * 0.34, -R * 0.2);
    x.closePath();
    x.fill();
  } else {
    line(x, [-R * 0.34, R * 0.2, 0, 0, R * 0.34, -R * 0.06], 'rgb(220,190,130)', Math.max(2, R * 0.08));
    line(x, [0, 0, R * 0.14, R * 0.3], 'rgb(250,150,110)', Math.max(2, R * 0.08));
  }
}

const LABELS = ['Progress', 'Gradual', 'Digress'];
const STONES = [0.28, 0.42, 0.56, 0.7];

export const gress: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,26,44)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,120,70)';
  x.fillRect(0, H * 0.8, W * 0.16, H * 0.2);
  x.fillRect(W * 0.84, H * 0.8, W * 0.16, H * 0.2);
  x.fillStyle = 'rgb(50,100,170)';
  x.fillRect(W * 0.16, H * 0.82, W * 0.68, H * 0.18);
  for (const s of STONES) ell(x, W * s, H * 0.84, W * 0.045, H * 0.03, 'rgb(140,140,150)');
  // hops: bank → four stones → far bank
  const spots = [0.1, ...STONES, 0.9];
  const hop = Math.min(5, Math.max(0, (tt - 0.8) / 0.55));
  const i0 = Math.min(4, Math.floor(hop));
  const k = Math.min(1, hop - i0);
  const fromX = W * (spots[i0] ?? 0.1);
  const toX = W * (spots[Math.min(5, i0 + 1)] ?? 0.9);
  const kx = hop >= 5 ? W * 0.9 : lerp(fromX, toX, smooth(k));
  const ky = H * 0.8 - Math.sin(Math.PI * k) * H * 0.12 * (hop >= 5 ? 0 : 1);
  const win = smooth((tt - 3.6) / 0.3);
  x.fillStyle = 'rgb(240,120,90)';
  x.fillRect(kx - W * 0.02, ky - H * 0.18, W * 0.04, H * 0.13);
  disc(x, kx, ky - H * 0.22, H * 0.045, 'rgb(240,200,160)');
  line(x, [kx - W * 0.01, ky - H * 0.05, kx - W * 0.015, ky], 'rgb(60,70,100)', Math.max(2, H * 0.022));
  line(x, [kx + W * 0.01, ky - H * 0.05, kx + W * 0.015, ky], 'rgb(60,70,100)', Math.max(2, H * 0.022));
  for (const s of [-1, 1]) line(x, [kx + s * W * 0.02, ky - H * 0.16, kx + s * W * 0.04, ky - H * lerp(0.1, 0.28, win)], 'rgb(240,200,160)', Math.max(2, H * 0.02));
  if (tt < 0.8) disc(x, W * 0.9, H * 0.76, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate splash dots at each landing
  if (tt > 1.2 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const kk = ((tt - 1.2) * 1.8 + rnd(i, 1)) % 1;
      const a = -Math.PI * (0.1 + 0.8 * rnd(i, 2));
      const sx = W * (STONES[i % 4] ?? 0.42);
      disc(x, sx + Math.cos(a) * W * 0.06 * kk, H * 0.84 + Math.sin(a) * H * 0.14 * kk + kk * kk * H * 0.06, dot(S), 'rgba(170,220,255,' + (1 - kk).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
