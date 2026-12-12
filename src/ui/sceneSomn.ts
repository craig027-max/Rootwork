/* Somn (sleep) — a ~7s story scene: a kid lies wide awake in bed under a dark window, tossing and turning; fluffy sheep hop one by one over a little fence, the kid's eyelids droop and close, and the moon glows as separate dreamy dots drift up; then three pictograms (Insomnia, Somnolent, Somnambulist) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    ell(x, -R * 0.06, R * 0.06, R * 0.24, R * 0.13, 'rgb(240,240,250)');
    disc(x, -R * 0.06, R * 0.06, R * 0.08, 'rgb(90,120,200)');
    disc(x, R * 0.24, -R * 0.22, R * 0.1, 'rgb(250,230,150)');
    disc(x, R * 0.28, -R * 0.25, R * 0.08, 'rgb(40,40,70)');
  } else if (kind === 1) {
    ell(x, 0, 0, R * 0.26, R * 0.13, 'rgb(240,240,250)');
    x.fillStyle = 'rgb(240,200,160)';
    x.fillRect(-R * 0.28, -R * 0.14, R * 0.56, R * 0.12);
    disc(x, 0, R * 0.04, R * 0.07, 'rgb(90,120,200)');
  } else {
    disc(x, -R * 0.06, -R * 0.18, R * 0.1, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(150,170,240)';
    x.fillRect(-R * 0.13, -R * 0.08, R * 0.14, R * 0.28);
    line(x, [-R * 0.02, -R * 0.02, R * 0.26, -R * 0.06], 'rgb(240,200,160)', Math.max(1.5, R * 0.05));
    disc(x, R * 0.26, -R * 0.28, R * 0.07, 'rgb(250,230,150)');
  }
}

const LABELS = ['Insomnia', 'Somnolent', 'Somnambulist'];

export const somn: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,18,40)';
  x.fillRect(0, 0, W, H);

  // window with moon
  x.fillStyle = 'rgb(30,40,80)';
  x.fillRect(W * 0.08, H * 0.42, W * 0.16, H * 0.26);
  const glow = smooth((tt - 2.6) / 0.8);
  disc(x, W * 0.16, H * 0.52, H * (0.05 + 0.02 * glow), 'rgb(250,230,150)');
  // bed with kid
  const bx = W * 0.5;
  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(bx - W * 0.16, H * 0.74, W * 0.32, H * 0.12);
  x.fillRect(bx - W * 0.17, H * 0.6, W * 0.02, H * 0.26);
  const toss = tt < 2.4 ? Math.sin(tt * 4) * H * 0.012 : 0;
  disc(x, bx - W * 0.1, H * 0.69 + toss, H * 0.055, 'rgb(240,200,160)');
  const lid = smooth((tt - 2.2) / 0.8);
  for (const s of [-1, 1]) {
    const ex = bx - W * 0.1 + s * H * 0.02;
    if (lid < 0.9) disc(x, ex, H * 0.68 + toss, H * 0.009 * (1 - lid), 'rgb(30,30,40)');
    else line(x, [ex - H * 0.012, H * 0.68, ex + H * 0.012, H * 0.68], 'rgb(30,30,40)', 1.5);
  }
  x.fillStyle = 'rgb(110,140,230)';
  x.beginPath();
  x.moveTo(bx - W * 0.06, H * 0.76);
  x.lineTo(bx + W * 0.15, H * 0.76);
  x.lineTo(bx + W * 0.15, H * 0.7 + toss);
  x.lineTo(bx - W * 0.06, H * 0.68 + toss);
  x.closePath();
  x.fill();
  // fence and hopping sheep on the right
  const fx = W * 0.82;
  x.fillStyle = 'rgb(200,180,150)';
  x.fillRect(fx - W * 0.03, H * 0.76, W * 0.06, H * 0.02);
  x.fillRect(fx - W * 0.025, H * 0.72, W * 0.01, H * 0.14);
  x.fillRect(fx + W * 0.015, H * 0.72, W * 0.01, H * 0.14);
  x.fillStyle = 'rgb(60,80,60)';
  x.fillRect(W * 0.66, H * 0.86, W * 0.34, H * 0.14);
  for (let i = 0; i < 3; i++) {
    const k = (tt - 0.6 - i * 0.7) / 0.9;
    if (k < 0 || k > 1) continue;
    const sx = lerp(W * 0.7, W * 0.96, k);
    const sy = H * 0.8 - Math.sin(Math.PI * k) * H * 0.18;
    disc(x, sx - H * 0.02, sy, H * 0.035, 'rgb(245,245,245)');
    disc(x, sx + H * 0.02, sy, H * 0.035, 'rgb(245,245,245)');
    disc(x, sx + H * 0.05, sy - H * 0.01, H * 0.02, 'rgb(60,60,70)');
  }
  // separate dreamy dots drift up
  if (tt > 1.0 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.0) * 0.6 + rnd(i, 1)) % 1;
      disc(x, bx - W * 0.1 + (rnd(i, 2) - 0.3) * W * 0.3 + Math.sin(k * 6 + i) * W * 0.02, H * (0.64 - 0.24 * k), dot(S), 'rgba(200,190,255,' + (0.9 * (1 - k)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
