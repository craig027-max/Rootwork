/* Clam (shout) — a ~7s story scene: a quiet tree full of sleeping birds; a kid on a hill cups both hands, big sound rings burst out, and the birds scatter in surprise with separate leaf specks; then three pictograms (Exclaim, Proclaim, Clamor) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function megaphone(x: CanvasRenderingContext2D, R: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(-R * 0.5, -R * 0.15);
  x.lineTo(R * 0.4, -R * 0.5);
  x.lineTo(R * 0.4, R * 0.5);
  x.lineTo(-R * 0.5, R * 0.15);
  x.closePath();
  x.fill();
  x.fillRect(-R * 0.62, -R * 0.15, R * 0.14, R * 0.3);
}

function bird(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number): void {
  x.strokeStyle = 'rgb(230,230,240)';
  x.lineWidth = Math.max(1.6, s * 0.18);
  x.beginPath();
  x.moveTo(px - s, py - s * 0.6 * flap);
  x.quadraticCurveTo(px - s * 0.4, py - s * 0.1, px, py);
  x.quadraticCurveTo(px + s * 0.4, py - s * 0.1, px + s, py - s * 0.6 * flap);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,210,90)';
    x.beginPath();
    x.moveTo(-R * 0.14, -R * 0.6);
    x.lineTo(R * 0.14, -R * 0.6);
    x.lineTo(R * 0.07, R * 0.2);
    x.lineTo(-R * 0.07, R * 0.2);
    x.closePath();
    x.fill();
    disc(x, 0, R * 0.45, R * 0.12, 'rgb(250,210,90)');
  } else if (kind === 1) {
    megaphone(x, R, 'rgb(120,200,240)');
  } else {
    x.fillStyle = 'rgb(220,90,90)';
    x.fillRect(-R * 0.45, -R * 0.2, R * 0.9, R * 0.55);
    x.fillStyle = 'rgb(240,230,210)';
    x.beginPath();
    x.ellipse(0, -R * 0.2, R * 0.45, R * 0.14, 0, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgb(200,160,110)';
    x.lineWidth = Math.max(1.6, R * 0.09);
    x.beginPath();
    x.moveTo(-R * 0.6, -R * 0.65);
    x.lineTo(-R * 0.15, -R * 0.25);
    x.moveTo(R * 0.6, -R * 0.65);
    x.lineTo(R * 0.15, -R * 0.25);
    x.stroke();
  }
}

const LABELS = ['Exclaim', 'Proclaim', 'Clamor'];

export const clam: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,12,26)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // hill and kid on the left
  x.fillStyle = 'rgb(40,70,50)';
  x.beginPath();
  x.ellipse(W * 0.14, floor + H * 0.1, W * 0.2, H * 0.3, 0, Math.PI, 0);
  x.fill();
  const kx = W * 0.1;
  const kf = floor - H * 0.06;
  disc(x, kx, kf - H * 0.4, H * 0.09, 'rgb(250,200,150)');
  x.fillStyle = 'rgb(240,140,90)';
  x.fillRect(kx - H * 0.08, kf - H * 0.3, H * 0.16, H * 0.22);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(kx - H * 0.07, kf - H * 0.08, H * 0.05, H * 0.08);
  x.fillRect(kx + H * 0.02, kf - H * 0.08, H * 0.05, H * 0.08);
  const cup = smooth((tt - 0.8) / 0.4);
  disc(x, kx + H * 0.06 + cup * H * 0.04, kf - H * 0.38, H * 0.035, 'rgb(250,200,150)');
  disc(x, kx + H * 0.06 + cup * H * 0.04, kf - H * 0.44, H * 0.035, 'rgb(250,200,150)');
  // sound rings burst out to the right
  x.strokeStyle = 'rgba(250,220,120,0.9)';
  for (let k = 0; k < 4; k++) {
    const u = (tt - 1.3 - k * 0.25) / 1.0;
    if (u < 0 || u > 1) continue;
    x.lineWidth = Math.max(2, H * 0.03) * (1 - u * 0.6);
    x.globalAlpha = 1 - u;
    x.beginPath();
    x.arc(kx + H * 0.12, kf - H * 0.41, H * 0.08 + u * W * 0.4, -0.5, 0.5);
    x.stroke();
    x.globalAlpha = 1;
  }
  // the tree on the right
  const tx = W * 0.8;
  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(tx - W * 0.015, floor - H * 0.3, W * 0.03, H * 0.3);
  disc(x, tx, floor - H * 0.37, H * 0.16, 'rgb(50,120,70)');
  disc(x, tx - W * 0.06, floor - H * 0.38, H * 0.14, 'rgb(60,140,80)');
  disc(x, tx + W * 0.06, floor - H * 0.38, H * 0.14, 'rgb(60,140,80)');
  // birds: asleep on the tree, then scattering
  const fly = smooth((tt - 2.0) / 1.6);
  for (let b = 0; b < 4; b++) {
    const bx0 = tx + (b - 1.5) * W * 0.04;
    const by0 = floor - H * (0.42 + (b % 2) * 0.06);
    const bx = lerp(bx0, bx0 + (b - 1.5) * W * 0.08 + W * 0.05, fly);
    const by = lerp(by0, H * (0.42 + (b % 2) * 0.1), fly);
    bird(x, bx, by, H * 0.06, fly > 0 && !still ? Math.abs(Math.sin(tt * 12 + b)) : 0.4);
  }
  // shaken leaves: separate dots
  for (let i = 0; i < 60; i++) {
    const st = 1.9 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 1.5;
    if (u < 0 || u > 1) continue;
    const lx = tx + (rnd(i, 2) - 0.5) * W * 0.22 + Math.sin(u * 6 + i) * W * 0.02;
    const ly = floor - H * (0.5 - rnd(i, 3) * 0.2) + u * H * 0.35;
    disc(x, lx, ly, dot(S), 'rgba(' + (i % 2 ? '120,210,120' : '200,230,140') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
