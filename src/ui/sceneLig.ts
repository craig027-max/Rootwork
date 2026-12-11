/* Lig (tie) — a ~7s story scene: a plain box sits in the dark, then a long ribbon slides around
   it one way, then the other, loops up and pulls into a big bow with a burst of separate
   sparkles; then three pictograms (ligament, ligature, oblige) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, rr, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function bow(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string): void {
  x.fillStyle = c;
  for (const sx of [-1, 1]) {
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(px + sx * s * 0.6, py - s * 0.5, px + sx * s * 0.55, py);
    x.quadraticCurveTo(px + sx * s * 0.6, py + s * 0.3, px, py);
    x.fill();
    x.fillRect(px + sx * s * 0.05 - (sx < 0 ? s * 0.12 : 0), py, s * 0.12, s * 0.45);
  }
  disc(x, px, py, s * 0.12, c);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (const sy of [-1, 1]) {
      x.fillStyle = 'rgb(240,240,250)';
      x.fillRect(-R * 0.08, sy * R * 0.15 - (sy < 0 ? R * 0.4 : 0), R * 0.16, R * 0.4);
      disc(x, -R * 0.08, sy * R * 0.55, R * 0.1, 'rgb(240,240,250)');
      disc(x, R * 0.08, sy * R * 0.55, R * 0.1, 'rgb(240,240,250)');
    }
    x.fillStyle = 'rgb(240,120,140)';
    rr(x, -R * 0.16, -R * 0.2, R * 0.32, R * 0.4, R * 0.08);
    x.fill();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(140,200,250)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.moveTo(-R * 0.45, R * 0.4);
    x.lineTo(-R * 0.45, -R * 0.4);
    x.lineTo(R * 0.05, -R * 0.4);
    x.moveTo(-R * 0.45, 0);
    x.lineTo(-R * 0.05, 0);
    x.moveTo(R * 0.25, -R * 0.4);
    x.lineTo(R * 0.25, R * 0.4);
    x.stroke();
    x.strokeStyle = 'rgb(250,200,80)';
    x.beginPath();
    x.moveTo(R * 0.05, -R * 0.4);
    x.quadraticCurveTo(R * 0.25, -R * 0.55, R * 0.25, -R * 0.3);
    x.stroke();
  } else {
    disc(x, -R * 0.2, 0, R * 0.25, 'rgb(250,200,170)');
    disc(x, R * 0.2, 0, R * 0.25, 'rgb(210,160,120)');
    x.fillStyle = 'rgb(240,90,120)';
    x.fillRect(-R * 0.08, -R * 0.3, R * 0.16, R * 0.6);
  }
}

const LABELS = ['Ligament', 'Ligature', 'Oblige'];

export const lig: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,12,22)';
  x.fillRect(0, 0, W, H);
  const bx = W * 0.5;
  const by = H * 0.95;
  const bs = H * 0.5;
  x.fillStyle = 'rgb(110,170,240)';
  x.fillRect(bx - bs * 0.6, by - bs, bs * 1.2, bs);
  const c = 'rgb(240,90,120)';
  const a1 = smooth((tt - 0.6) / 0.6);
  const a2 = smooth((tt - 1.2) / 0.6);
  x.fillStyle = c;
  if (a1 > 0.01) x.fillRect(bx - bs * 0.6, by - bs * 0.55, bs * 1.2 * a1, bs * 0.12);
  if (a2 > 0.01) x.fillRect(bx - bs * 0.06, by - bs, bs * 0.12, bs * a2);
  const b = easeBack((tt - 1.9) / 0.5);
  if (b > 0.01) bow(x, bx, by - bs, bs * 0.55 * Math.min(1.15, b), c);
  if (tt > 0.3 && tt < 1.9) {
    // ribbon end trails in from the side
    x.strokeStyle = c;
    x.lineWidth = Math.max(3, bs * 0.08);
    x.beginPath();
    x.moveTo(W, by - bs * 0.3);
    x.quadraticCurveTo(W * 0.85, by - bs * 1.1, bx + bs * 0.6, by - bs * 0.5);
    x.stroke();
  }
  const u = (tt - 2.2) / 1.0;
  if (u > 0 && u < 1) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + rnd(i, 1) * 0.3;
      const r = bs * (0.3 + u * (0.5 + rnd(i, 2) * 0.3));
      disc(x, bx + Math.cos(a) * r, by - bs + Math.sin(a) * r * 0.6, dot(S), 'rgba(255,225,120,' + (1 - u).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
