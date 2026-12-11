/* Gran (grain) — a ~7s story scene: tall stalks sway in a dark field, their heads turn gold, then
   they shake and separate kernels patter down into a growing heap; then three pictograms
   (granola, granary, pomegranate) snap together. No words unless opts.reveal; reduced motion is
   one calm frame. */

import { TAU, disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function stalk(x: CanvasRenderingContext2D, px: number, gy: number, h: number, sway: number, c: string): void {
  const tx = px + sway;
  x.strokeStyle = 'rgb(170,150,80)';
  x.lineWidth = Math.max(1.5, h * 0.03);
  x.beginPath();
  x.moveTo(px, gy);
  x.quadraticCurveTo(px, gy - h * 0.5, tx, gy - h);
  x.stroke();
  for (let k = 0; k < 5; k++) {
    for (const sx of [-1, 1]) {
      x.fillStyle = c;
      x.beginPath();
      x.ellipse(tx + sx * h * 0.04, gy - h - k * h * 0.07, h * 0.04, h * 0.022, sx * 0.6, 0, TAU);
      x.fill();
    }
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(140,200,250)';
    x.beginPath();
    x.arc(0, 0, R * 0.55, 0, Math.PI);
    x.fill();
    for (let k = 0; k < 9; k++) disc(x, -R * 0.4 + (k % 5) * R * 0.2, -R * 0.02 - Math.floor(k / 5) * R * 0.12, R * 0.08, 'rgb(' + ['220,170,90', '240,80,90', '200,140,70'][k % 3] + ')');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,70,60)';
    x.fillRect(-R * 0.45, -R * 0.1, R * 0.9, R * 0.6);
    x.beginPath();
    x.moveTo(-R * 0.55, -R * 0.08);
    x.lineTo(0, -R * 0.55);
    x.lineTo(R * 0.55, -R * 0.08);
    x.fill();
    x.fillStyle = 'rgb(240,230,210)';
    x.fillRect(-R * 0.15, R * 0.15, R * 0.3, R * 0.35);
  } else {
    disc(x, 0, R * 0.08, R * 0.45, 'rgb(210,50,70)');
    x.fillStyle = 'rgb(210,50,70)';
    x.beginPath();
    x.moveTo(-R * 0.15, -R * 0.3);
    x.lineTo(-R * 0.1, -R * 0.55);
    x.lineTo(0, -R * 0.38);
    x.lineTo(R * 0.1, -R * 0.55);
    x.lineTo(R * 0.15, -R * 0.3);
    x.fill();
    for (let k = 0; k < 6; k++) disc(x, Math.cos(k) * R * 0.2, R * 0.08 + Math.sin(k) * R * 0.2, R * 0.06, 'rgb(255,170,180)');
  }
}

const LABELS = ['Granola', 'Granary', 'Pomegranate'];

export const gran: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,14,10)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.94;
  const gold = smooth((tt - 0.5) / 1.2);
  const c = 'rgb(' + Math.round(lerp(120, 240, gold)) + ',' + Math.round(lerp(170, 190, gold)) + ',' + Math.round(lerp(90, 80, gold)) + ')';
  const shake = tt > 1.8 && tt < 3.2 ? Math.sin(tt * 18) * H * 0.03 : 0;
  for (let k = 0; k < 7; k++) {
    const px = W * (0.08 + k * 0.08);
    stalk(x, px, gy, H * (0.5 + (k % 3) * 0.06), Math.sin(tt * 1.5 + k) * H * 0.04 + shake, c);
  }
  // kernels patter down into a heap on the right
  const hx = W * 0.78;
  const heap = smooth((tt - 2.0) / 1.6);
  x.fillStyle = 'rgb(230,185,90)';
  x.beginPath();
  x.ellipse(hx, gy, W * 0.12 * heap + 1, H * 0.16 * heap + 1, 0, Math.PI, 0);
  x.fill();
  for (let i = 0; i < 22; i++) {
    const st = 1.9 + i * 0.07;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const sx = W * (0.08 + (i % 7) * 0.08);
    disc(x, lerp(sx, hx + (rnd(i, 1) - 0.5) * W * 0.1, u), lerp(gy - H * 0.55, gy - H * 0.12 * heap, u) - Math.sin(u * Math.PI) * H * 0.2 + rnd(i, 2) * 3, dot(S), 'rgb(245,200,100)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
