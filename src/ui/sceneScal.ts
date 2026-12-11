/* Scal (ladder) — a ~7s story scene: a dark treehouse sits high in a tree; a ladder leans up, a kid climbs it rung by rung, reaches the top, and the treehouse window lights up warm, with separate firefly specks; then three pictograms (Scale, Escalate, Escalator) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(200,170,120)';
    x.lineWidth = Math.max(1.8, R * 0.1);
    x.beginPath();
    x.moveTo(-R * 0.3, R * 0.55);
    x.lineTo(-R * 0.3, -R * 0.55);
    x.moveTo(R * 0.3, R * 0.55);
    x.lineTo(R * 0.3, -R * 0.55);
    for (let k = 0; k < 4; k++) {
      x.moveTo(-R * 0.3, -R * 0.4 + k * R * 0.28);
      x.lineTo(R * 0.3, -R * 0.4 + k * R * 0.28);
    }
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(140,220,160)';
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.55 + k * R * 0.28, R * 0.45 - (k + 1) * R * 0.22, R * 0.28, (k + 1) * R * 0.22);
    x.strokeStyle = 'rgb(250,210,90)';
    x.lineWidth = Math.max(1.8, R * 0.1);
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.1);
    x.lineTo(R * 0.1, -R * 0.55);
    x.lineTo(R * 0.1, -R * 0.3);
    x.moveTo(R * 0.1, -R * 0.55);
    x.lineTo(-R * 0.15, -R * 0.55);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(170,175,195)';
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.5);
    x.lineTo(R * 0.4, -R * 0.45);
    x.lineTo(R * 0.6, -R * 0.45);
    x.lineTo(R * 0.6, -R * 0.25);
    x.lineTo(-R * 0.3, R * 0.5);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(250,210,90)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.2);
    x.lineTo(R * 0.4, -R * 0.65);
    x.stroke();
  }
}

const LABELS = ['Scale', 'Escalate', 'Escalator'];

export const scal: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,14,24)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // tree on the right with a treehouse
  const tx = W * 0.78;
  x.fillStyle = 'rgb(100,70,45)';
  x.fillRect(tx - W * 0.025, floor - H * 0.48, W * 0.05, H * 0.48);
  disc(x, tx + W * 0.09, floor - H * 0.44, H * 0.14, 'rgb(40,100,60)');
  disc(x, tx + W * 0.16, floor - H * 0.36, H * 0.12, 'rgb(50,115,65)');
  const hx = tx - W * 0.04;
  const hy = floor - H * 0.4;
  x.fillStyle = 'rgb(160,110,70)';
  x.fillRect(hx - W * 0.08, hy - H * 0.06, W * 0.12, H * 0.14);
  x.fillStyle = 'rgb(140,60,50)';
  x.beginPath();
  x.moveTo(hx - W * 0.095, hy - H * 0.06);
  x.lineTo(hx - W * 0.02, hy - H * 0.15);
  x.lineTo(hx + W * 0.055, hy - H * 0.06);
  x.fill();
  const lit = smooth((tt - 3.2) / 0.3);
  x.fillStyle = 'rgb(' + Math.round(lerp(40, 255, lit)) + ',' + Math.round(lerp(30, 220, lit)) + ',' + Math.round(lerp(30, 130, lit)) + ')';
  x.fillRect(hx - W * 0.045, hy - H * 0.02, W * 0.035, H * 0.06);
  // the ladder leans up to the treehouse
  const lx0 = W * 0.48;
  const lx1 = hx - W * 0.09;
  const ly1 = hy + H * 0.08;
  x.strokeStyle = 'rgb(210,180,120)';
  x.lineWidth = Math.max(2, H * 0.02);
  x.beginPath();
  x.moveTo(lx0, floor);
  x.lineTo(lx1, ly1);
  x.moveTo(lx0 + W * 0.04, floor);
  x.lineTo(lx1 + W * 0.03, ly1);
  const rungs = 6;
  for (let k = 1; k < rungs; k++) {
    const u = k / rungs;
    x.moveTo(lerp(lx0, lx1, u), lerp(floor, ly1, u));
    x.lineTo(lerp(lx0 + W * 0.04, lx1 + W * 0.03, u), lerp(floor, ly1, u));
  }
  x.stroke();
  // the kid climbs rung by rung
  const climbRaw = Math.max(0, Math.min(1, (tt - 0.8) / 2.3));
  const step = Math.floor(climbRaw * rungs) / rungs;
  const climb = lerp(step, Math.min(1, step + 1 / rungs), smooth((climbRaw * rungs) % 1));
  const c = climbRaw >= 1 ? 1 : climb;
  const kx = lerp(W * 0.3, lerp(lx0, lx1, 0.85), Math.min(1, (tt - 0.2) / 0.6 > 1 ? 1 : smooth((tt - 0.2) / 0.6)));
  const ky = lerp(floor, lerp(floor, ly1, 0.95), c);
  const bx = c > 0 ? lerp(lx0 + W * 0.02, lx1 + W * 0.015, c * 0.95) : kx;
  const s = H * 0.3;
  disc(x, bx, ky - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = 'rgb(240,140,90)';
  x.fillRect(bx - s * 0.15, ky - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(bx - s * 0.13, ky - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(bx + s * 0.03, ky - s * 0.26, s * 0.1, s * 0.26);
  // fireflies: separate dots
  for (let i = 0; i < 40; i++) {
    const fx = W * (0.05 + rnd(i, 1) * 0.6);
    const fy = H * (0.45 + rnd(i, 2) * 0.45) + Math.sin(tt * 1.5 + i) * H * 0.03;
    const tw = Math.max(0, Math.sin(tt * 3 + i * 2.1));
    if (tw < 0.2) continue;
    disc(x, fx, fy, dot(S), 'rgba(220,250,140,' + (0.9 * tw).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
