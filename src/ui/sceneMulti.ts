/* Multi (many) — a ~7s story scene: one lone dot glows in the dark, then it splits, and
   splits again, 1→2→4→8→16→32 separate dots that spread over the card, which settle
   into a bright mosaic, then three pictograms (multiply, multiple, multimedia) snap
   together. No words unless opts.reveal; reduced motion is one frame. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const GEN = 5;
const COLS = ['177,140,255', '106,160,255', '255,138,107', '255,206,77', '52,224,166', '245,122,208'];

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // multiply: a bold cross mark
    x.strokeStyle = 'rgb(200,180,255)';
    x.lineWidth = R * 0.22;
    x.beginPath();
    x.moveTo(-R * 0.45, -R * 0.45);
    x.lineTo(R * 0.45, R * 0.45);
    x.moveTo(R * 0.45, -R * 0.45);
    x.lineTo(-R * 0.45, R * 0.45);
    x.stroke();
  } else if (kind === 1) {
    // multiple: three stacked copies of one card
    for (let k = 2; k >= 0; k--) {
      x.fillStyle = 'rgb(' + (COLS[k] ?? '200,200,255') + ')';
      rr(x, -R * 0.5 + k * R * 0.16, -R * 0.45 + k * R * 0.16, R * 0.75, R * 0.6, R * 0.08);
      x.fill();
    }
  } else {
    // multimedia: a screen, a note and a photo
    x.fillStyle = 'rgb(106,160,255)';
    rr(x, -R * 0.7, -R * 0.55, R * 0.8, R * 0.6, R * 0.08);
    x.fill();
    x.fillStyle = 'rgb(255,206,77)';
    disc(x, R * 0.35, R * 0.35, R * 0.14, 'rgb(255,206,77)');
    x.fillRect(R * 0.44, -R * 0.15, R * 0.07, R * 0.5);
    x.fillStyle = 'rgb(255,138,107)';
    rr(x, -R * 0.45, R * 0.1, R * 0.55, R * 0.45, R * 0.06);
    x.fill();
  }
}

const LABELS = ['Multiply', 'Multiple', 'Multimedia'];

export const multi: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '177,140,255';
  x.fillStyle = 'rgb(10,8,24)';
  x.fillRect(0, 0, W, H);

  /* each generation splits every dot in two; 6 levels = 32 dots */
  const gen = Math.min(GEN, Math.max(0, (tt - 0.8) / 0.45));
  const settle = smooth((tt - 3.3) / 0.8);
  const n = 32;
  for (let i = 0; i < n; i++) {
    // position: follow the binary path of this dot through the splits
    let px = W * 0.5;
    let py = H * 0.5;
    for (let g = 0; g < GEN; g++) {
      const k = Math.min(1, Math.max(0, gen - g));
      if (k <= 0) break;
      const bit = (i >> (GEN - 1 - g)) & 1;
      const sp = (g % 2 === 0 ? W * 0.22 : H * 0.22) / Math.pow(1.6, Math.floor(g / 2));
      const e = easeOut(k);
      if (g % 2 === 0) px += (bit ? 1 : -1) * sp * e;
      else py += (bit ? 1 : -1) * sp * e;
    }
    // finally the swarm settles into a tidy mosaic grid
    const gx = W * 0.45 + ((i % 8) - 3.5) * Math.min(W * 0.075, 18 * S);
    const gy = H * 0.56 + (Math.floor(i / 8) - 1.5) * Math.min(H * 0.16, 16 * S);
    const jit = Math.min(1, gen / 2) * (1 - settle) * 7 * S;
    px += (rnd(i, 3) - 0.5) * jit;
    py += (rnd(i, 4) - 0.5) * jit;
    px = lerp(px, gx, settle);
    py = lerp(py, gy, settle);
    // only dots that exist yet: 2^floor(gen)
    const alive = Math.pow(2, Math.floor(gen));
    if (gen < GEN && i % (n / alive) !== 0) continue;
    const c = COLS[i % COLS.length] ?? col;
    if (settle > 0.01) {
      x.fillStyle = 'rgba(' + c + ',' + settle.toFixed(3) + ')';
      rr(x, px - 7 * S, py - 6 * S, 14 * S, 12 * S, 2.5 * S);
      x.fill();
    }
    glow(x, px, py, 7 * S, gen < 0.2 ? col : c, 0.5 * (1 - settle));
    disc(x, px, py, Math.min(3, Math.max(2.4, 2.0 * S)), 'rgba(255,255,255,' + (1 - settle * 0.7).toFixed(3) + ')');
  }
  if (tt < 1.0) {
    const p = 1 + 0.3 * Math.sin(tt * 9);
    glow(x, W * 0.5, H * 0.5, 16 * S * p, col, 0.7);
  }
  if (tt > 4.0) {
    for (let k = 0; k < 3; k++) star(x, W * (0.3 + 0.3 * k + 0.05 * rnd(k, 1)), H * 0.8, 5 * S, twinkle((tt - 4) * 4 + k * 1.3, 8));
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.2, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.2, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
