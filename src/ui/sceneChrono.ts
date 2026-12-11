/* Chrono (time) — a ~7s story scene: a big hourglass sits on a shelf beside a wall clock; sand trickles down as separate grains while the clock hand sweeps round, and when the top runs empty the hourglass flips itself over with a bounce; then three pictograms (Chronology, Chronic, Synchronize) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeBack, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function clock(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, a: number): void {
  disc(x, cx, cy, r, 'rgb(235,235,245)');
  disc(x, cx, cy, r * 0.82, 'rgb(250,250,255)');
  x.strokeStyle = 'rgb(40,40,60)';
  x.lineWidth = Math.max(1.6, r * 0.12);
  x.beginPath();
  x.moveTo(cx, cy);
  x.lineTo(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7);
  x.moveTo(cx, cy);
  x.lineTo(cx, cy - r * 0.45);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(200,200,220)';
    x.fillRect(-R * 0.5, -R * 0.04, R, R * 0.08);
    disc(x, -R * 0.38, 0, R * 0.12, 'rgb(250,180,80)');
    disc(x, 0, 0, R * 0.12, 'rgb(120,200,140)');
    disc(x, R * 0.38, 0, R * 0.12, 'rgb(120,170,240)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(180,140,240)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.arc(0, 0, R * 0.36, 0.4, Math.PI * 2 - 0.2);
    x.stroke();
    x.fillStyle = 'rgb(180,140,240)';
    x.beginPath();
    x.moveTo(R * 0.36, R * 0.02);
    x.lineTo(R * 0.52, R * 0.3);
    x.lineTo(R * 0.18, R * 0.28);
    x.closePath();
    x.fill();
  } else {
    clock(x, -R * 0.26, 0, R * 0.24, -0.3);
    clock(x, R * 0.26, 0, R * 0.24, -0.3);
  }
}

const LABELS = ['Chronology', 'Chronic', 'Synchronize'];

export const chrono: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(22,18,28)';
  x.fillRect(0, 0, W, H);

  const shelf = H * 0.9;
  x.fillStyle = 'rgb(110,75,50)';
  x.fillRect(W * 0.2, shelf, W * 0.6, H * 0.05);
  clock(x, W * 0.7, H * 0.6, H * 0.16, -Math.PI / 2 + (tt / 7.2) * Math.PI * 2);
  // hourglass: drains, then flips with a bounce
  const gx = W * 0.4;
  const gy = shelf - H * 0.25;
  const hh = H * 0.24;
  const drain = smooth((tt - 0.5) / 3.0);
  const flip = easeBack((tt - 3.6) / 0.6);
  x.save();
  x.translate(gx, gy);
  x.rotate(Math.max(0, flip) * Math.PI);
  x.fillStyle = 'rgb(200,170,110)';
  x.fillRect(-hh * 0.55, -hh - H * 0.03, hh * 1.1, H * 0.03);
  x.fillRect(-hh * 0.55, hh, hh * 1.1, H * 0.03);
  x.fillStyle = 'rgba(200,225,255,0.35)';
  x.beginPath();
  x.moveTo(-hh * 0.45, -hh);
  x.lineTo(hh * 0.45, -hh);
  x.lineTo(hh * 0.06, 0);
  x.lineTo(hh * 0.45, hh);
  x.lineTo(-hh * 0.45, hh);
  x.lineTo(-hh * 0.06, 0);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(240,200,110)';
  const top = (1 - drain) * 0.8;
  if (top > 0.02) {
    x.beginPath();
    x.moveTo(-hh * 0.06 - hh * 0.39 * top, -hh * top);
    x.lineTo(hh * 0.06 + hh * 0.39 * top, -hh * top);
    x.lineTo(hh * 0.06, 0);
    x.lineTo(-hh * 0.06, 0);
    x.closePath();
    x.fill();
  }
  const bot = drain * 0.8;
  x.fillRect(-hh * 0.45, hh * (1 - bot), hh * 0.9, hh * bot);
  x.restore();
  // falling grains: separate dots in the neck and drifting dust round the glass
  for (let i = 0; i < 56; i++) {
    const st = 0.5 + rnd(i, 1) * 3.0;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1 || tt > 3.6) continue;
    disc(x, gx + (rnd(i, 2) - 0.5) * W * 0.12, gy + u * hh * 0.9 - (rnd(i, 3) - 0.5) * H * 0.05, dot(S), 'rgb(250,215,120)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
