/* Ord (rank) — a ~7s story scene: a jumble of blocks of different heights tumbles in the dark; they slide and hop until they stand in a neat staircase from short to tall, each with a little light, with separate sparkle specks; then three pictograms (Ordinal, Coordinate, Inordinate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,200,60)';
    x.fillRect(-R * 0.2, -R * 0.35, R * 0.4, R * 0.85);
    x.fillStyle = 'rgb(200,205,220)';
    x.fillRect(-R * 0.6, -R * 0.1, R * 0.4, R * 0.6);
    x.fillStyle = 'rgb(210,140,80)';
    x.fillRect(R * 0.2, R * 0.1, R * 0.4, R * 0.4);
  } else if (kind === 1) {
    for (const [cx, cy, r, col] of [[-R * 0.22, -R * 0.12, R * 0.3, 'rgb(150,200,250)'], [R * 0.25, R * 0.2, R * 0.25, 'rgb(250,190,110)']] as const) {
      disc(x, cx, cy, r, col);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        disc(x, cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.22, col);
      }
      disc(x, cx, cy, r * 0.35, 'rgb(20,22,36)');
    }
  } else {
    const cols = ['rgb(240,90,110)', 'rgb(250,200,80)', 'rgb(120,200,250)', 'rgb(140,230,150)', 'rgb(220,140,250)'];
    for (let k = 0; k < 5; k++) {
      x.fillStyle = cols[k] ?? 'rgb(250,250,250)';
      x.fillRect(-R * 0.3 + (k % 2) * R * 0.12, R * 0.4 - k * R * 0.22, R * 0.5, R * 0.18);
    }
  }
}

const LABELS = ['Ordinal', 'Coordinate', 'Inordinate'];

export const ord: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,14,26)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  x.fillStyle = 'rgb(40,44,60)';
  x.fillRect(0, floor, W, H - floor);
  const cols = ['240,90,110', '250,200,80', '120,200,250', '140,230,150', '220,140,250', '250,150,80'];
  const sort = smooth((tt - 1.0) / 1.8);
  const n = 6;
  const bw = W * 0.08;
  for (let k = 0; k < n; k++) {
    const h = H * (0.12 + k * 0.08);
    const jumble = [3, 0, 5, 1, 4, 2][k] ?? k;
    const fromX = W * (0.18 + jumble * 0.12);
    const toX = W * (0.18 + k * 0.12);
    const hop = Math.sin(sort * Math.PI) * H * 0.08 * ((k % 2) + 0.5);
    const bx = lerp(fromX, toX, sort);
    const tilt = (1 - sort) * (rnd(k, 1) - 0.5) * 0.5;
    x.save();
    x.translate(bx, floor - hop);
    x.rotate(tilt);
    x.fillStyle = 'rgb(' + (cols[k] ?? '250,250,250') + ')';
    x.fillRect(-bw / 2, -h, bw, h);
    x.restore();
    const lit = smooth((tt - 3.0 - k * 0.12) / 0.2);
    if (lit > 0.01) disc(x, toX, floor - h - H * 0.06, H * 0.03 * lit, 'rgba(255,245,200,' + lit.toFixed(3) + ')');
  }
  // sparkles along the finished staircase: separate dots
  for (let i = 0; i < 40; i++) {
    const st = 2.6 + rnd(i, 1) * 1.5;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const k = i % n;
    const gx = W * (0.18 + k * 0.12) + (rnd(i, 2) - 0.5) * W * 0.1;
    const gy = floor - H * (0.12 + k * 0.08) - H * (0.04 + rnd(i, 3) * 0.12) - u * H * 0.04;
    disc(x, gx, gy, dot(S), 'rgba(255,240,190,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
