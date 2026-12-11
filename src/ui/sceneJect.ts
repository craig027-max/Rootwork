/* Ject (throw) — a ~7s story scene: a kid stands holding a ball, eyeing an empty basket across the room; they wind up and the ball sails in a high arc and drops in, and confetti bursts as separate dots; then three pictograms (Eject, Inject, Reject) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function kid(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, smile: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.3 - smile * 0.2, Math.PI - 0.3 + smile * 0.2);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(170,180,200)';
    x.fillRect(-R * 0.45, R * 0.05, R * 0.9, R * 0.35);
    x.fillStyle = 'rgb(120,210,140)';
    x.beginPath();
    x.moveTo(0, -R * 0.5);
    x.lineTo(R * 0.3, -R * 0.12);
    x.lineTo(-R * 0.3, -R * 0.12);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    x.save();
    x.rotate(-0.6);
    x.fillStyle = 'rgb(220,230,245)';
    x.fillRect(-R * 0.35, -R * 0.12, R * 0.55, R * 0.24);
    x.fillStyle = 'rgb(120,170,240)';
    x.fillRect(-R * 0.25, -R * 0.08, R * 0.3, R * 0.16);
    x.fillStyle = 'rgb(170,180,200)';
    x.fillRect(-R * 0.52, -R * 0.03, R * 0.17, R * 0.06);
    x.fillRect(R * 0.2, -R * 0.02, R * 0.3, R * 0.04);
    x.restore();
  } else {
    x.strokeStyle = 'rgb(240,100,100)';
    x.lineWidth = Math.max(2.5, R * 0.18);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.32, -R * 0.32);
    x.lineTo(R * 0.32, R * 0.32);
    x.moveTo(R * 0.32, -R * 0.32);
    x.lineTo(-R * 0.32, R * 0.32);
    x.stroke();
  }
}

const LABELS = ['Eject', 'Inject', 'Reject'];

export const ject: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,18,30)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.94;
  x.fillStyle = 'rgb(60,50,60)';
  x.fillRect(0, floor, W, H - floor);
  const kx = W * 0.12;
  const wind = smooth((tt - 0.6) / 0.5) * (1 - smooth((tt - 1.1) / 0.15));
  kid(x, kx - wind * W * 0.01, floor, H * 0.48, 'rgb(240,140,90)', smooth((tt - 2.8) / 0.4));
  // the basket at the far side
  const bx = W * 0.82;
  x.fillStyle = 'rgb(200,150,80)';
  x.beginPath();
  x.moveTo(bx - W * 0.07, floor - H * 0.22);
  x.lineTo(bx + W * 0.07, floor - H * 0.22);
  x.lineTo(bx + W * 0.05, floor);
  x.lineTo(bx - W * 0.05, floor);
  x.closePath();
  x.fill();
  // the ball: held, then flying in an arc that stays under the badge row, then resting in the basket
  const fly = smooth((tt - 1.1) / 1.5);
  const hx = kx + H * 0.1 - wind * W * 0.03;
  const hy = floor - H * 0.32;
  const bxp = lerp(hx, bx, fly);
  const byp = lerp(hy, floor - H * 0.2, fly) - Math.sin(fly * Math.PI) * H * 0.22;
  disc(x, bxp, byp, H * 0.05, 'rgb(240,90,80)');
  // confetti: separate dots bursting up from the basket
  for (let i = 0; i < 60; i++) {
    const st = 2.6 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    const cx = bx + (rnd(i, 2) - 0.5) * W * 0.24 * u;
    const cy = floor - H * 0.24 - Math.sin(u * Math.PI) * H * (0.1 + rnd(i, 3) * 0.12) + u * H * 0.1;
    const col = ['250,120,120', '250,220,110', '130,200,250', '150,230,150'][i % 4];
    disc(x, cx, cy, dot(S), 'rgba(' + col + ',' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
