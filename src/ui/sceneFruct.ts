/* Fruct (fruit) — a ~7s story scene: small green dots hang on dark branches, swell and ripen to
   red and gold, then drop one by one into a basket below while separate leaves flutter down;
   then three pictograms (fructose, fructify, fructivorous) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function apple(x: CanvasRenderingContext2D, px: number, py: number, r: number, c: string): void {
  disc(x, px - r * 0.3, py, r * 0.75, c);
  disc(x, px + r * 0.3, py, r * 0.75, c);
  x.strokeStyle = 'rgb(110,80,50)';
  x.lineWidth = Math.max(1.5, r * 0.15);
  x.beginPath();
  x.moveTo(px, py - r * 0.6);
  x.lineTo(px + r * 0.1, py - r * 1.0);
  x.stroke();
  x.fillStyle = 'rgb(110,190,90)';
  x.beginPath();
  x.ellipse(px + r * 0.35, py - r * 0.9, r * 0.3, r * 0.14, -0.4, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) apple(x, 0, R * 0.15, R * 0.5, 'rgb(235,70,80)');
  else if (kind === 1) {
    x.strokeStyle = 'rgb(110,80,50)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(-R * 0.55, -R * 0.3);
    x.quadraticCurveTo(0, -R * 0.5, R * 0.55, -R * 0.3);
    x.stroke();
    for (let k = 0; k < 3; k++) disc(x, -R * 0.35 + k * R * 0.35, -R * 0.05 + (k % 2) * R * 0.1, R * (0.12 + k * 0.06), 'rgb(' + ['150,210,90', '250,190,60', '235,70,80'][k] + ')');
  } else {
    disc(x, -R * 0.1, R * 0.1, R * 0.35, 'rgb(120,170,240)');
    disc(x, R * 0.22, -R * 0.15, R * 0.2, 'rgb(120,170,240)');
    disc(x, R * 0.27, -R * 0.18, R * 0.04, 'rgb(20,20,30)');
    x.fillStyle = 'rgb(250,180,60)';
    x.beginPath();
    x.moveTo(R * 0.38, -R * 0.18);
    x.lineTo(R * 0.52, -R * 0.12);
    x.lineTo(R * 0.38, -R * 0.06);
    x.fill();
    disc(x, R * 0.58, -R * 0.1, R * 0.08, 'rgb(220,40,80)');
  }
}

const LABELS = ['Fructose', 'Fructify', 'Fructivorous'];
const SPOTS: [number, number][] = [[0.22, 0.42], [0.34, 0.36], [0.46, 0.44], [0.58, 0.38], [0.7, 0.45]];

export const fruct: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,16,12)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.94;
  x.strokeStyle = 'rgb(90,65,45)';
  x.lineWidth = Math.max(3, H * 0.04);
  x.beginPath();
  x.moveTo(W * 0.1, H * 0.34);
  x.quadraticCurveTo(W * 0.45, H * 0.26, W * 0.82, H * 0.36);
  x.stroke();
  const ripe = smooth((tt - 0.6) / 1.2);
  const bx = W * 0.46;
  x.fillStyle = 'rgb(180,130,70)';
  x.beginPath();
  x.moveTo(bx - W * 0.16, gy - H * 0.2);
  x.lineTo(bx + W * 0.16, gy - H * 0.2);
  x.lineTo(bx + W * 0.12, gy);
  x.lineTo(bx - W * 0.12, gy);
  x.fill();
  SPOTS.forEach(([sx, sy], k) => {
    const c = 'rgb(' + Math.round(lerp(140, k % 2 ? 250 : 235, ripe)) + ',' + Math.round(lerp(200, k % 2 ? 190 : 70, ripe)) + ',' + Math.round(lerp(90, k % 2 ? 60 : 80, ripe)) + ')';
    const d = smooth((tt - (2.0 + k * 0.3)) / 0.35);
    const px = lerp(W * sx, bx + (k - 2) * W * 0.045, d);
    const py = lerp(H * sy + H * 0.04, gy - H * 0.22, d * d);
    apple(x, px, py, H * lerp(0.03, 0.07, ripe), c);
  });
  // leaves flutter down: separate dots
  for (let i = 0; i < 14; i++) {
    const st = 1.6 + rnd(i, 1) * 2.0;
    const u = (tt - st) / 1.3;
    if (u < 0 || u > 1) continue;
    disc(x, W * (0.15 + rnd(i, 2) * 0.7) + Math.sin(u * 7 + i) * 6, lerp(H * 0.35, gy, u) + rnd(i, 3) * 4, dot(S), 'rgba(120,200,90,' + (1 - u * 0.5).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
