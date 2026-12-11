/* Sent (feel) — a ~7s story scene: a kid sits hunched on a bench under a small grey rain cloud with drops falling; a friend walks over and offers a warm mug, the cloud drifts off, and little hearts float up as separate dots while both smile; then three pictograms (Sensitive, Sentiment, Consent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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

function heart(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, col: string): void {
  disc(x, cx - r * 0.5, cy - r * 0.2, r * 0.55, col);
  disc(x, cx + r * 0.5, cy - r * 0.2, r * 0.55, col);
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(cx - r * 1.02, cy - r * 0.05);
  x.lineTo(cx + r * 1.02, cy - r * 0.05);
  x.lineTo(cx, cy + r);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, -R * 0.22, R * 0.14, 'rgb(130,200,250)');
    x.strokeStyle = 'rgb(130,200,250)';
    x.lineWidth = Math.max(1.5, R * 0.07);
    x.beginPath();
    x.ellipse(0, R * 0.22, R * 0.45, R * 0.14, 0, 0, Math.PI * 2);
    x.stroke();
    x.beginPath();
    x.ellipse(0, R * 0.22, R * 0.22, R * 0.07, 0, 0, Math.PI * 2);
    x.stroke();
  } else if (kind === 1) {
    heart(x, 0, -R * 0.02, R * 0.4, 'rgb(240,100,120)');
  } else {
    disc(x, 0, 0, R * 0.48, 'rgb(110,200,130)');
    x.strokeStyle = 'rgb(250,250,250)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.22, 0);
    x.lineTo(-R * 0.05, R * 0.18);
    x.lineTo(R * 0.25, -R * 0.18);
    x.stroke();
  }
}

const LABELS = ['Sensitive', 'Sentiment', 'Consent'];

export const sent: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,18,28)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.94;
  x.fillStyle = 'rgb(60,55,65)';
  x.fillRect(0, floor, W, H - floor);
  // bench
  x.fillStyle = 'rgb(130,90,60)';
  x.fillRect(W * 0.28, floor - H * 0.2, W * 0.2, H * 0.04);
  x.fillRect(W * 0.3, floor - H * 0.16, W * 0.02, H * 0.16);
  x.fillRect(W * 0.44, floor - H * 0.16, W * 0.02, H * 0.16);
  const cheer = smooth((tt - 3.0) / 0.5);
  kid(x, W * 0.36, floor - H * 0.12 + (1 - cheer) * H * 0.03, H * 0.42, 'rgb(240,140,90)', cheer);
  // the friend walks in from the right with a mug
  const walk = smooth((tt - 1.2) / 1.5);
  const fx = lerp(W * 1.05, W * 0.55, walk);
  kid(x, fx, floor, H * 0.46, 'rgb(150,120,220)', 1);
  x.fillStyle = 'rgb(240,240,245)';
  x.fillRect(fx - H * 0.14, floor - H * 0.3, H * 0.07, H * 0.08);
  // the little rain cloud over the sad kid drifts away once the friend arrives
  const go = smooth((tt - 2.8) / 1.0);
  const cx = W * 0.36 - go * W * 0.5;
  const cy = H * 0.42;
  disc(x, cx - W * 0.035, cy + H * 0.01, H * 0.06, 'rgb(110,115,135)');
  disc(x, cx, cy - H * 0.01, H * 0.08, 'rgb(120,125,145)');
  disc(x, cx + W * 0.04, cy + H * 0.01, H * 0.06, 'rgb(110,115,135)');
  for (let i = 0; i < 30; i++) {
    const st = rnd(i, 1) * 3.0;
    const u = (tt - st) / 0.5;
    if (u < 0 || u > 1 || st > 2.9) continue;
    disc(x, cx + (rnd(i, 2) - 0.5) * W * 0.1, cy + H * 0.06 + u * H * 0.2, dot(S), 'rgba(140,190,250,0.85)');
  }
  // hearts: separate small dots floating up between the two kids
  for (let i = 0; i < 50; i++) {
    const st = 3.0 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    const hx = W * (0.38 + rnd(i, 2) * 0.16) + Math.sin(u * 5 + i) * W * 0.01;
    const hy = lerp(floor - H * 0.35, H * 0.4, u);
    disc(x, hx, hy, dot(S), 'rgba(250,120,150,' + (1 - u * 0.5).toFixed(3) + ')');
  }
  if (cheer > 0.1) heart(x, W * 0.46, floor - H * 0.5, H * 0.05 * cheer, 'rgb(250,110,140)');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
