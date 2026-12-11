/* Aud (hear) — a ~7s story scene: a small radio sits silent on a shelf while a kid naps on a cushion; the radio starts to play and notes drift across as separate dots, the kid wakes, cups an ear and bobs along; then three pictograms (Audio, Audience, Audible) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
    x.fillStyle = 'rgb(200,210,230)';
    x.fillRect(-R * 0.45, -R * 0.16, R * 0.22, R * 0.32);
    x.beginPath();
    x.moveTo(-R * 0.23, -R * 0.16);
    x.lineTo(R * 0.05, -R * 0.42);
    x.lineTo(R * 0.05, R * 0.42);
    x.lineTo(-R * 0.23, R * 0.16);
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.6, R * 0.09);
    x.beginPath();
    x.arc(R * 0.1, 0, R * 0.22, -0.8, 0.8);
    x.stroke();
    x.beginPath();
    x.arc(R * 0.1, 0, R * 0.38, -0.8, 0.8);
    x.stroke();
  } else if (kind === 1) {
    for (let k = 0; k < 3; k++) disc(x, (k - 1) * R * 0.33, -R * 0.05, R * 0.14, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(120,170,240)';
    x.fillRect(-R * 0.5, R * 0.12, R, R * 0.3);
  } else {
    x.fillStyle = 'rgb(250,200,150)';
    x.beginPath();
    x.ellipse(-R * 0.1, 0, R * 0.24, R * 0.38, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, -R * 0.08, -R * 0.02, R * 0.1, 'rgb(200,140,110)');
    x.strokeStyle = 'rgb(120,200,240)';
    x.lineWidth = Math.max(1.6, R * 0.09);
    x.beginPath();
    x.arc(-R * 0.1, 0, R * 0.48, -0.6, 0.6);
    x.stroke();
  }
}

const LABELS = ['Audio', 'Audience', 'Audible'];

export const aud: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,18,30)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.94;
  // radio on a shelf, right side
  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(W * 0.66, H * 0.72, W * 0.26, H * 0.04);
  const playing = smooth((tt - 1.0) / 0.3);
  const thump = still ? 0 : playing * Math.max(0, Math.sin(tt * 9)) * H * 0.01;
  x.fillStyle = 'rgb(230,120,80)';
  x.fillRect(W * 0.7, H * 0.52 - thump, W * 0.18, H * 0.2 + thump);
  disc(x, W * 0.76, H * 0.62, H * 0.06, 'rgb(60,50,50)');
  x.fillStyle = 'rgb(250,230,160)';
  x.fillRect(W * 0.81, H * 0.56, W * 0.05, H * 0.04);
  x.fillStyle = 'rgba(250,240,150,' + (0.3 + 0.7 * playing).toFixed(3) + ')';
  x.fillRect(W * 0.81, H * 0.63, W * 0.05, H * 0.03);
  // notes: separate dots drifting from the radio toward the kid
  for (let i = 0; i < 60; i++) {
    const st = 1.1 + rnd(i, 1) * 3.6;
    const u = (tt - st) / 1.4;
    if (u < 0 || u > 1) continue;
    const nx = W * 0.7 - u * W * 0.42;
    const ny = H * 0.6 + Math.sin(u * 7 + i) * H * 0.06 + (rnd(i, 2) - 0.5) * H * 0.18;
    disc(x, nx, ny, dot(S), i % 2 === 0 ? 'rgb(250,220,110)' : 'rgb(140,210,250)');
  }
  // cushion and kid: napping, then up and listening
  x.fillStyle = 'rgb(150,110,200)';
  x.fillRect(W * 0.08, floor - H * 0.06, W * 0.2, H * 0.06);
  const awake = smooth((tt - 1.8) / 0.4);
  const kx = W * 0.18;
  if (awake < 0.5) {
    disc(x, kx - W * 0.06, floor - H * 0.11, H * 0.07, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(240,140,90)';
    x.fillRect(kx - W * 0.03, floor - H * 0.15, W * 0.1, H * 0.08);
  } else {
    const bob = still ? 0 : Math.abs(Math.sin(tt * 4.5)) * H * 0.02;
    kid(x, kx, floor - H * 0.06 - bob, H * 0.42, 'rgb(240,140,90)', 1);
    x.fillStyle = 'rgb(250,200,150)';
    x.fillRect(kx + H * 0.07, floor - H * 0.06 - bob - H * 0.42, H * 0.04, H * 0.1);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
