/* Famil (family) — a ~7s story scene: one small figure waits in the dark, then others pop in
   beside it, big and small, they huddle close and separate hearts float up; then three pictograms
   (family, familiar, familiarize) snap together. No words unless opts.reveal; reduced motion is
   one calm frame. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function fig(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string): void {
  disc(x, px, py - s * 0.55, s * 0.26, 'rgb(' + c + ')');
  x.fillStyle = 'rgb(' + c + ')';
  rr(x, px - s * 0.28, py - s * 0.24, s * 0.56, s * 0.6, s * 0.2);
  x.fill();
}

function heart(x: CanvasRenderingContext2D, px: number, py: number, s: number, fill: string): void {
  disc(x, px - s * 0.25, py, s * 0.3, fill);
  disc(x, px + s * 0.25, py, s * 0.3, fill);
  x.fillStyle = fill;
  x.beginPath();
  x.moveTo(px - s * 0.53, py + s * 0.08);
  x.lineTo(px + s * 0.53, py + s * 0.08);
  x.lineTo(px, py + s * 0.6);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    fig(x, -R * 0.38, R * 0.45, R * 0.75, '250,180,190');
    fig(x, R * 0.38, R * 0.45, R * 0.8, '140,200,250');
    fig(x, 0, R * 0.55, R * 0.5, '255,210,110');
  } else if (kind === 1) {
    fig(x, -R * 0.3, R * 0.5, R * 0.7, '140,210,150');
    fig(x, R * 0.3, R * 0.5, R * 0.7, '255,210,110');
    heart(x, 0, -R * 0.45, R * 0.3, 'rgb(240,90,120)');
  } else {
    fig(x, -R * 0.2, R * 0.5, R * 0.75, '200,170,250');
    x.strokeStyle = 'rgb(255,210,110)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.arc(R * 0.35, -R * 0.15, R * 0.18, Math.PI, Math.PI * 2.5);
    x.lineTo(R * 0.35, R * 0.15);
    x.stroke();
    disc(x, R * 0.35, R * 0.3, R * 0.05, 'rgb(255,210,110)');
  }
}

const LABELS = ['Family', 'Familiar', 'Familiarize'];
const FAM: [number, number, string, number][] = [[0.5, 0.38, '255,210,110', 0], [0.36, 0.62, '250,180,190', 0.9], [0.64, 0.66, '140,200,250', 1.3], [0.22, 0.42, '140,210,150', 1.7], [0.78, 0.45, '200,170,250', 2.1]];

export const famil: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,12,18)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.98;
  FAM.forEach(([fx, sz, c, st]) => {
    const p = easeBack((tt - st) / 0.4);
    if (p <= 0.01) return;
    const huddle = smooth((tt - 2.6) / 0.6);
    const px = W * lerp(fx, 0.5 + (fx - 0.5) * 0.6, huddle);
    fig(x, px, gy, H * sz * 0.9 * Math.min(1.1, p), c);
  });
  const warm = smooth((tt - 2.8) / 0.6);
  if (warm > 0.01) glow(x, W * 0.5, H * 0.7, H * 0.6, '255,170,170', 0.25 * warm);
  // hearts float up: each a separate dot
  for (let i = 0; i < 16; i++) {
    const st = 2.4 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 1.3;
    if (u < 0 || u > 1) continue;
    const px = W * (0.3 + rnd(i, 2) * 0.4) + Math.sin(u * 6 + i) * 5;
    const py = lerp(H * 0.55, H * 0.2, u) + rnd(i, 3) * 4;
    disc(x, px, py, dot(S), 'rgba(240,90,120,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
