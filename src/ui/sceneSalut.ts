/* Salut (greeting) — a ~7s story scene: two houses sit dark at dawn; the sun peeks up, both front doors swing open, two kids step out and wave big hellos to each other across the lane, with separate sparkle specks between them; then three pictograms (Salute, Salutation, Salutatorian) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function waver(x: CanvasRenderingContext2D, px: number, foot: number, s: number, col: string, wave: number, side: number): void {
  disc(x, px, foot - s * 0.85, s * 0.17, 'rgb(250,200,150)');
  x.fillStyle = col;
  x.fillRect(px - s * 0.15, foot - s * 0.66, s * 0.3, s * 0.42);
  x.fillStyle = 'rgb(60,60,90)';
  x.fillRect(px - s * 0.13, foot - s * 0.26, s * 0.1, s * 0.26);
  x.fillRect(px + s * 0.03, foot - s * 0.26, s * 0.1, s * 0.26);
  x.strokeStyle = 'rgb(250,200,150)';
  x.lineWidth = Math.max(2, s * 0.09);
  x.beginPath();
  x.moveTo(px + side * s * 0.15, foot - s * 0.6);
  const a = -Math.PI / 2 + side * (0.5 + 0.35 * wave);
  x.lineTo(px + side * s * 0.15 + Math.cos(a) * s * 0.35 * side * side, foot - s * 0.6 + Math.sin(a) * s * 0.35);
  x.stroke();
  x.strokeStyle = 'rgb(80,50,40)';
  x.lineWidth = 1.4;
  x.beginPath();
  x.arc(px, foot - s * 0.84, s * 0.08, 0.2, Math.PI - 0.2);
  x.stroke();
}

function house(x: CanvasRenderingContext2D, px: number, floor: number, s: number, col: string, door: number): void {
  x.fillStyle = col;
  x.fillRect(px - s * 0.5, floor - s * 0.7, s, s * 0.7);
  x.fillStyle = 'rgb(150,70,60)';
  x.beginPath();
  x.moveTo(px - s * 0.6, floor - s * 0.7);
  x.lineTo(px, floor - s * 1.05);
  x.lineTo(px + s * 0.6, floor - s * 0.7);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(255,220,130)';
  x.fillRect(px - s * 0.14, floor - s * 0.45, s * 0.28, s * 0.45);
  x.fillStyle = 'rgb(110,70,50)';
  x.fillRect(px - s * 0.14, floor - s * 0.45, s * 0.28 * (1 - door * 0.8), s * 0.45);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, -R * 0.1, R * 0.32, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(80,120,200)';
    x.fillRect(-R * 0.35, -R * 0.42, R * 0.7, R * 0.15);
    x.strokeStyle = 'rgb(250,200,150)';
    x.lineWidth = Math.max(2, R * 0.13);
    x.beginPath();
    x.moveTo(R * 0.55, R * 0.5);
    x.lineTo(R * 0.25, -R * 0.25);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(245,240,225)';
    x.fillRect(-R * 0.5, -R * 0.4, R, R * 0.8);
    x.strokeStyle = 'rgb(240,140,90)';
    x.lineWidth = Math.max(1.4, R * 0.08);
    x.beginPath();
    for (let k = 0; k < 3; k++) {
      x.moveTo(-R * 0.35, -R * 0.2 + k * R * 0.2);
      x.quadraticCurveTo(-R * 0.1, -R * 0.3 + k * R * 0.2, R * 0.1, -R * 0.2 + k * R * 0.2);
      x.quadraticCurveTo(R * 0.25, -R * 0.1 + k * R * 0.2, R * 0.35, -R * 0.2 + k * R * 0.2);
    }
    x.stroke();
  } else {
    x.fillStyle = 'rgb(40,40,60)';
    x.beginPath();
    x.moveTo(-R * 0.6, -R * 0.15);
    x.lineTo(0, -R * 0.45);
    x.lineTo(R * 0.6, -R * 0.15);
    x.lineTo(0, R * 0.15);
    x.closePath();
    x.fill();
    x.fillRect(-R * 0.3, -R * 0.05, R * 0.6, R * 0.35);
    x.strokeStyle = 'rgb(250,200,60)';
    x.lineWidth = Math.max(1.4, R * 0.07);
    x.beginPath();
    x.moveTo(R * 0.1, -R * 0.15);
    x.lineTo(R * 0.5, R * 0.05);
    x.lineTo(R * 0.5, R * 0.45);
    x.stroke();
  }
}

const LABELS = ['Salute', 'Salutation', 'Salutatorian'];

export const salut: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,16,34)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // dawn glow and the sun peeking up in the middle-low
  const sun = smooth((tt - 0.3) / 1.2);
  x.fillStyle = 'rgba(250,170,110,' + (0.18 * sun).toFixed(3) + ')';
  x.fillRect(0, H * 0.55, W, H * 0.45);
  disc(x, W * 0.5, floor - H * 0.05 - sun * H * 0.12, H * 0.13, 'rgb(255,200,90)');
  x.fillStyle = 'rgb(40,50,45)';
  x.fillRect(0, floor - H * 0.05, W, H * 0.05);
  const door = smooth((tt - 1.0) / 0.5);
  house(x, W * 0.12, floor - H * 0.05, H * 0.55, 'rgb(120,150,200)', door);
  house(x, W * 0.88, floor - H * 0.05, H * 0.55, 'rgb(200,160,120)', door);
  const out = smooth((tt - 1.4) / 0.7);
  const wave = still ? 0.5 : Math.sin(tt * 9);
  const waving = tt > 2.0 ? 1 : 0;
  waver(x, lerp(W * 0.12, W * 0.3, out), floor - H * 0.03, H * 0.45, 'rgb(240,140,90)', waving * wave, 1);
  waver(x, lerp(W * 0.88, W * 0.7, out), floor - H * 0.03, H * 0.45, 'rgb(120,200,140)', waving * -wave, -1);
  // hello sparkles between them: separate dots
  for (let i = 0; i < 42; i++) {
    const st = 2.0 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const side = i % 2 ? 1 : -1;
    const sx = W * 0.5 + side * W * (0.04 + rnd(i, 2) * 0.12) * (1 - u * 0.4);
    const sy = floor - H * (0.35 + rnd(i, 3) * 0.25) - u * H * 0.05;
    disc(x, sx, sy, dot(S), 'rgba(' + (i % 2 ? '255,220,130' : '200,230,255') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
