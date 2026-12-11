/* Gel (freeze) — a ~7s story scene: a bowl of pink liquid sloshes in the dark, a cold gust blows
   separate snowflakes across, frost creeps up the bowl, and the liquid sets into a wobbly dome
   that jiggles while a scoop of gelato pops onto a cone; then three pictograms (Gelato, Gelatin,
   Gel) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function cone(x: CanvasRenderingContext2D, px: number, py: number, s: number, scoop: number): void {
  x.fillStyle = 'rgb(220,170,100)';
  x.beginPath();
  x.moveTo(px - s * 0.4, py);
  x.lineTo(px, py + s * 1.0);
  x.lineTo(px + s * 0.4, py);
  x.closePath();
  x.fill();
  if (scoop > 0.01) disc(x, px, py - s * 0.15 * scoop, s * 0.42 * scoop, 'rgb(250,150,190)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) cone(x, 0, -R * 0.05, R * 0.6, 1);
  else if (kind === 1) {
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.6, R * 0.38, R * 1.2, R * 0.12);
    x.fillStyle = 'rgb(230,70,90)';
    x.beginPath();
    x.ellipse(0, R * 0.38, R * 0.45, R * 0.7, 0, Math.PI, 0);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,0.6)';
    x.fillRect(-R * 0.25, -R * 0.1, R * 0.08, R * 0.35);
  } else {
    x.fillStyle = 'rgb(200,210,230)';
    x.fillRect(-R * 0.55, -R * 0.2, R * 0.75, R * 0.4);
    x.fillStyle = 'rgb(80,110,200)';
    x.fillRect(R * 0.2, -R * 0.12, R * 0.15, R * 0.24);
    x.fillStyle = 'rgb(110,220,150)';
    x.beginPath();
    x.ellipse(R * 0.5, R * 0.05, R * 0.14, R * 0.18, 0, 0, Math.PI * 2);
    x.fill();
  }
}

const LABELS = ['Gelato', 'Gelatin', 'Gel'];

export const gel: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,8,24)';
  x.fillRect(0, 0, W, H);
  const cold = smooth((tt - 1.0) / 1.4);
  if (cold > 0.01) glow(x, W * 0.1, H * 0.5, W * 0.4, '150,210,255', 0.25 * cold);
  const bx = W * 0.62;
  const by = H * 0.82;
  const bw = H * 0.32;
  // liquid sloshes, then sets into a dome that jiggles
  const set = smooth((tt - 2.6) / 0.7);
  const jig = tt > 3.3 ? Math.sin((tt - 3.3) * 14) * Math.exp(-(tt - 3.3) * 1.3) : 0;
  const domeH = lerp(H * 0.04, H * 0.34, set);
  x.fillStyle = 'rgb(235,80,120)';
  x.beginPath();
  if (set < 0.05) {
    x.moveTo(bx - bw * 0.95, by);
    for (let k = 0; k <= 16; k++) {
      const px = bx - bw * 0.95 + (k / 16) * bw * 1.9;
      x.lineTo(px, by - domeH + Math.sin(k * 0.9 + tt * 6) * H * 0.02);
    }
    x.lineTo(bx + bw * 0.95, by);
    x.closePath();
  } else {
    x.ellipse(bx, by, bw * 0.95 * (1 - jig * 0.1), domeH * (1 + jig * 0.12), 0, Math.PI, 0);
  }
  x.fill();
  if (set > 0.3) {
    x.fillStyle = 'rgba(255,255,255,0.55)';
    x.fillRect(bx - bw * 0.45, by - domeH * 0.75, bw * 0.12, domeH * 0.45);
  }
  // the bowl
  x.fillStyle = 'rgb(170,200,230)';
  x.beginPath();
  x.ellipse(bx, by, bw * 1.05, H * 0.15, 0, 0, Math.PI);
  x.fill();
  // frost creeps up the bowl
  const frost = smooth((tt - 1.8) / 0.9);
  if (frost > 0.01) {
    x.strokeStyle = 'rgba(245,250,255,' + (0.9 * frost).toFixed(3) + ')';
    x.lineWidth = Math.max(1.4, 1.4 * S);
    for (let k = 0; k < 6; k++) {
      const fx = bx - bw * 0.85 + k * bw * 0.34;
      const fy = by + H * 0.06;
      const L = H * 0.06 * frost;
      x.beginPath();
      x.moveTo(fx - L, fy);
      x.lineTo(fx + L, fy);
      x.moveTo(fx, fy - L);
      x.lineTo(fx, fy + L);
      x.stroke();
    }
  }
  // snowflakes on a cold gust: separate dots
  for (let i = 0; i < 26; i++) {
    const st = 0.9 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 1.4;
    if (u < 0 || u > 1) continue;
    const fx = lerp(-W * 0.02, W * (0.6 + rnd(i, 2) * 0.4), u);
    const fy = H * (0.3 + rnd(i, 3) * 0.6) + Math.sin(u * 8 + i) * H * 0.05;
    disc(x, fx, fy, dot(S), 'rgba(235,245,255,' + (1 - u * 0.5).toFixed(3) + ')');
  }
  // a scoop of gelato pops onto a cone
  const c = smooth((tt - 2.9) / 0.4);
  if (c > 0.01) cone(x, W * 0.3, lerp(H * 1.1, H * 0.55, c), H * 0.3, easeBack((tt - 3.4) / 0.45));

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
