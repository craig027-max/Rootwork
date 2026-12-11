/* Strict (tight) — a ~7s story scene: a loose fan of sticks leans in the dark, a rope loops around
   them, then is hauled taut so the sticks squeeze together into a neat bundle, popping out
   separate wood chips; then three pictograms (restrict, strict, constrict) snap together. No
   words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.5, 'rgb(230,70,80)');
    x.fillStyle = 'rgb(250,250,255)';
    x.fillRect(-R * 0.32, -R * 0.08, R * 0.64, R * 0.16);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,210,90)';
    x.fillRect(-R * 0.6, -R * 0.15, R * 1.2, R * 0.3);
    x.fillStyle = 'rgb(120,90,40)';
    for (let k = 0; k <= 8; k++) x.fillRect(-R * 0.55 + k * R * 0.137, -R * 0.15, R * 0.03, k % 2 ? R * 0.1 : R * 0.16);
  } else {
    x.fillStyle = 'rgb(140,200,250)';
    x.beginPath();
    x.moveTo(-R * 0.4, -R * 0.5);
    x.lineTo(R * 0.4, -R * 0.5);
    x.quadraticCurveTo(0, 0, R * 0.4, R * 0.5);
    x.lineTo(-R * 0.4, R * 0.5);
    x.quadraticCurveTo(0, 0, -R * 0.4, -R * 0.5);
    x.fill();
  }
}

const LABELS = ['Restrict', 'Strict', 'Constrict'];

export const strict: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,12,10)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.95;
  const cx = W * 0.5;
  const pull = smooth((tt - 1.6) / 0.8);
  const n = 7;
  const by = gy - H * 0.3;
  for (let k = 0; k < n; k++) {
    const off = (k - (n - 1) / 2);
    const spread = lerp(H * 0.07, H * 0.028, pull);
    const tilt = off * lerp(0.12, 0.0, pull);
    const px = cx + off * spread;
    x.save();
    x.translate(px, by);
    x.rotate(tilt);
    x.fillStyle = 'rgb(' + (160 + (k % 3) * 15) + ',' + (110 + (k % 2) * 15) + ',70)';
    x.fillRect(-H * 0.022, -H * 0.3, H * 0.044, H * 0.58);
    x.restore();
  }
  // rope loops on, then hauls tight
  const loop = smooth((tt - 0.8) / 0.6);
  if (loop > 0.01) {
    const rw = lerp(H * 0.32, H * 0.13, pull) * loop;
    x.strokeStyle = 'rgb(230,200,140)';
    x.lineWidth = Math.max(3, H * 0.03);
    x.beginPath();
    x.ellipse(cx, by, rw, H * 0.04, 0, 0, TAU);
    x.stroke();
    x.beginPath();
    x.moveTo(cx + rw, by);
    x.lineTo(lerp(cx + rw + H * 0.1, W * 0.92, pull), by + H * 0.04 - pull * H * 0.08);
    x.stroke();
  }
  // wood chips pop: separate dots
  const u = (tt - 1.9) / 1.0;
  if (u > 0 && u < 1) {
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI * (0.05 + (i / 13) * 0.9) + (rnd(i, 1) - 0.5) * 0.2;
      const r = H * (0.12 + u * (0.25 + rnd(i, 2) * 0.12));
      disc(x, cx + Math.cos(a) * r * 1.3, by + Math.sin(a) * r + u * u * H * 0.3, dot(S), 'rgba(220,170,100,' + (1 - u).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
