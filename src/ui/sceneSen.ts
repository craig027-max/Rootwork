/* Sen (old) — a ~7s story scene: a tiny sprout in the dark grows over many seasons into a wide,
   gnarled tree whose leaves drift down one by one, and a white-haired walker with a cane rests
   beneath it; then three pictograms (senior, senate, seniority) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function fig(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string): void {
  disc(x, px, py - s * 0.55, s * 0.26, 'rgb(' + c + ')');
  x.fillStyle = 'rgb(' + c + ')';
  rr(x, px - s * 0.28, py - s * 0.24, s * 0.56, s * 0.6, s * 0.2);
  x.fill();
}

function elder(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  fig(x, px, py, s, '170,150,200');
  disc(x, px, py - s * 0.66, s * 0.2, 'rgb(240,240,245)');
  disc(x, px + s * 0.06, py - s * 0.52, s * 0.14, 'rgb(240,200,170)');
  x.strokeStyle = 'rgb(150,100,60)';
  x.lineWidth = Math.max(2, s * 0.06);
  x.beginPath();
  x.moveTo(px + s * 0.4, py);
  x.lineTo(px + s * 0.4, py - s * 0.45);
  x.arc(px + s * 0.32, py - s * 0.45, s * 0.08, 0, Math.PI, true);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) elder(x, -R * 0.1, R * 0.6, R * 1.0);
  else if (kind === 1) {
    x.fillStyle = 'rgb(235,235,245)';
    x.beginPath();
    x.moveTo(-R * 0.6, -R * 0.2);
    x.lineTo(0, -R * 0.55);
    x.lineTo(R * 0.6, -R * 0.2);
    x.fill();
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.5 + k * R * 0.3, -R * 0.12, R * 0.12, R * 0.5);
    x.fillRect(-R * 0.62, R * 0.4, R * 1.24, R * 0.12);
  } else {
    x.fillStyle = 'rgb(140,200,250)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.55 + k * R * 0.37, R * 0.45 - (k + 1) * R * 0.25, R * 0.34, (k + 1) * R * 0.25);
    disc(x, R * 0.38, -R * 0.5, R * 0.12, 'rgb(255,210,90)');
  }
}

const LABELS = ['Senior', 'Senate', 'Seniority'];

export const sen: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,14,12)';
  x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgb(40,34,24)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  const g = smooth((tt - 0.3) / 2.2);
  const tx = W * 0.42;
  const gy = H * 0.9;
  const th = lerp(H * 0.08, H * 0.42, g);
  x.fillStyle = 'rgb(110,80,55)';
  x.beginPath();
  x.moveTo(tx - lerp(2, H * 0.08, g), gy);
  x.quadraticCurveTo(tx - H * 0.02 * g, gy - th * 0.5, tx - lerp(1, H * 0.04, g), gy - th);
  x.lineTo(tx + lerp(1, H * 0.04, g), gy - th);
  x.quadraticCurveTo(tx + H * 0.03 * g, gy - th * 0.5, tx + lerp(2, H * 0.08, g), gy);
  x.fill();
  const cr = lerp(H * 0.06, H * 0.26, g);
  for (const [dx, dy, k] of [[-1.1, 0.1, 0.8], [1.1, 0.15, 0.8], [0, -0.35, 1], [-0.6, -0.2, 0.9], [0.6, -0.15, 0.9]] as const) {
    disc(x, tx + dx * cr, gy - th - cr * 0.2 + dy * cr, cr * k, 'rgb(' + Math.round(lerp(120, 200, smooth((tt - 2.4) / 0.8))) + ',150,70)');
  }
  // leaves drift down: separate dots
  for (let i = 0; i < 28; i++) {
    const st = 2.3 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 1.4;
    if (u < 0 || u > 1) continue;
    const px = tx + (rnd(i, 2) - 0.5) * cr * 3 + Math.sin(u * 7 + i) * 6;
    const py = lerp(gy - th, gy - 2, u) + rnd(i, 3) * 5;
    disc(x, px, py, dot(S), 'rgba(230,150,60,' + (1 - u * 0.5).toFixed(3) + ')');
  }
  const ek = smooth((tt - 2.8) / 1.0);
  if (ek > 0.01) elder(x, lerp(W * 1.05, W * 0.7, ek), gy, H * 0.42);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
