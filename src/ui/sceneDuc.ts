/* Duc (lead) — a ~7s story scene: ducklings mill about in a muddle on the grass; the mother duck waddles in and sets off, and one by one they fall in line behind her in a neat row across the path, little puddle splashes popping as separate dots; then three pictograms (Conduct, Produce, Educate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function duck(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(250,220,90)';
  x.beginPath();
  x.ellipse(px, py, s * 0.5, s * 0.32, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, px + s * 0.35, py - s * 0.35, s * 0.24, 'rgb(250,220,90)');
  disc(x, px + s * 0.42, py - s * 0.4, s * 0.05, 'rgb(30,30,40)');
  x.fillStyle = 'rgb(250,150,60)';
  x.fillRect(px + s * 0.55, py - s * 0.35, s * 0.2, s * 0.09);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(240,240,250)';
    x.lineWidth = Math.max(1.6, R * 0.08);
    x.beginPath();
    x.moveTo(-R * 0.45, R * 0.35);
    x.lineTo(R * 0.05, -R * 0.2);
    x.stroke();
    disc(x, R * 0.25, R * 0.25, R * 0.12, 'rgb(250,210,90)');
    x.fillStyle = 'rgb(250,210,90)';
    x.fillRect(R * 0.33, -R * 0.35, R * 0.06, R * 0.6);
    x.fillRect(R * 0.33, -R * 0.35, R * 0.18, R * 0.06);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(190,140,90)';
    x.fillRect(-R * 0.45, 0, R * 0.9, R * 0.38);
    disc(x, -R * 0.2, -R * 0.05, R * 0.16, 'rgb(240,90,80)');
    disc(x, R * 0.15, -R * 0.08, R * 0.16, 'rgb(250,180,60)');
    x.fillStyle = 'rgb(110,190,100)';
    x.fillRect(-R * 0.03, -R * 0.4, R * 0.06, R * 0.25);
  } else {
    x.fillStyle = 'rgb(60,60,90)';
    x.beginPath();
    x.moveTo(0, -R * 0.4);
    x.lineTo(R * 0.55, -R * 0.15);
    x.lineTo(0, R * 0.1);
    x.lineTo(-R * 0.55, -R * 0.15);
    x.closePath();
    x.fill();
    x.fillRect(-R * 0.25, -R * 0.05, R * 0.5, R * 0.3);
    x.fillStyle = 'rgb(250,210,90)';
    x.fillRect(R * 0.38, -R * 0.15, R * 0.05, R * 0.4);
  }
}

const LABELS = ['Conduct', 'Produce', 'Educate'];

export const duc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,22,30)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.82;
  x.fillStyle = 'rgb(60,110,60)';
  x.fillRect(0, H * 0.5, W, H * 0.5);
  x.fillStyle = 'rgb(170,150,110)';
  x.fillRect(0, ground - H * 0.05, W, H * 0.14);
  // the mother duck waddles in from the left and leads off to the right
  const lead = smooth((tt - 0.8) / 3.2);
  const mx = lerp(W * -0.05, W * 0.78, lead);
  const wad = still ? 0 : Math.abs(Math.sin(tt * 9)) * H * 0.02 * (lead > 0 && lead < 1 ? 1 : 0);
  duck(x, mx, ground - wad, H * 0.2);
  // ducklings: scattered at first, then falling in line one by one
  for (let k = 0; k < 4; k++) {
    const join = smooth((tt - 1.6 - k * 0.35) / 0.8);
    const sx = W * (0.25 + rnd(k, 1) * 0.4);
    const sy = H * (0.6 + rnd(k, 2) * 0.12);
    const lx = mx - W * (0.1 + k * 0.08);
    const px = lerp(sx, lx, join);
    const py = lerp(sy, ground + H * 0.02, join);
    const hop = still ? 0 : Math.abs(Math.sin(tt * 11 + k)) * H * 0.015;
    duck(x, px, py - hop, H * 0.11);
  }
  // splashes: separate dots popping up from the path as they waddle
  for (let i = 0; i < 50; i++) {
    const st = 1.0 + rnd(i, 1) * 3.2;
    const u = (tt - st) / 0.5;
    if (u < 0 || u > 1) continue;
    const g = smooth((st - 0.8) / 3.2);
    const ax = lerp(W * -0.05, W * 0.78, g) - W * (rnd(i, 2) * 0.4);
    disc(x, ax + (rnd(i, 3) - 0.5) * W * 0.03, ground + H * 0.05 - Math.sin(u * Math.PI) * H * 0.07, dot(S), 'rgba(170,210,250,' + (1 - u * 0.5).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
