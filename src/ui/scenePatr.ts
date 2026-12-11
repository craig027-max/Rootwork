/* Patr (father) — a ~7s story scene: a small kid stretches on tiptoe under an apple tree but can't reach the one red apple; a tall dad strolls in, swings the kid up onto his shoulders, the kid plucks the apple and a few leaves flutter down as separate dots; then three pictograms (Paternal, Patriot, Patriarch) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, -R * 0.18, -R * 0.3, R * 0.14, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(90,140,220)';
    x.fillRect(-R * 0.3, -R * 0.15, R * 0.24, R * 0.6);
    disc(x, R * 0.22, R * 0.02, R * 0.1, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(240,140,90)';
    x.fillRect(R * 0.13, R * 0.13, R * 0.18, R * 0.32);
    x.strokeStyle = 'rgb(250,200,150)';
    x.lineWidth = Math.max(1.5, R * 0.07);
    x.beginPath();
    x.moveTo(-R * 0.06, R * 0.05);
    x.lineTo(R * 0.13, R * 0.2);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,200,210)';
    x.fillRect(-R * 0.35, -R * 0.48, R * 0.06, R * 0.96);
    x.fillStyle = 'rgb(90,180,120)';
    x.beginPath();
    x.moveTo(-R * 0.29, -R * 0.45);
    x.quadraticCurveTo(R * 0.05, -R * 0.55, R * 0.45, -R * 0.4);
    x.lineTo(R * 0.45, R * 0.02);
    x.quadraticCurveTo(R * 0.05, R * 0.12, -R * 0.29, -R * 0.02);
    x.closePath();
    x.fill();
    disc(x, R * 0.08, -R * 0.2, R * 0.1, 'rgb(250,220,110)');
  } else {
    disc(x, -R * 0.05, -R * 0.25, R * 0.17, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(235,235,240)';
    x.beginPath();
    x.moveTo(-R * 0.18, -R * 0.2);
    x.lineTo(R * 0.08, -R * 0.2);
    x.lineTo(-R * 0.05, R * 0.12);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(130,100,170)';
    x.fillRect(-R * 0.22, -R * 0.05, R * 0.34, R * 0.5);
    x.strokeStyle = 'rgb(160,120,80)';
    x.lineWidth = Math.max(1.6, R * 0.07);
    x.beginPath();
    x.moveTo(R * 0.3, -R * 0.15);
    x.lineTo(R * 0.3, R * 0.45);
    x.moveTo(R * 0.3, -R * 0.15);
    x.quadraticCurveTo(R * 0.3, -R * 0.28, R * 0.18, -R * 0.24);
    x.stroke();
  }
}

const LABELS = ['Paternal', 'Patriot', 'Patriarch'];

export const patr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,30)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.94;
  x.fillStyle = 'rgb(60,110,60)';
  x.fillRect(0, ground, W, H - ground);
  // the tree, crown kept below the badge row
  const tx = W * 0.72;
  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(tx - W * 0.02, H * 0.55, W * 0.04, ground - H * 0.55);
  disc(x, tx, H * 0.48, H * 0.13, 'rgb(70,150,80)');
  disc(x, tx - W * 0.07, H * 0.53, H * 0.1, 'rgb(70,150,80)');
  disc(x, tx + W * 0.07, H * 0.53, H * 0.1, 'rgb(70,150,80)');
  const pick = smooth((tt - 2.8) / 0.3);
  const ax = tx - W * 0.09;
  const ay = H * 0.54;
  // the dad walks in and lifts the kid onto his shoulders
  const walk = smooth((tt - 0.9) / 1.0);
  const lift = smooth((tt - 2.0) / 0.6);
  const dx = lerp(W * 1.05, ax + W * 0.03, walk);
  kid(x, dx, ground, H * 0.5, 'rgb(90,140,220)', 0.6);
  const kx = lerp(ax - W * 0.02, dx, lift);
  const ky = lerp(ground, ground - H * 0.3, lift);
  const tip = still ? 0 : Math.abs(Math.sin(tt * 6)) * H * 0.015 * (1 - walk);
  kid(x, kx, ky - tip, H * 0.28, 'rgb(240,140,90)', pick);
  // the apple: on the branch, then in the kid's raised hand
  const hx = lerp(ax, kx + W * 0.03, pick);
  const hy = lerp(ay, ky - H * 0.3, pick);
  disc(x, hx, hy, H * 0.035, 'rgb(230,60,60)');
  // leaves: separate dots fluttering down after the pick
  for (let i = 0; i < 40; i++) {
    const st = 2.8 + rnd(i, 1) * 1.4;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    disc(x, tx + (rnd(i, 2) - 0.5) * W * 0.24 + Math.sin(u * 6 + i) * W * 0.015, lerp(H * 0.5, ground, u), dot(S), 'rgb(110,190,100)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
