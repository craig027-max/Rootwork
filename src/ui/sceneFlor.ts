/* Flor (flower) — a ~7s story scene: a few glowing buds pulse in the dark, sunrise, the buds
   pop open one by one into bold flowers across a meadow, a bee zigzags between them
   trailing separate pollen dots, separate petals drift down, then three pictograms (floral,
   florist, flora) snap together. No words unless opts.reveal; reduced motion is one frame. */

import { TAU, disc, glow, leaf, type SceneFn } from './sceneUtil';
import { easeBack, easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const N = 6;
const PETALS = 14;
const COLS = ['255,110,160', '255,200,70', '190,130,255', '255,140,90', '255,110,160', '120,200,255'];

function bloom(x: CanvasRenderingContext2D, px: number, py: number, r: number, col: string, n = 6): void {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU;
    disc(x, px + Math.cos(a) * r * 0.62, py + Math.sin(a) * r * 0.62, r * 0.46, 'rgb(' + col + ')');
  }
  disc(x, px, py, r * 0.34, 'rgb(255,226,110)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // floral: a ring of small flowers
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2;
      bloom(x, Math.cos(a) * R * 0.45, Math.sin(a) * R * 0.45, R * 0.24, COLS[k] ?? '255,110,160', 5);
    }
  } else if (kind === 1) {
    // florist: a wrapped bouquet
    bloom(x, -R * 0.25, -R * 0.3, R * 0.28, '255,110,160');
    bloom(x, R * 0.2, -R * 0.38, R * 0.28, '255,200,70');
    bloom(x, R * 0.0, -R * 0.1, R * 0.26, '190,130,255');
    x.fillStyle = 'rgb(120,220,150)';
    x.beginPath();
    x.moveTo(-R * 0.45, -R * 0.0);
    x.lineTo(R * 0.45, -R * 0.0);
    x.lineTo(R * 0.12, R * 0.6);
    x.lineTo(-R * 0.12, R * 0.6);
    x.closePath();
    x.fill();
  } else {
    // flora: a leafy sprig with a bud
    x.strokeStyle = 'rgb(90,200,110)';
    x.lineWidth = R * 0.1;
    x.beginPath();
    x.moveTo(0, R * 0.6);
    x.lineTo(0, -R * 0.3);
    x.stroke();
    leaf(x, -R * 0.3, R * 0.15, -1.0, R * 0.3, 'rgb(100,210,120)', 'rgba(20,90,40,0.7)');
    leaf(x, R * 0.3, R * 0.3, 1.0, R * 0.3, 'rgb(100,210,120)', 'rgba(20,90,40,0.7)');
    bloom(x, 0, -R * 0.42, R * 0.22, '255,110,160', 5);
  }
}

const LABELS = ['Floral', 'Florist', 'Flora'];

export const flor: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '245,122,208';
  const day = smooth((tt - 1.0) / 1.4);
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, 'rgb(' + Math.round(lerp(8, 120, day)) + ',' + Math.round(lerp(8, 200, day)) + ',' + Math.round(lerp(22, 245, day)) + ')');
  sky.addColorStop(1, 'rgb(' + Math.round(lerp(12, 255, day)) + ',' + Math.round(lerp(10, 236, day)) + ',' + Math.round(lerp(26, 190, day)) + ')');
  x.fillStyle = sky;
  x.fillRect(0, 0, W, H);
  const gY = H * 0.8;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 90, day)) + ',' + Math.round(lerp(28, 190, day)) + ',' + Math.round(lerp(22, 100, day)) + ')';
  x.fillRect(0, gY, W, H - gY);
  const sun = easeOut((tt - 1.0) / 1.2);
  if (sun > 0.01) {
    glow(x, W * 0.92, lerp(gY, H * 0.2, sun), 40 * S, '255,236,160', 0.5 * sun);
    disc(x, W * 0.92, lerp(gY, H * 0.2, sun), 11 * S, 'rgb(255,232,130)');
  }

  /* stems, buds and blooms */
  const pos: [number, number][] = [];
  for (let i = 0; i < N; i++) {
    const fx = W * (0.34 + 0.12 * i);
    const stemTop = gY - (20 + rnd(i, 1) * 22) * S;
    pos.push([fx, stemTop]);
    const grow = smooth((tt - (0.6 + i * 0.1)) / 0.7);
    x.strokeStyle = 'rgb(70,170,90)';
    x.lineWidth = Math.max(1.4, 2.4 * S);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(fx, gY);
    x.lineTo(fx + Math.sin(tt * 1.6 + i) * 1.5 * S, lerp(gY, stemTop, grow));
    x.stroke();
    if (grow > 0.5) leaf(x, fx + (i % 2 ? 6 : -6) * S, lerp(gY, stemTop, 0.5), (i % 2 ? 1 : -1) * 1.0, 5 * S, 'rgb(100,210,120)', 'rgba(20,90,40,0.6)');
    const open = easeBack((tt - (2.1 + i * 0.28)) / 0.45);
    const bx = fx + Math.sin(tt * 1.6 + i) * 1.5 * S;
    if (open < 0.05) {
      glow(x, bx, stemTop, (8 + 4 * Math.sin(tt * 6 + i)) * S, col, 0.5 * (1 - day * 0.7) * grow);
      disc(x, bx, stemTop, 3 * S * grow, 'rgb(150,230,150)');
    } else {
      bloom(x, bx, stemTop, 9 * S * open, COLS[i] ?? '255,110,160');
    }
  }

  /* a bee zigzags flower to flower, trailing separate pollen dots */
  const beeT = smooth((tt - 3.4) / 1.4);
  if (beeT > 0.001 && beeT < 1) {
    const fi = beeT * (N - 1);
    const a = Math.floor(fi);
    const f = fi - a;
    const p0 = pos[a] ?? [W * 0.4, gY];
    const p1 = pos[Math.min(N - 1, a + 1)] ?? p0;
    const bx = lerp(p0[0], p1[0], f);
    const by = lerp(p0[1], p1[1], f) - 12 * S - Math.sin(f * Math.PI) * 6 * S;
    for (let k = 0; k < 8; k++) {
      const age = (tt * 3 + k / 8) % 1;
      disc(x, bx - 8 * S - age * 18 * S, by + 3 * S + age * 8 * S * (k % 3), 1.1 * S, 'rgba(255,226,110,' + (1 - age).toFixed(3) + ')');
    }
    x.fillStyle = 'rgb(255,210,50)';
    x.beginPath();
    x.ellipse(bx, by, 4.5 * S, 3 * S, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(40,30,40)';
    x.fillRect(bx - 1.5 * S, by - 3 * S, 1.3 * S, 6 * S);
    x.fillRect(bx + 1.2 * S, by - 3 * S, 1.3 * S, 6 * S);
    disc(x, bx - 1 * S, by - 4 * S, 3 * S, 'rgba(230,246,255,0.8)');
  }

  /* separate petals drift down */
  for (let k = 0; k < PETALS; k++) {
    const t0 = 3.4 + k * 0.16;
    const dt = tt - t0;
    if (dt < 0) continue;
    const per = 2.4;
    const u = (dt % per) / per;
    const px = W * (0.3 + 0.62 * rnd(k, 5)) + Math.sin(u * 7 + k) * 8 * S;
    const py = H * 0.1 + u * (gY - H * 0.1);
    disc(x, px, py, 1.8 * S, 'rgba(' + (COLS[k % N] ?? '255,110,160') + ',' + (1 - u * 0.5).toFixed(3) + ')');
  }
  if (tt > 4.4) star(x, pos[2]?.[0] ?? W * 0.6, (pos[2]?.[1] ?? gY) - 14 * S, 7 * S, twinkle((tt - 4.4) * 4, 8));

  payoff(x, tt, { cx: W * 0.16, cy: H * 0.5, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.1, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
