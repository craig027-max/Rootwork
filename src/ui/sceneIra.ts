/* Ira (wrath) — a ~7s story scene: a kettle sits quietly on a stove; the flame grows, the kettle shakes and turns hot red, and it bursts into a fierce whistle of steam puffs and separate spatter specks, then cools; then three pictograms (Irate, Irascible, Irascibility) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function face(x: CanvasRenderingContext2D, R: number, col: string, mouth: number, brow: number): void {
  disc(x, 0, 0, R * 0.55, col);
  disc(x, -R * 0.18, -R * 0.1, R * 0.07, 'rgb(30,25,35)');
  disc(x, R * 0.18, -R * 0.1, R * 0.07, 'rgb(30,25,35)');
  x.strokeStyle = 'rgb(30,25,35)';
  x.lineWidth = Math.max(1.4, R * 0.08);
  x.beginPath();
  if (mouth >= 0) x.arc(0, R * 0.08, R * 0.25, 0.3, Math.PI - 0.3);
  else x.arc(0, R * 0.38, R * 0.22, Math.PI + 0.4, -0.4);
  if (brow !== 0) {
    x.moveTo(-R * 0.32, -R * 0.3 - brow * R * 0.08);
    x.lineTo(-R * 0.08, -R * 0.22 + brow * R * 0.06);
    x.moveTo(R * 0.32, -R * 0.3 - brow * R * 0.08);
    x.lineTo(R * 0.08, -R * 0.22 + brow * R * 0.06);
  }
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    face(x, R, 'rgb(240,90,80)', -1, 1);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(220,70,70)';
    x.fillRect(-R * 0.18, -R * 0.2, R * 0.36, R * 0.7);
    x.strokeStyle = 'rgb(200,180,140)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.beginPath();
    x.moveTo(0, -R * 0.2);
    x.quadraticCurveTo(R * 0.15, -R * 0.45, R * 0.3, -R * 0.45);
    x.stroke();
    disc(x, R * 0.36, -R * 0.5, R * 0.12, 'rgb(250,200,60)');
  } else {
    x.fillStyle = 'rgb(120,80,60)';
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.5);
    x.lineTo(-R * 0.18, -R * 0.25);
    x.lineTo(R * 0.18, -R * 0.25);
    x.lineTo(R * 0.6, R * 0.5);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(250,120,50)';
    x.beginPath();
    x.moveTo(-R * 0.18, -R * 0.25);
    x.lineTo(0, -R * 0.65);
    x.lineTo(R * 0.18, -R * 0.25);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Irate', 'Irascible', 'Irascibility'];

export const ira: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,12,14)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const kx = W * 0.3;
  // stove
  x.fillStyle = 'rgb(70,70,85)';
  x.fillRect(kx - W * 0.13, floor - H * 0.16, W * 0.26, H * 0.16);
  const heat = smooth((tt - 0.6) / 1.6) * (1 - smooth((tt - 3.6) / 0.8));
  // flame
  for (let k = -2; k <= 2; k++) {
    const fh = H * (0.03 + 0.07 * heat) * (0.7 + 0.3 * Math.sin(tt * 18 + k));
    x.fillStyle = 'rgb(90,150,250)';
    x.beginPath();
    x.moveTo(kx + k * W * 0.025 - W * 0.01, floor - H * 0.16);
    x.lineTo(kx + k * W * 0.025, floor - H * 0.16 - fh);
    x.lineTo(kx + k * W * 0.025 + W * 0.01, floor - H * 0.16);
    x.fill();
  }
  // the kettle, shaking and reddening
  const boil = smooth((tt - 2.0) / 0.3) * (1 - smooth((tt - 3.6) / 0.6));
  const sh = boil > 0 && !still ? Math.sin(tt * 50) * H * 0.012 * boil : 0;
  const r = Math.round(lerp(160, 235, heat));
  const g = Math.round(lerp(170, 70, heat));
  const b = Math.round(lerp(190, 60, heat));
  const col = 'rgb(' + r + ',' + g + ',' + b + ')';
  x.fillStyle = col;
  x.beginPath();
  x.ellipse(kx + sh, floor - H * 0.36, W * 0.1, H * 0.17, 0, 0, Math.PI * 2);
  x.fill();
  x.fillRect(kx + sh - W * 0.1, floor - H * 0.36, W * 0.2, H * 0.16);
  x.strokeStyle = col;
  x.lineWidth = Math.max(3, H * 0.045);
  x.beginPath();
  x.moveTo(kx + sh + W * 0.08, floor - H * 0.38);
  x.lineTo(kx + sh + W * 0.16, floor - H * 0.5);
  x.stroke();
  disc(x, kx + sh, floor - H * 0.54, H * 0.03, 'rgb(40,40,50)');
  // steam puffs from the spout
  const spx = kx + W * 0.17;
  const spy = floor - H * 0.52;
  for (let k = 0; k < 4; k++) {
    const u = ((tt - 2.1 - k * 0.3) % 1.2) / 1.2;
    if (boil < 0.05 || tt < 2.1 + k * 0.3) continue;
    disc(x, spx + u * W * 0.3, spy - u * H * 0.12, H * (0.04 + u * 0.08), 'rgba(230,230,240,' + (0.5 * (1 - u) * boil).toFixed(3) + ')');
  }
  // spatter specks: separate dots
  for (let i = 0; i < 40; i++) {
    const st = 2.1 + rnd(i, 1) * 1.5;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.05 + rnd(i, 2) * 0.45);
    const d = u * H * (0.15 + rnd(i, 3) * 0.25);
    disc(x, spx + Math.cos(a) * d * 2.2, spy + Math.sin(a) * d * 0.8 + u * u * H * 0.2, dot(S), 'rgba(250,' + (i % 2 ? '180,120' : '230,230') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
