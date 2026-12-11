/* Mono (one / single) — a ~7s story scene: a meadow full of fluffy white seed heads sways at dusk; a gust blows every seed away as separate dots drifting off, until only one bright yellow flower is left standing, and a soft glow settles on it; then three pictograms (Monologue, Monolith, Monotone) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.2, -R * 0.0, R * 0.14, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(240,140,90)';
    x.fillRect(-R * 0.32, R * 0.15, R * 0.24, R * 0.32);
    x.fillStyle = 'rgb(240,245,255)';
    x.beginPath();
    x.ellipse(R * 0.22, -R * 0.25, R * 0.26, R * 0.17, 0, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.moveTo(R * 0.05, -R * 0.15);
    x.lineTo(-R * 0.04, -R * 0.02);
    x.lineTo(R * 0.12, -R * 0.12);
    x.fill();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(130,135,150)';
    x.fillRect(-R * 0.17, -R * 0.45, R * 0.34, R * 0.85);
    x.fillStyle = 'rgb(90,150,90)';
    x.fillRect(-R * 0.5, R * 0.38, R, R * 0.1);
  } else {
    x.strokeStyle = 'rgb(130,200,250)';
    x.lineWidth = Math.max(2, R * 0.1);
    x.beginPath();
    x.moveTo(-R * 0.5, 0);
    x.lineTo(R * 0.5, 0);
    x.stroke();
    x.fillStyle = 'rgb(200,205,220)';
    x.fillRect(-R * 0.48, -R * 0.35, R * 0.12, R * 0.2);
    x.beginPath();
    x.moveTo(-R * 0.36, -R * 0.35);
    x.lineTo(-R * 0.2, -R * 0.45);
    x.lineTo(-R * 0.2, -R * 0.05);
    x.lineTo(-R * 0.36, -R * 0.15);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Monologue', 'Monolith', 'Monotone'];

export const mono: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,18,30)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  x.fillStyle = 'rgb(55,95,60)';
  x.fillRect(0, ground, W, H - ground);
  const sway = still ? 0 : Math.sin(tt * 2) * W * 0.006;
  // many seed-head stems; their fluff blows off with the gust
  for (let k = 0; k < 9; k++) {
    const fx = W * (0.08 + k * 0.105);
    if (k === 4) continue;
    const top = H * (0.56 + 0.06 * rnd(k, 1));
    x.strokeStyle = 'rgb(110,160,90)';
    x.lineWidth = Math.max(1.4, H * 0.015);
    x.beginPath();
    x.moveTo(fx, ground);
    x.lineTo(fx + sway, top);
    x.stroke();
    const fluff = 1 - smooth((tt - 1.0 - rnd(k, 2) * 1.4) / 0.6);
    if (fluff > 0) disc(x, fx + sway, top, H * 0.05 * fluff, 'rgba(240,240,245,' + (0.4 + 0.5 * fluff).toFixed(3) + ')');
  }
  // the single flower that stays
  const fx = W * 0.5;
  const ft = H * 0.52;
  const glow = smooth((tt - 3.2) / 0.6);
  if (glow > 0) disc(x, fx, ft, H * 0.14 * glow, 'rgba(250,220,120,' + (0.25 * glow).toFixed(3) + ')');
  x.strokeStyle = 'rgb(110,170,90)';
  x.lineWidth = Math.max(1.8, H * 0.02);
  x.beginPath();
  x.moveTo(fx, ground);
  x.lineTo(fx + sway * 0.5, ft);
  x.stroke();
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    disc(x, fx + Math.cos(a) * H * 0.04, ft + Math.sin(a) * H * 0.04, H * 0.025, 'rgb(250,210,70)');
  }
  disc(x, fx, ft, H * 0.025, 'rgb(220,140,50)');
  // seeds: separate dots blowing off to the right
  for (let i = 0; i < 70; i++) {
    const k = i % 8;
    const idx = k >= 4 ? k + 1 : k;
    const st = 1.0 + rnd(idx, 2) * 1.4 + rnd(i, 3) * 0.4;
    const u = (tt - st) / 1.6;
    if (u < 0 || u > 1) continue;
    const sx = W * (0.08 + idx * 0.105) + u * W * 0.5 + (rnd(i, 4) - 0.5) * W * 0.04;
    const sy = H * (0.58 + 0.04 * rnd(i, 5)) - u * H * 0.14 + Math.sin(u * 6 + i) * H * 0.03;
    disc(x, sx, sy, dot(S), 'rgba(245,245,250,' + (1 - u * 0.6).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
