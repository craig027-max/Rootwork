/* Nod (knot) — a ~7s story scene: a loose rope lies across the dark, one end swings up and loops
   over, threads through, and both ends pull until it cinches into a fat round lump, shedding
   separate fibers; then three pictograms (node, nodule, nodal) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    const pts: [number, number][] = [[-0.45, -0.3], [0.4, -0.35], [0.0, 0.05], [-0.35, 0.4], [0.45, 0.35]];
    x.strokeStyle = 'rgba(140,200,250,0.7)';
    x.lineWidth = R * 0.05;
    x.beginPath();
    for (const [a, b] of pts) {
      x.moveTo(0, R * 0.05);
      x.lineTo(a * R, b * R);
    }
    x.stroke();
    for (const [a, b] of pts) disc(x, a * R, b * R, R * 0.1, 'rgb(140,200,250)');
    disc(x, 0, R * 0.05, R * 0.15, 'rgb(250,200,80)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,160,110)';
    x.lineWidth = R * 0.12;
    x.beginPath();
    x.moveTo(-R * 0.55, R * 0.1);
    x.lineTo(R * 0.55, R * 0.1);
    x.stroke();
    disc(x, R * 0.05, R * 0.02, R * 0.2, 'rgb(220,180,130)');
  } else {
    x.strokeStyle = 'rgb(200,170,250)';
    x.lineWidth = R * 0.06;
    x.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      x.moveTo(0, 0);
      x.lineTo(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5);
    }
    x.stroke();
    disc(x, 0, 0, R * 0.2, 'rgb(200,170,250)');
  }
}

const LABELS = ['Node', 'Nodule', 'Nodal'];

export const nod: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,14,12)';
  x.fillRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.66;
  const pull = smooth((tt - 2.0) / 0.8);
  const loop = smooth((tt - 0.6) / 1.2);
  const lw = Math.max(4, H * 0.06);
  const spread = lerp(W * 0.38, W * 0.44, pull);
  x.strokeStyle = 'rgb(220,180,120)';
  x.lineWidth = lw;
  x.lineCap = 'round';
  // left and right ends
  x.beginPath();
  x.moveTo(cx - spread, cy + H * 0.1);
  x.quadraticCurveTo(cx - W * 0.15, cy + H * 0.12, cx - lw, cy);
  x.moveTo(cx + lw, cy);
  x.quadraticCurveTo(cx + W * 0.15, cy - H * 0.12 * (1 - loop), cx + spread, cy + H * 0.1 - loop * H * 0.04);
  x.stroke();
  // the loop over the middle, shrinking to a lump as it pulls
  const lr = lerp(H * 0.2, H * 0.06, pull) * loop;
  if (loop > 0.01) {
    x.beginPath();
    x.arc(cx, cy - lr * 0.4, lr, Math.PI * 0.1, Math.PI * (0.1 + 1.9 * loop));
    x.stroke();
  }
  if (pull > 0.5) disc(x, cx, cy - lr * 0.2, lerp(lw * 0.5, lw * 1.3, pull), 'rgb(200,160,100)');
  x.lineCap = 'butt';
  // fibers shed as it cinches: separate dots
  const u = (tt - 2.2) / 1.2;
  if (u > 0 && u < 1) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + rnd(i, 1) * 0.4;
      const r = H * (0.08 + u * (0.2 + rnd(i, 2) * 0.12));
      disc(x, cx + Math.cos(a) * r * 1.4, cy + Math.sin(a) * r + u * u * H * 0.15, dot(S), 'rgba(235,205,150,' + (1 - u).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
