/* Corn (horn) — a ~7s story scene: a curling spiral glints in the dark, then a great curved horn
   tips over and tumbles out separate fruits and grains in a heap; then three pictograms
   (unicorn, cornucopia, Capricorn) snap together. No words unless opts.reveal; reduced motion is
   one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function horn(x: CanvasRenderingContext2D, px: number, py: number, s: number, rot: number): void {
  x.save();
  x.translate(px, py);
  x.rotate(rot);
  x.fillStyle = 'rgb(220,170,90)';
  x.beginPath();
  x.moveTo(-s * 0.6, -s * 0.1);
  x.quadraticCurveTo(-s * 0.4, -s * 0.5, s * 0.1, -s * 0.35);
  x.lineTo(s * 0.5, -s * 0.45);
  x.lineTo(s * 0.5, s * 0.25);
  x.lineTo(s * 0.1, s * 0.15);
  x.quadraticCurveTo(-s * 0.3, s * 0.1, -s * 0.6, -s * 0.1);
  x.fill();
  x.strokeStyle = 'rgb(170,120,60)';
  x.lineWidth = Math.max(1.5, s * 0.03);
  for (let k = 0; k < 4; k++) {
    const hx = -s * 0.35 + k * s * 0.2;
    x.beginPath();
    x.moveTo(hx, -s * (0.32 + k * 0.03));
    x.quadraticCurveTo(hx + s * 0.06, -s * 0.05, hx, s * (0.08 + k * 0.03));
    x.stroke();
  }
  disc(x, s * 0.5, -s * 0.1, s * 0.12, 'rgb(90,60,30)');
  x.restore();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(245,245,250)';
    x.beginPath();
    x.ellipse(0, R * 0.1, R * 0.28, R * 0.38, 0.4, 0, TAU);
    x.fill();
    disc(x, R * 0.2, R * 0.4, R * 0.18, 'rgb(245,245,250)');
    x.fillStyle = 'rgb(255,200,60)';
    x.beginPath();
    x.moveTo(-R * 0.15, -R * 0.2);
    x.lineTo(-R * 0.35, -R * 0.65);
    x.lineTo(R * 0.0, -R * 0.25);
    x.fill();
    disc(x, R * 0.05, R * 0.0, R * 0.05, 'rgb(30,30,40)');
  } else if (kind === 1) {
    horn(x, -R * 0.1, 0, R * 0.9, 0);
    disc(x, R * 0.45, R * 0.05, R * 0.12, 'rgb(240,80,80)');
    disc(x, R * 0.5, R * 0.3, R * 0.1, 'rgb(250,200,60)');
  } else {
    const pts: [number, number][] = [[-0.5, -0.3], [-0.2, -0.1], [0.1, 0.25], [0.45, 0.1], [0.3, -0.35]];
    x.strokeStyle = 'rgba(255,230,140,0.6)';
    x.lineWidth = R * 0.04;
    x.beginPath();
    pts.forEach(([a, b], k) => (k === 0 ? x.moveTo(a * R, b * R) : x.lineTo(a * R, b * R)));
    x.stroke();
    for (const [a, b] of pts) disc(x, a * R, b * R, R * 0.08, 'rgb(255,230,140)');
  }
}

const LABELS = ['Unicorn', 'Cornucopia', 'Capricorn'];
const FRUIT = ['240,80,80', '250,200,60', '150,90,200', '120,200,90', '250,140,50'];

export const corn: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,12,10)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.94;
  const hx = W * 0.38;
  const hy = H * 0.6;
  const s = H * 0.7;
  if (tt < 1.0) glow(x, hx, hy, s * 0.5, '255,210,120', 0.5 * (1 - tt));
  const tip = smooth((tt - 0.9) / 0.6);
  horn(x, hx, hy, s, lerp(-0.6, 0.35, tip));
  // fruits tumble out of the mouth: separate dots, then settle in a heap
  for (let i = 0; i < 20; i++) {
    const st = 1.4 + i * 0.09;
    const u = Math.min(1, (tt - st) / 0.7);
    if (u < 0) continue;
    const mx = hx + Math.cos(0.35) * s * 0.5;
    const my = hy + Math.sin(0.35) * s * 0.5;
    const ex = mx + W * (0.05 + rnd(i, 1) * 0.25);
    const ey = gy - (i % 4) * H * 0.04 - rnd(i, 2) * 3;
    const px = lerp(mx, ex, u);
    const py = lerp(my, ey, u) - Math.sin(u * Math.PI) * H * 0.1;
    disc(x, px, py, u < 1 ? dot(S) : H * 0.035, 'rgb(' + (FRUIT[i % 5] ?? '255,255,255') + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
