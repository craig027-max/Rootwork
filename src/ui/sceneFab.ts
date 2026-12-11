/* Fab (legend) — a ~7s story scene: thick mist hides a mountain; the mist thins, a castle on a cloud glows into view, and a winged horse sweeps past it trailing separate stardust specks; then three pictograms (Fable, Fabulous, Confabulate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function bubble(x: CanvasRenderingContext2D, px: number, py: number, r: number, col: string, tail: number): void {
  x.fillStyle = col;
  x.beginPath();
  x.ellipse(px, py, r, r * 0.7, 0, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.moveTo(px + tail * r * 0.3, py + r * 0.4);
  x.lineTo(px + tail * r * 0.7, py + r * 1.0);
  x.lineTo(px + tail * r * 0.6, py + r * 0.3);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,140,60)';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.45);
    x.lineTo(-R * 0.25, -R * 0.05);
    x.lineTo(0, R * 0.5);
    x.lineTo(R * 0.25, -R * 0.05);
    x.lineTo(R * 0.5, -R * 0.45);
    x.lineTo(R * 0.2, -R * 0.2);
    x.lineTo(-R * 0.2, -R * 0.2);
    x.closePath();
    x.fill();
    disc(x, -R * 0.14, -R * 0.02, R * 0.06, 'rgb(30,25,35)');
    disc(x, R * 0.14, -R * 0.02, R * 0.06, 'rgb(30,25,35)');
    disc(x, 0, R * 0.42, R * 0.07, 'rgb(30,25,35)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,220,120)';
    x.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4;
      const d = i % 2 ? R * 0.18 : R * 0.6;
      if (i === 0) x.moveTo(Math.cos(a) * d, Math.sin(a) * d);
      else x.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    x.closePath();
    x.fill();
  } else {
    bubble(x, -R * 0.22, -R * 0.15, R * 0.35, 'rgb(150,210,250)', -1);
    bubble(x, R * 0.25, R * 0.05, R * 0.32, 'rgb(250,190,140)', 1);
  }
}

const LABELS = ['Fable', 'Fabulous', 'Confabulate'];

export const fab: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,12,32)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  // the mountain
  x.fillStyle = 'rgb(50,50,80)';
  x.beginPath();
  x.moveTo(W * 0.05, floor);
  x.lineTo(W * 0.3, H * 0.45);
  x.lineTo(W * 0.55, floor);
  x.closePath();
  x.fill();
  // the castle on a cloud, on the right
  const glow = smooth((tt - 1.0) / 1.0);
  const cx = W * 0.76;
  const cy = H * 0.72;
  x.globalAlpha = 0.25 + 0.75 * glow;
  disc(x, cx - W * 0.07, cy, H * 0.1, 'rgb(230,230,245)');
  disc(x, cx, cy - H * 0.03, H * 0.13, 'rgb(240,240,250)');
  disc(x, cx + W * 0.07, cy, H * 0.1, 'rgb(230,230,245)');
  x.fillStyle = 'rgb(200,160,240)';
  x.fillRect(cx - W * 0.05, cy - H * 0.3, W * 0.1, H * 0.2);
  x.fillRect(cx - W * 0.07, cy - H * 0.38, W * 0.03, H * 0.28);
  x.fillRect(cx + W * 0.04, cy - H * 0.38, W * 0.03, H * 0.28);
  disc(x, cx, cy - H * 0.17, H * 0.03, 'rgb(255,230,140)');
  x.globalAlpha = 1;
  // the winged horse sweeps across low
  const fly = smooth((tt - 1.8) / 2.0);
  if (fly > 0.01 && fly < 0.999) {
    const hx = lerp(W * 0.05, W * 0.95, fly);
    const hy = H * 0.62 + Math.sin(fly * 5) * H * 0.04;
    const flap = still ? 0.5 : Math.sin(tt * 12);
    x.fillStyle = 'rgb(245,245,255)';
    x.beginPath();
    x.ellipse(hx, hy, W * 0.045, H * 0.06, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, hx + W * 0.05, hy - H * 0.07, H * 0.04, 'rgb(245,245,255)');
    x.fillRect(hx - W * 0.03, hy, W * 0.008, H * 0.1);
    x.fillRect(hx + W * 0.02, hy, W * 0.008, H * 0.1);
    x.fillStyle = 'rgb(190,210,255)';
    x.beginPath();
    x.moveTo(hx - W * 0.02, hy - H * 0.03);
    x.lineTo(hx - W * 0.04, hy - H * 0.03 - H * 0.16 * flap);
    x.lineTo(hx + W * 0.025, hy - H * 0.03);
    x.fill();
  }
  // the mist thins away
  const mist = 1 - smooth((tt - 0.6) / 1.4);
  if (mist > 0.01) {
    x.fillStyle = 'rgba(150,150,180,' + (0.85 * mist).toFixed(3) + ')';
    x.fillRect(0, H * 0.35, W, H * 0.65);
  }
  // stardust behind the horse: separate dots
  for (let i = 0; i < 44; i++) {
    const st = 1.9 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const ff = smooth((st - 1.8) / 2.0);
    const sx = lerp(W * 0.05, W * 0.95, ff) - W * 0.04 + (rnd(i, 2) - 0.5) * W * 0.06;
    const sy = H * 0.62 + (rnd(i, 3) - 0.5) * H * 0.2 + u * H * 0.1;
    disc(x, sx, sy, dot(S), 'rgba(' + (i % 2 ? '255,230,150' : '200,220,255') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
