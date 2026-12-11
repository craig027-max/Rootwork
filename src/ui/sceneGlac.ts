/* Glac (ice) — a ~7s story scene: a huge pale shape glides in from the dark, glinting; it is a
   blue-white wall that creaks, cracks, and a chunk breaks off and plunges into the sea, flinging
   separate spray drops, then bobs as a floating berg; then three pictograms (Glacier, Glacial,
   Glaciology) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function flake(x: CanvasRenderingContext2D, R: number, col: string): void {
  x.strokeStyle = col;
  x.lineWidth = Math.max(1.4, R * 0.1);
  x.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3;
    x.beginPath();
    x.moveTo(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6);
    x.lineTo(-Math.cos(a) * R * 0.6, -Math.sin(a) * R * 0.6);
    x.stroke();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(130,130,150)';
    x.beginPath();
    x.moveTo(-R * 0.65, R * 0.5);
    x.lineTo(-R * 0.1, -R * 0.55);
    x.lineTo(R * 0.6, R * 0.5);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(170,225,255)';
    x.beginPath();
    x.moveTo(-R * 0.25, -R * 0.25);
    x.lineTo(-R * 0.1, -R * 0.55);
    x.lineTo(R * 0.05, -R * 0.25);
    x.lineTo(R * 0.25, R * 0.5);
    x.lineTo(-R * 0.15, R * 0.5);
    x.closePath();
    x.fill();
  } else if (kind === 1) flake(x, R, 'rgb(190,235,255)');
  else {
    x.fillStyle = 'rgb(170,225,255)';
    x.fillRect(-R * 0.45, -R * 0.4, R * 0.55, R * 0.55);
    x.strokeStyle = 'rgb(250,250,255)';
    x.lineWidth = Math.max(1.4, R * 0.1);
    x.beginPath();
    x.arc(R * 0.05, -R * 0.05, R * 0.32, 0, Math.PI * 2);
    x.stroke();
    x.lineWidth = Math.max(2, R * 0.16);
    x.beginPath();
    x.moveTo(R * 0.28, R * 0.2);
    x.lineTo(R * 0.55, R * 0.5);
    x.stroke();
  }
}

const LABELS = ['Glacier', 'Glacial', 'Glaciology'];

export const glac: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(6,10,26)';
  x.fillRect(0, 0, W, H);
  const sea = H * 0.8;
  // the wall glides in from the left
  const glide = smooth((tt - 0.3) / 1.8);
  const front = lerp(-W * 0.05, W * 0.5, glide);
  const top = H * 0.5;
  x.fillStyle = 'rgb(215,238,252)';
  x.beginPath();
  x.moveTo(front - W * 0.75, sea);
  x.lineTo(front - W * 0.75, top - H * 0.1);
  x.lineTo(front - W * 0.5, top - H * 0.04);
  x.lineTo(front - W * 0.3, top - H * 0.12);
  x.lineTo(front - W * 0.12, top);
  x.lineTo(front, top + H * 0.03);
  x.lineTo(front, sea);
  x.closePath();
  x.fill();
  // blue crevasses
  x.strokeStyle = 'rgb(110,180,230)';
  x.lineWidth = Math.max(1.5, 1.5 * S);
  for (let k = 0; k < 4; k++) {
    const cx = front - W * (0.1 + k * 0.15);
    x.beginPath();
    x.moveTo(cx, top + H * 0.04);
    x.lineTo(cx + W * 0.015, top + H * 0.18);
    x.lineTo(cx - W * 0.01, sea - H * 0.05);
    x.stroke();
  }
  // a crack runs, then a chunk breaks off and plunges
  const crack = smooth((tt - 2.1) / 0.4);
  const fall = smooth((tt - 2.5) / 0.6);
  const bob = tt > 3.1 ? Math.sin((tt - 3.1) * 3) * H * 0.02 * Math.exp(-(tt - 3.1) * 0.4) : 0;
  const chunkX = front + lerp(0, W * 0.09, fall);
  const chunkTop = lerp(top + H * 0.03, sea - H * 0.14, fall) + bob;
  const chunkH = lerp(sea - top - H * 0.03, H * 0.2, fall);
  x.save();
  x.translate(chunkX, chunkTop + chunkH);
  x.rotate(fall * 0.35 * (1 - smooth((tt - 3.2) / 0.8)));
  x.fillStyle = 'rgb(200,232,250)';
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(0, -chunkH);
  x.lineTo(W * 0.06, -chunkH * 0.9);
  x.lineTo(W * 0.09, -chunkH * 0.6);
  x.lineTo(W * 0.08, 0);
  x.closePath();
  x.fill();
  x.restore();
  if (crack > 0.01 && fall < 0.05) {
    x.strokeStyle = 'rgb(40,90,150)';
    x.lineWidth = Math.max(2, 2 * S);
    x.beginPath();
    x.moveTo(front, top + H * 0.03);
    x.lineTo(front + W * 0.01, lerp(top, sea, crack));
    x.stroke();
  }
  // sea
  x.fillStyle = 'rgb(18,52,90)';
  x.fillRect(0, sea, W, H - sea);
  // spray: separate drops flung up where the chunk hits
  for (let i = 0; i < 28; i++) {
    const st = 3.0 + rnd(i, 1) * 0.5;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const dir = (rnd(i, 2) - 0.5) * 2;
    disc(x, front + W * 0.05 + dir * u * W * 0.18, sea - Math.sin(u * Math.PI) * H * (0.15 + rnd(i, 3) * 0.3), dot(S), 'rgba(210,240,255,' + (1 - u * 0.6).toFixed(3) + ')');
  }
  // glints on the ice
  for (let i = 0; i < 4; i++) {
    const a = twinkle(tt * 3 + i * 2.1, 8) * glide;
    star(x, front - W * (0.08 + rnd(i, 5) * 0.55), top + H * (0.05 + rnd(i, 6) * 0.2), 5 * S, a);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
