/* Fort (strong) — a ~7s story scene: dark ground, then heavy stones thud down one by one with
   puffs of dust and stack into a wall with two towers; a flag rises, and a volley of separate
   pebbles flies in and bounces harmlessly off the wall, then three pictograms (fort,
   fortress, fortify) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function tower(x: CanvasRenderingContext2D, px: number, by: number, w: number, h: number, fill: string): void {
  x.fillStyle = fill;
  x.fillRect(px - w / 2, by - h, w, h);
  for (let k = 0; k < 3; k++) x.fillRect(px - w / 2 + k * w * 0.4, by - h - w * 0.2, w * 0.2, w * 0.2);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    tower(x, 0, R * 0.6, R * 0.55, R * 0.9, 'rgb(170,180,200)');
    x.fillStyle = 'rgb(40,46,60)';
    x.fillRect(-R * 0.1, R * 0.25, R * 0.2, R * 0.35);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(170,180,200)';
    x.fillRect(-R * 0.45, -R * 0.05, R * 0.9, R * 0.6);
    tower(x, -R * 0.5, R * 0.55, R * 0.3, R * 0.9, 'rgb(190,200,220)');
    tower(x, R * 0.5, R * 0.55, R * 0.3, R * 0.9, 'rgb(190,200,220)');
    x.fillStyle = 'rgb(255,100,90)';
    x.fillRect(-R * 0.02, -R * 0.65, R * 0.04, R * 0.5);
    x.fillRect(R * 0.02, -R * 0.65, R * 0.25, R * 0.15);
  } else {
    // fortify: a wall getting one more stone, with a plus spark
    x.fillStyle = 'rgb(170,180,200)';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) x.fillRect(-R * 0.6 + c * R * 0.42 + (r % 2) * R * 0.1, R * 0.5 - r * R * 0.28, R * 0.38, R * 0.24);
    x.fillStyle = 'rgb(255,214,90)';
    x.fillRect(-R * 0.15, -R * 0.55, R * 0.38, R * 0.24);
  }
}

const LABELS = ['Fort', 'Fortress', 'Fortify'];
const COLS = 6;
const ROWS = 3;

export const fort: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '170,185,205';
  x.fillStyle = 'rgb(12,14,22)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.92;
  x.fillStyle = 'rgb(34,36,46)';
  x.fillRect(0, gY, W, H - gY);

  const cx = W * 0.4;
  const bw = Math.min(W * 0.085, H * 0.21);
  const bh = bw * 0.6;
  const x0 = cx - (COLS * bw) / 2;
  /* stones drop one by one, row by row */
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = Math.floor(i / COLS);
    const c = i % COLS;
    const land = 0.5 + i * 0.12;
    const u = (tt - land + 0.25) / 0.25;
    if (u < 0) continue;
    const ty = gY - (r + 1) * bh;
    const py = lerp(-bh, ty, easeOut(Math.min(1, u) ** 2));
    x.fillStyle = 'rgb(' + col + ')';
    x.fillRect(x0 + c * bw + (r % 2) * bw * 0.15 + 1, py + 1, bw - 2, bh - 2);
    const v = tt - land;
    if (v > 0 && v < 0.5) {
      for (let k = 0; k < 3; k++) disc(x, x0 + c * bw + bw * (0.2 + 0.3 * k), ty + bh - v * 10 * S, 1.6 * S, 'rgba(200,190,170,' + (1 - v * 2).toFixed(3) + ')');
    }
  }
  /* two towers rise at the ends, then the flag */
  const tw = smooth((tt - 2.7) / 0.5);
  if (tw > 0.01) {
    const th = (ROWS * bh + bw * 1.2) * tw;
    tower(x, x0 - bw * 0.3, gY, bw * 1.1, th, 'rgb(' + col + ')');
    tower(x, x0 + COLS * bw + bw * 0.4, gY, bw * 1.1, th, 'rgb(' + col + ')');
    const fl = smooth((tt - 3.2) / 0.4);
    if (fl > 0.01) {
      const fx = x0 - bw * 0.3;
      const fy = gY - th - bw * 0.2;
      x.fillStyle = 'rgb(220,225,235)';
      x.fillRect(fx - 1, fy - bw * 1.1 * fl, 2, bw * 1.1 * fl);
      x.fillStyle = 'rgb(255,100,90)';
      x.fillRect(fx + 1, fy - bw * 1.1 * fl, bw * 0.7 * (1 + 0.1 * Math.sin(tt * 9)), bw * 0.4);
    }
  }
  /* a volley of pebbles bounces off the wall */
  const wallX = x0 + COLS * bw + bw * 0.4 + bw * 0.6;
  for (let i = 0; i < 9; i++) {
    const u = tt - (3.0 + i * 0.12);
    if (u < 0 || u > 1.1) continue;
    const py0 = gY - bh * (0.5 + rnd(i, 1) * ROWS * 1.4);
    const hitT = 0.4;
    const px = u < hitT ? lerp(W + 4, wallX, u / hitT) : wallX + (u - hitT) * W * 0.25;
    const py = u < hitT ? py0 : py0 + (u - hitT) ** 2 * H * 2;
    disc(x, px, Math.min(gY - 2, py), Math.min(3, Math.max(2.4, 2 * S)), 'rgb(200,180,150)');
    if (u > hitT && u < hitT + 0.15) glow(x, wallX, py0, 8 * S, '255,240,200', 0.6);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.26, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
