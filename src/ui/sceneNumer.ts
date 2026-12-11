/* Numer (number) — a ~7s story scene: one lone star blinks on beside a kid with a tally board; the kid starts marking, and stars pop on, more and more, far too many to tally; then three pictograms (Numerous, Enumerate, Innumerable) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (let i = 0; i < 9; i++) disc(x, (i % 3 - 1) * R * 0.38, (Math.floor(i / 3) - 1) * R * 0.38, R * 0.13, 'rgb(250,210,90)');
  } else if (kind === 1) {
    for (let i = 0; i < 3; i++) {
      disc(x, -R * 0.4, (i - 1) * R * 0.38, R * 0.1, 'rgb(130,220,160)');
      x.fillStyle = 'rgb(220,225,240)';
      x.fillRect(-R * 0.2, (i - 1) * R * 0.38 - R * 0.06, R * 0.7, R * 0.12);
    }
  } else {
    x.strokeStyle = 'rgb(180,160,250)';
    x.lineWidth = Math.max(1.8, R * 0.13);
    x.beginPath();
    x.ellipse(-R * 0.27, 0, R * 0.27, R * 0.22, 0, 0, Math.PI * 2);
    x.moveTo(R * 0.54, 0);
    x.ellipse(R * 0.27, 0, R * 0.27, R * 0.22, 0, 0, Math.PI * 2);
    x.stroke();
  }
}

const LABELS = ['Numerous', 'Enumerate', 'Innumerable'];

export const numer: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,10,30)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // a little tally board, bottom left
  const bx = W * 0.06;
  const bw = W * 0.2;
  const bh = H * 0.36;
  x.fillStyle = 'rgb(140,100,60)';
  x.fillRect(bx - 3, floor - bh - 3, bw + 6, bh + 6);
  x.fillStyle = 'rgb(30,60,45)';
  x.fillRect(bx, floor - bh, bw, bh);
  const marks = Math.min(14, Math.floor(Math.max(0, tt - 1.0) / 0.2));
  x.strokeStyle = 'rgb(240,240,230)';
  x.lineWidth = Math.max(1.6, H * 0.018);
  for (let m = 0; m < marks; m++) {
    const g = Math.floor(m / 5);
    const k = m % 5;
    const gx = bx + bw * 0.1 + g * bw * 0.3;
    x.beginPath();
    if (k < 4) {
      x.moveTo(gx + k * bw * 0.05, floor - bh * 0.8);
      x.lineTo(gx + k * bw * 0.05, floor - bh * 0.25);
    } else {
      x.moveTo(gx - bw * 0.02, floor - bh * 0.7);
      x.lineTo(gx + bw * 0.2, floor - bh * 0.35);
    }
    x.stroke();
  }
  // the kid, puzzled by the sky
  const kx = W * 0.33;
  disc(x, kx, floor - H * 0.42, H * 0.08, 'rgb(250,200,150)');
  x.fillStyle = 'rgb(240,140,90)';
  x.fillRect(kx - H * 0.07, floor - H * 0.33, H * 0.14, H * 0.22);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(kx - H * 0.06, floor - H * 0.11, H * 0.05, H * 0.11);
  x.fillRect(kx + H * 0.01, floor - H * 0.11, H * 0.05, H * 0.11);
  // the first star, big and bright
  const first = easeBack((tt - 0.3) / 0.5);
  if (first > 0.01) disc(x, W * 0.62, H * 0.55, H * 0.05 * Math.min(1.2, first), 'rgb(255,230,120)');
  // more and more stars: separate dots, kept out of the badge row
  for (let i = 0; i < 70; i++) {
    const st = 1.0 + Math.pow(rnd(i, 1), 0.6) * 2.8;
    const u = smooth((tt - st) / 0.25);
    if (u <= 0) continue;
    const sx = W * (0.42 + rnd(i, 2) * 0.56);
    const sy = H * (0.4 + rnd(i, 3) * 0.48);
    const tw = 0.6 + 0.4 * Math.sin(tt * 5 + i);
    disc(x, sx, sy, dot(S) * u, 'rgba(255,240,200,' + (tw * u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
