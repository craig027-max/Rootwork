/* Termin (border) — a ~7s story scene: a headlight glows far off in the dark, a little train chugs
   along the track puffing separate smoke dots, slows, and buffers up gently at the striped stop at
   the very end of the line, where a lamp flicks on; then three pictograms (Terminal, Determine,
   Terminus) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // a departures board
    x.fillStyle = 'rgb(40,50,70)';
    x.fillRect(-R * 0.6, -R * 0.4, R * 1.2, R * 0.8);
    x.fillStyle = 'rgb(250,200,70)';
    for (let k = 0; k < 3; k++) {
      x.fillRect(-R * 0.48, -R * 0.28 + k * R * 0.22, R * 0.5, R * 0.1);
      x.fillRect(R * 0.12, -R * 0.28 + k * R * 0.22, R * 0.3, R * 0.1);
    }
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.55, 'rgb(240,90,80)');
    disc(x, 0, 0, R * 0.38, 'rgb(250,250,255)');
    disc(x, 0, 0, R * 0.2, 'rgb(240,90,80)');
    x.strokeStyle = 'rgb(60,50,40)';
    x.lineWidth = Math.max(1.4, R * 0.09);
    x.beginPath();
    x.moveTo(R * 0.6, -R * 0.6);
    x.lineTo(0, 0);
    x.stroke();
  } else {
    // buffer stop at the end of a track
    x.strokeStyle = 'rgb(170,170,190)';
    x.lineWidth = Math.max(1.4, R * 0.09);
    x.beginPath();
    x.moveTo(-R * 0.6, R * 0.35);
    x.lineTo(R * 0.3, R * 0.35);
    x.stroke();
    x.fillStyle = 'rgb(240,90,80)';
    x.fillRect(R * 0.15, -R * 0.3, R * 0.4, R * 0.55);
    x.fillStyle = 'rgb(250,250,255)';
    x.fillRect(R * 0.15, -R * 0.12, R * 0.4, R * 0.12);
  }
}

const LABELS = ['Terminal', 'Determine', 'Terminus'];

export const termin: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,10,22)';
  x.fillRect(0, 0, W, H);

  const rail = H * 0.86;
  x.fillStyle = 'rgb(80,70,60)';
  for (let k = 0; k < 18; k++) x.fillRect(k * W * 0.06, rail - H * 0.01, W * 0.02, H * 0.06);
  x.strokeStyle = 'rgb(170,170,190)';
  x.lineWidth = Math.max(2, 2 * S);
  x.beginPath();
  x.moveTo(0, rail);
  x.lineTo(W * 0.94, rail);
  x.stroke();
  // the striped buffer stop at the end of the line
  const bx = W * 0.92;
  x.fillStyle = 'rgb(240,90,80)';
  x.fillRect(bx, rail - H * 0.26, W * 0.04, H * 0.26);
  x.fillStyle = 'rgb(250,250,255)';
  x.fillRect(bx, rail - H * 0.18, W * 0.04, H * 0.05);
  // the lamp at the stop flicks on when the train arrives
  const arrive = 3.4;
  const lamp = smooth((tt - arrive - 0.1) / 0.2);
  x.fillStyle = 'rgb(90,90,110)';
  x.fillRect(bx + W * 0.045, rail - H * 0.55, 3, H * 0.55);
  if (lamp > 0.01) glow(x, bx + W * 0.046, rail - H * 0.55, H * 0.3, '255,210,120', 0.6 * lamp);
  disc(x, bx + W * 0.046, rail - H * 0.55, H * 0.04, lamp > 0.5 ? 'rgb(255,220,130)' : 'rgb(80,70,60)');
  // the train chugs in and eases to a stop
  const run = easeOut((tt - 0.9) / (arrive - 0.9));
  const len = W * 0.36;
  const front = lerp(-W * 0.05, bx - 2, run);
  const cy = rail - H * 0.06;
  if (tt < 0.9) {
    const a = smooth((tt - 0.3) / 0.4);
    glow(x, W * 0.02, cy - H * 0.12, H * 0.2, '255,230,150', 0.6 * a);
  } else {
    // two cars and the engine
    x.fillStyle = 'rgb(80,140,220)';
    x.fillRect(front - len, cy - H * 0.2, len * 0.42, H * 0.2);
    x.fillStyle = 'rgb(230,90,80)';
    x.fillRect(front - len * 0.55, cy - H * 0.22, len * 0.55, H * 0.22);
    x.fillRect(front - len * 0.2, cy - H * 0.36, len * 0.14, H * 0.14);
    x.fillStyle = 'rgb(255,230,150)';
    x.fillRect(front - len * 0.5, cy - H * 0.16, len * 0.12, H * 0.07);
    disc(x, front - 3, cy - H * 0.12, H * 0.03, 'rgb(255,240,180)');
    for (const wx of [front - len * 0.85, front - len * 0.65, front - len * 0.45, front - len * 0.15]) disc(x, wx, cy, H * 0.05, 'rgb(40,40,50)');
  }
  // smoke puffs: separate dots, more while running
  for (let i = 0; i < 30; i++) {
    const st = 0.9 + rnd(i, 1) * 2.8;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const ox = lerp(-W * 0.05, bx - 2, easeOut((st - 0.9) / (arrive - 0.9))) - len * 0.13;
    disc(x, ox - u * W * (0.04 + rnd(i, 2) * 0.06), cy - H * 0.36 - u * H * (0.15 + rnd(i, 3) * 0.2), dot(S), 'rgba(220,220,230,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
