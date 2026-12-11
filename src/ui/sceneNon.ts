/* Non (not) — a ~7s story scene: a hamster wheel sits still in the dark; a hamster hops in and starts running, the wheel spins faster and faster and never stops, tossing out separate sparkle specks; then three pictograms (Nonfiction, Nonsense, Nonstop) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(120,170,240)';
    x.fillRect(-R * 0.5, -R * 0.45, R * 0.75, R * 0.9);
    x.strokeStyle = 'rgb(250,250,250)';
    x.lineWidth = Math.max(1.6, R * 0.08);
    x.beginPath();
    x.arc(R * 0.15, R * 0.05, R * 0.22, 0, Math.PI * 2);
    x.moveTo(R * 0.31, R * 0.21);
    x.lineTo(R * 0.55, R * 0.45);
    x.stroke();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(240,150,200)';
    x.lineWidth = Math.max(1.6, R * 0.09);
    x.beginPath();
    x.moveTo(-R * 0.5, R * 0.2);
    for (let i = 1; i <= 10; i++) x.lineTo(-R * 0.5 + i * R * 0.1, Math.sin(i * 2.3) * R * 0.4);
    x.stroke();
  } else {
    x.strokeStyle = 'rgb(140,230,160)';
    x.lineWidth = Math.max(2, R * 0.12);
    x.beginPath();
    x.arc(0, 0, R * 0.42, 0.3, Math.PI * 2 - 0.3);
    x.stroke();
    x.fillStyle = 'rgb(140,230,160)';
    x.beginPath();
    x.moveTo(R * 0.42, -R * 0.35);
    x.lineTo(R * 0.6, -R * 0.05);
    x.lineTo(R * 0.25, -R * 0.08);
    x.fill();
  }
}

const LABELS = ['Nonfiction', 'Nonsense', 'Nonstop'];

export const nonPre: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,14,24)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const wx = W * 0.5;
  const wy = floor - H * 0.3;
  const wr = H * 0.26;
  // stand
  x.strokeStyle = 'rgb(150,150,170)';
  x.lineWidth = Math.max(2, H * 0.025);
  x.beginPath();
  x.moveTo(wx - wr * 0.7, floor);
  x.lineTo(wx, wy);
  x.lineTo(wx + wr * 0.7, floor);
  x.stroke();
  // the wheel spins up (angle grows faster and faster)
  const run = Math.max(0, tt - 1.2);
  const ang = still ? 0.6 : run * run * 1.2;
  x.strokeStyle = 'rgb(200,205,225)';
  x.lineWidth = Math.max(2.4, H * 0.03);
  x.beginPath();
  x.arc(wx, wy, wr, 0, Math.PI * 2);
  x.stroke();
  x.lineWidth = Math.max(1.4, H * 0.015);
  x.beginPath();
  for (let k = 0; k < 8; k++) {
    const a = ang + k * Math.PI / 4;
    x.moveTo(wx, wy);
    x.lineTo(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr);
  }
  x.stroke();
  // the hamster hops in, then runs at the bottom of the wheel
  const hopIn = smooth((tt - 0.4) / 0.7);
  const hx = hopIn < 1 ? W * 0.15 + (wx - W * 0.15) * hopIn : wx + (still ? 0 : Math.sin(tt * 20) * H * 0.01);
  const hy = (hopIn < 1 ? floor - H * 0.06 : wy + wr - H * 0.09) - Math.sin(hopIn * Math.PI) * H * 0.15;
  x.fillStyle = 'rgb(230,170,110)';
  x.beginPath();
  x.ellipse(hx, hy, H * 0.1, H * 0.07, 0, 0, Math.PI * 2);
  x.fill();
  disc(x, hx + H * 0.08, hy - H * 0.04, H * 0.05, 'rgb(230,170,110)');
  disc(x, hx + H * 0.06, hy - H * 0.09, H * 0.025, 'rgb(240,190,170)');
  disc(x, hx + H * 0.1, hy - H * 0.05, H * 0.012, 'rgb(30,25,25)');
  disc(x, hx - H * 0.02, hy - H * 0.01, H * 0.035, 'rgb(250,240,225)');
  // sparkles flung off the spinning rim: separate dots
  for (let i = 0; i < 46; i++) {
    const st = 1.6 + rnd(i, 1) * 3.0;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const a = rnd(i, 2) * Math.PI * 2;
    const d = wr + u * H * (0.1 + rnd(i, 3) * 0.2);
    const sy = wy + Math.sin(a) * d;
    if (sy < H * 0.36) continue;
    disc(x, wx + Math.cos(a) * d * 1.3, sy, dot(S), 'rgba(' + (i % 2 ? '255,220,130' : '200,230,255') + ',' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
