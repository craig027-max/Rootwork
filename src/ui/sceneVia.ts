/* Via (road) — a ~7s story scene: lane marks blink on one by one in the dark, tracing a winding
   strip across the card, then a little car drives along it kicking up separate dust specks;
   then three pictograms (viaduct, deviate, trivial) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { disc, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function car(x: CanvasRenderingContext2D, px: number, py: number, s: number, rot: number): void {
  x.save();
  x.translate(px, py);
  x.rotate(rot);
  x.fillStyle = 'rgb(240,90,90)';
  rr(x, -s * 0.5, -s * 0.22, s * 1.0, s * 0.3, s * 0.1);
  x.fill();
  rr(x, -s * 0.25, -s * 0.42, s * 0.5, s * 0.24, s * 0.08);
  x.fill();
  disc(x, -s * 0.28, s * 0.1, s * 0.13, 'rgb(30,30,40)');
  disc(x, s * 0.28, s * 0.1, s * 0.13, 'rgb(30,30,40)');
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.strokeStyle = 'rgb(200,200,215)';
  x.lineCap = 'round';
  if (kind === 0) {
    x.fillStyle = 'rgb(200,170,130)';
    x.fillRect(-R * 0.65, -R * 0.2, R * 1.3, R * 0.14);
    for (let k = 0; k < 3; k++) {
      x.beginPath();
      x.arc(-R * 0.43 + k * R * 0.43, R * 0.5, R * 0.2, Math.PI, 0);
      x.lineTo(-R * 0.43 + k * R * 0.43 + R * 0.2, -R * 0.06);
      x.lineTo(-R * 0.43 + k * R * 0.43 - R * 0.2, -R * 0.06);
      x.closePath();
      x.fill();
    }
  } else if (kind === 1) {
    x.lineWidth = R * 0.14;
    x.beginPath();
    x.moveTo(0, R * 0.6);
    x.lineTo(0, 0);
    x.lineTo(-R * 0.1, -R * 0.5);
    x.stroke();
    x.strokeStyle = 'rgb(255,200,60)';
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(R * 0.45, -R * 0.35);
    x.stroke();
  } else {
    x.lineWidth = R * 0.14;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, R * 0.6);
    x.moveTo(0, 0);
    x.lineTo(-R * 0.5, -R * 0.4);
    x.moveTo(0, 0);
    x.lineTo(R * 0.5, -R * 0.4);
    x.stroke();
  }
  x.lineCap = 'butt';
}

const LABELS = ['Viaduct', 'Deviate', 'Trivial'];
const ry = (W: number, H: number, px: number): number => H * 0.66 + Math.sin((px / W) * Math.PI * 2.2) * H * 0.14;

export const via: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,16,14)';
  x.fillRect(0, 0, W, H);
  // the strip, then its lane marks blink on one by one
  const a = smooth((tt - 0.2) / 0.6);
  x.strokeStyle = 'rgba(70,70,80,' + a.toFixed(3) + ')';
  x.lineWidth = H * 0.18;
  x.beginPath();
  for (let i = 0; i <= 30; i++) {
    const px = (i / 30) * W;
    if (i === 0) x.moveTo(px, ry(W, H, px));
    else x.lineTo(px, ry(W, H, px));
  }
  x.stroke();
  const n = 14;
  const shown = Math.floor(Math.max(0, Math.min(n, (tt - 0.5) / 0.08)));
  x.fillStyle = 'rgb(255,220,100)';
  for (let k = 0; k < shown; k++) {
    const px = ((k + 0.5) / n) * W;
    x.fillRect(px - W * 0.015, ry(W, H, px) - 1.5, W * 0.03, 3);
  }
  // the car drives along, kicking up separate dust specks
  const cp = smooth((tt - 1.8) / 2.2);
  const cx = lerp(-W * 0.05, W * 1.05, cp);
  const cy = ry(W, H, cx) - H * 0.04;
  const slope = Math.atan2(ry(W, H, cx + 4) - ry(W, H, cx - 4), 8);
  if (tt > 1.8 && cp < 1) car(x, cx, cy, H * 0.3, slope);
  for (let i = 0; i < 16; i++) {
    const st = 1.9 + i * 0.13;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const ox = lerp(-W * 0.05, W * 1.05, smooth((st - 1.8) / 2.2)) - H * 0.15;
    disc(x, ox - u * 14 + rnd(i, 1) * 4, ry(W, H, ox) - u * H * 0.12 - rnd(i, 2) * 4, dot(S), 'rgba(200,180,140,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
