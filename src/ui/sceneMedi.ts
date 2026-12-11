/* Medi (middle) — a ~7s story scene: a plank tips one way, then the other, as a ball rolls back
   and forth along it, until the ball settles at the exact spot over the pivot and the plank
   levels out with separate sparkles; then three pictograms (medium, median, Mediterranean)
   snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.48, R * 0.15, R * 0.14, 'rgb(150,150,170)');
    disc(x, 0, R * 0.05, R * 0.25, 'rgb(255,200,80)');
    disc(x, R * 0.52, -R * 0.05, R * 0.34, 'rgb(150,150,170)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(90,90,100)';
    x.fillRect(-R * 0.6, -R * 0.4, R * 1.2, R * 0.8);
    x.fillStyle = 'rgb(130,200,110)';
    x.fillRect(-R * 0.6, -R * 0.07, R * 1.2, R * 0.14);
  } else {
    x.fillStyle = 'rgb(80,160,230)';
    x.fillRect(-R * 0.6, -R * 0.2, R * 1.2, R * 0.4);
    x.fillStyle = 'rgb(130,200,110)';
    x.beginPath();
    x.ellipse(0, -R * 0.45, R * 0.6, R * 0.27, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.ellipse(0, R * 0.45, R * 0.6, R * 0.27, 0, 0, TAU);
    x.fill();
  }
}

const LABELS = ['Medium', 'Median', 'Mediterranean'];

export const medi: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,12,22)';
  x.fillRect(0, 0, W, H);
  const px = W * 0.5;
  const py = H * 0.78;
  const L = W * 0.36;
  // the ball rolls back and forth, swinging less each time, then rests over the pivot
  const damp = Math.max(0, 1 - tt / 2.8);
  const pos = tt < 2.8 ? Math.cos(tt * 3.2) * 0.85 * damp : 0;
  const tilt = pos * 0.22;
  x.fillStyle = 'rgb(150,110,80)';
  x.beginPath();
  x.moveTo(px - H * 0.1, H * 0.98);
  x.lineTo(px, py);
  x.lineTo(px + H * 0.1, H * 0.98);
  x.fill();
  x.save();
  x.translate(px, py);
  x.rotate(tilt);
  x.fillStyle = 'rgb(200,160,110)';
  x.fillRect(-L, -H * 0.04, L * 2, H * 0.06);
  disc(x, -L, -H * 0.12, H * 0.07, 'rgb(150,150,170)');
  disc(x, L, -H * 0.12, H * 0.07, 'rgb(150,150,170)');
  const br = H * 0.11;
  disc(x, pos * L, -H * 0.04 - br, br, 'rgb(255,200,80)');
  x.restore();
  const done = smooth((tt - 2.8) / 0.4);
  if (done > 0.01) glow(x, px, py - H * 0.15, H * 0.3, '255,210,110', 0.5 * done);
  const u = (tt - 2.8) / 1.2;
  if (u > 0 && u < 1) {
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI * (i / 13) + (rnd(i, 1) - 0.5) * 0.2;
      const r = H * (0.15 + u * (0.25 + rnd(i, 2) * 0.1));
      disc(x, px + Math.cos(a) * r, py - H * 0.15 + Math.sin(a) * r, dot(S), 'rgba(255,225,130,' + (1 - u).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
