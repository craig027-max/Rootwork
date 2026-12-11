/* Frater (brother) — a ~7s story scene: two matching shirts glow in the dark, a big and a little
   figure in the same stripes run toward each other and high-five with a burst of separate
   sparks; then three pictograms (fraternal, fraternity, fraternize) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, py: number, s: number, arm: number): void {
  disc(x, px, py - s * 0.55, s * 0.24, 'rgb(240,190,150)');
  x.fillStyle = 'rgb(250,150,60)';
  rr(x, px - s * 0.27, py - s * 0.28, s * 0.54, s * 0.56, s * 0.16);
  x.fill();
  x.fillStyle = 'rgb(255,240,220)';
  x.fillRect(px - s * 0.27, py - s * 0.12, s * 0.54, s * 0.07);
  x.fillRect(px - s * 0.27, py + s * 0.04, s * 0.54, s * 0.07);
  if (arm !== 0) {
    x.strokeStyle = 'rgb(240,190,150)';
    x.lineWidth = Math.max(2, s * 0.1);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(px + arm * s * 0.22, py - s * 0.2);
    x.lineTo(px + arm * s * 0.4, py - s * 0.6);
    x.stroke();
    x.lineCap = 'butt';
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    kid(x, -R * 0.3, R * 0.5, R * 0.8, 0);
    kid(x, R * 0.3, R * 0.55, R * 0.62, 0);
  } else if (kind === 1) {
    for (let k = 0; k < 4; k++) kid(x, -R * 0.48 + k * R * 0.32, R * 0.45, R * 0.5, 0);
  } else {
    kid(x, -R * 0.3, R * 0.5, R * 0.7, 1);
    kid(x, R * 0.3, R * 0.5, R * 0.7, -1);
    disc(x, 0, -R * 0.15, R * 0.08, 'rgb(255,230,120)');
  }
}

const LABELS = ['Fraternal', 'Fraternity', 'Fraternize'];

export const frater: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,14,10)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.98;
  const run = smooth((tt - 0.9) / 1.2);
  const ax = lerp(W * 0.12, W * 0.43, run);
  const bx = lerp(W * 0.88, W * 0.57, run);
  const bob = run < 1 ? Math.abs(Math.sin(tt * 10)) * H * 0.03 : 0;
  const five = tt > 2.1;
  if (tt < 0.9) {
    glow(x, W * 0.12, gy - H * 0.3, H * 0.3, '250,150,60', 0.4);
    glow(x, W * 0.88, gy - H * 0.25, H * 0.25, '250,150,60', 0.4);
  }
  kid(x, ax, gy - bob, H * 0.68, five ? 1 : 0);
  kid(x, bx, gy - bob, H * 0.52, five ? -1 : 0);
  // the high-five: a burst of separate sparks
  const u = (tt - 2.1) / 1.3;
  if (u > 0 && u < 1) {
    const cx = W * 0.5;
    const cy = gy - H * 0.68 * 0.6 - H * 0.02;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + rnd(i, 1) * 0.3;
      const r = H * (0.06 + u * (0.25 + rnd(i, 2) * 0.15));
      disc(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, dot(S), 'rgba(255,220,110,' + (1 - u).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
