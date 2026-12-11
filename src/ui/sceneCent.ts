/* Cent (hundred) — a ~7s story scene: a long wavy line of glowing beads creeps through the
   dark with a ripple of tiny legs — a centipede — then it coils up and its segments break
   into a ten-by-ten grid of separate dots that light up row by row, then three pictograms
   (century, centipede, percent) snap together. No numerals or letters unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, smooth, star, storyScale, twinkle } from './sceneStory';

const SEG = 20;

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // century: an hourglass
    x.fillStyle = 'rgb(255,214,120)';
    x.fillRect(-R * 0.5, -R * 0.65, R, R * 0.12);
    x.fillRect(-R * 0.5, R * 0.53, R, R * 0.12);
    x.fillStyle = 'rgba(220,240,255,0.9)';
    x.beginPath();
    x.moveTo(-R * 0.38, -R * 0.53);
    x.lineTo(R * 0.38, -R * 0.53);
    x.lineTo(R * 0.06, 0);
    x.lineTo(R * 0.38, R * 0.53);
    x.lineTo(-R * 0.38, R * 0.53);
    x.lineTo(-R * 0.06, 0);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(240,190,90)';
    x.beginPath();
    x.moveTo(-R * 0.28, R * 0.53);
    x.lineTo(R * 0.28, R * 0.53);
    x.lineTo(0, R * 0.2);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    // centipede: segments with legs
    for (let k = 0; k < 6; k++) {
      const px = -R * 0.6 + k * R * 0.24;
      const py = Math.sin(k * 1.1) * R * 0.12;
      x.strokeStyle = 'rgb(255,180,80)';
      x.lineWidth = R * 0.05;
      x.beginPath();
      x.moveTo(px, py - R * 0.25);
      x.lineTo(px, py + R * 0.25);
      x.stroke();
      disc(x, px, py, R * 0.14, k === 5 ? 'rgb(255,140,60)' : 'rgb(255,200,90)');
    }
  } else {
    // percent-like: two rings and a slash (a symbol, not a letter)
    x.strokeStyle = 'rgb(255,214,120)';
    x.lineWidth = R * 0.12;
    x.beginPath();
    x.arc(-R * 0.32, -R * 0.32, R * 0.18, 0, TAU);
    x.stroke();
    x.beginPath();
    x.arc(R * 0.32, R * 0.32, R * 0.18, 0, TAU);
    x.stroke();
    x.beginPath();
    x.moveTo(R * 0.45, -R * 0.55);
    x.lineTo(-R * 0.45, R * 0.55);
    x.stroke();
  }
}

const LABELS = ['Century', 'Centipede', 'Percent'];

export const cent: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,206,77';
  const dim = smooth((tt - 1.0) / 1.0);
  x.fillStyle = 'rgb(' + Math.round(lerp(10, 26, dim)) + ',' + Math.round(lerp(8, 20, dim)) + ',' + Math.round(lerp(14, 30, dim)) + ')';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.86;
  x.fillStyle = 'rgba(80,60,40,' + dim.toFixed(3) + ')';
  x.fillRect(0, gY, W, H - gY);

  /* the centipede crawls in, legs rippling; then its segments fly into a grid */
  const crawl = smooth((tt - 0.1) / 2.4);
  const toGrid = smooth((tt - 2.6) / 0.6);
  const segL = 9 * S;
  const headX = lerp(-W * 0.05, W * 0.8, crawl);
  const cell = Math.min(W * 0.045, H * 0.075);
  const gx0 = W * 0.24 - cell * 4.5;
  const gy0 = H * 0.15;
  for (let i = 0; i < SEG; i++) {
    const sx = headX - i * segL;
    const sy = gY - 8 * S + Math.sin(i * 0.6 - tt * 6) * 4 * S;
    const ax = lerp(sx, gx0 + (i % 10) * cell, toGrid);
    const ay = lerp(sy, gy0 + Math.floor(i / 10) * cell, toGrid);
    if (toGrid < 0.6) {
      x.strokeStyle = 'rgba(255,190,90,' + (1 - toGrid / 0.6).toFixed(3) + ')';
      x.lineWidth = Math.max(1, 1.3 * S);
      for (const side of [-1, 1]) {
        const ph = Math.sin(tt * 14 + i * 0.9 + (side > 0 ? 0 : Math.PI));
        x.beginPath();
        x.moveTo(sx, sy);
        x.lineTo(sx + ph * 3 * S, sy + side * 7 * S);
        x.stroke();
      }
    }
    const segCol = i === 0 ? 'rgb(255,140,60)' : 'rgb(255,200,90)';
    if (tt < 1.0) glow(x, ax, ay, 7 * S, col, 0.5);
    disc(x, ax, ay, (i === 0 ? 4.2 : 3.4) * S * (1 - 0.5 * toGrid), segCol);
  }

  /* the rest of the hundred light up, row by row: separate dots */
  if (toGrid > 0.2) {
    for (let i = SEG; i < 100; i++) {
      const row = Math.floor(i / 10);
      const k = smooth((tt - (3.0 + (row - 2) * 0.13)) / 0.2);
      if (k <= 0.01) continue;
      disc(x, gx0 + (i % 10) * cell, gy0 + row * cell, 1.7 * S * k, 'rgba(255,214,120,' + k.toFixed(3) + ')');
    }
  }
  const full = smooth((tt - 4.1) / 0.3);
  if (full > 0.01) glow(x, gx0 + cell * 4.5, gy0 + cell * 4.5, cell * 7, col, 0.3 * full);
  if (tt > 4.2) star(x, gx0 + cell * 9, gy0, 6 * S, twinkle((tt - 4.2) * 4, 8));

  payoff(x, tt, { cx: W * 0.68, cy: H * 0.45, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.15, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
