/* Greg (flock) — a ~7s story scene: a single sheep stands alone on a hill and bleats; one by one other sheep trot in from both sides, kicking up dust as separate dots, and they all huddle together in a fluffy bunch; then three pictograms (Congregate, Gregarious, Segregate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function sheep(x: CanvasRenderingContext2D, px: number, py: number, s: number, face: number): void {
  disc(x, px - s * 0.25, py, s * 0.3, 'rgb(240,240,245)');
  disc(x, px + s * 0.2, py, s * 0.3, 'rgb(240,240,245)');
  disc(x, px, py - s * 0.15, s * 0.32, 'rgb(250,250,252)');
  x.fillStyle = 'rgb(50,50,60)';
  x.fillRect(px - s * 0.3, py + s * 0.15, s * 0.1, s * 0.3);
  x.fillRect(px + s * 0.2, py + s * 0.15, s * 0.1, s * 0.3);
  disc(x, px + face * s * 0.48, py - s * 0.1, s * 0.17, 'rgb(60,60,70)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      disc(x, Math.cos(a) * R * 0.32, Math.sin(a) * R * 0.32, R * 0.14, 'rgb(250,200,150)');
    }
    disc(x, 0, 0, R * 0.12, 'rgb(250,210,90)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,245,255)';
    x.beginPath();
    x.ellipse(-R * 0.18, -R * 0.15, R * 0.3, R * 0.2, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgb(250,210,90)';
    x.beginPath();
    x.ellipse(R * 0.18, R * 0.18, R * 0.3, R * 0.2, 0, 0, Math.PI * 2);
    x.fill();
  } else {
    disc(x, -R * 0.32, 0, R * 0.14, 'rgb(250,200,150)');
    disc(x, R * 0.32, 0, R * 0.14, 'rgb(250,200,150)');
    x.fillStyle = 'rgb(180,140,100)';
    x.fillRect(-R * 0.05, -R * 0.45, R * 0.1, R * 0.9);
    x.fillRect(-R * 0.15, -R * 0.25, R * 0.3, R * 0.07);
    x.fillRect(-R * 0.15, R * 0.15, R * 0.3, R * 0.07);
  }
}

const LABELS = ['Congregate', 'Gregarious', 'Segregate'];

export const greg: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,32)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.9;
  x.fillStyle = 'rgb(60,110,60)';
  x.beginPath();
  x.ellipse(W * 0.5, ground + H * 0.25, W * 0.6, H * 0.4, 0, Math.PI, 0);
  x.fill();
  const s = H * 0.16;
  const gy = ground - H * 0.14;
  // the others trot in from both sides, one at a time
  const homes = [-0.12, 0.12, -0.22, 0.22];
  for (let k = 0; k < 4; k++) {
    const arrive = smooth((tt - 0.8 - k * 0.5) / 1.0);
    const fromX = homes[k] ?? 0;
    const startX = fromX < 0 ? -0.1 : 1.1;
    const sx = lerp(W * startX, W * (0.5 + fromX), arrive);
    const hop = still || arrive >= 1 ? 0 : Math.abs(Math.sin(tt * 10 + k)) * H * 0.02;
    sheep(x, sx, gy + (k > 1 ? H * 0.03 : 0) - hop, s, fromX < 0 ? 1 : -1);
  }
  sheep(x, W * 0.5, gy - H * 0.02, s * 1.05, 1);
  // dust: separate dots kicked up behind each trotting sheep
  for (let i = 0; i < 60; i++) {
    const k = i % 4;
    const st = 0.8 + k * 0.5 + rnd(i, 1) * 0.9;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    const fromX = homes[k] ?? 0;
    const startX = fromX < 0 ? -0.1 : 1.1;
    const g = smooth((st - 0.8 - k * 0.5) / 1.0);
    const dx = lerp(W * startX, W * (0.5 + fromX), g) - Math.sign(fromX) * -W * 0.04;
    disc(x, dx + (rnd(i, 2) - 0.5) * W * 0.05, gy + s * 0.4 - u * H * 0.08, dot(S), 'rgba(190,170,130,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
