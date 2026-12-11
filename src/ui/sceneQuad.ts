/* Quad (four) — a ~7s story scene: in the dark, glowing dots pop up one at a time at the
   corners of a square and lines join them; then a four-legged animal trots across the ground,
   each step kicking up separate specks of dust, then three pictograms (quadrilateral,
   quadruped, quadruple) snap together. No numerals or words unless opts.reveal. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function ngon(x: CanvasRenderingContext2D, px: number, py: number, r: number, n: number, rot: number): void {
  x.beginPath();
  for (let k = 0; k < n; k++) {
    const a = rot + (k / n) * TAU;
    if (k === 0) x.moveTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
    else x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
  }
  x.closePath();
}

function critter(x: CanvasRenderingContext2D, px: number, gY: number, s: number, ph: number, fill: string): void {
  x.strokeStyle = fill;
  x.lineCap = 'round';
  x.lineWidth = s * 0.1;
  const legs = [-0.32, -0.18, 0.2, 0.34];
  legs.forEach((lx, k) => {
    const sw = Math.sin(ph + (k % 2 ? Math.PI : 0)) * s * 0.1;
    x.beginPath();
    x.moveTo(px + lx * s, gY - s * 0.35);
    x.lineTo(px + lx * s + sw, gY);
    x.stroke();
  });
  x.fillStyle = fill;
  rr(x, px - s * 0.42, gY - s * 0.6, s * 0.84, s * 0.3, s * 0.14);
  x.fill();
  disc(x, px + s * 0.5, gY - s * 0.66, s * 0.17, fill);
  x.beginPath();
  x.moveTo(px - s * 0.42, gY - s * 0.55);
  x.lineTo(px - s * 0.62, gY - s * 0.75 + Math.sin(ph * 2) * s * 0.05);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(255,214,90)';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.35);
    x.lineTo(R * 0.4, -R * 0.45);
    x.lineTo(R * 0.55, R * 0.4);
    x.lineTo(-R * 0.4, R * 0.45);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    critter(x, -R * 0.05, R * 0.45, R * 1.0, 0.6, 'rgb(230,180,120)');
  } else {
    for (let k = 0; k < 4; k++) {
      x.fillStyle = k % 3 === 0 ? 'rgb(255,214,90)' : 'rgb(255,170,80)';
      rr(x, -R * 0.45 + (k % 2) * R * 0.48, -R * 0.45 + Math.floor(k / 2) * R * 0.48, R * 0.42, R * 0.42, R * 0.06);
      x.fill();
    }
  }
}

const LABELS = ['Quadrilateral', 'Quadruped', 'Quadruple'];

export const quad: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '255,206,77';
  x.fillStyle = 'rgb(14,12,10)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.92;
  x.fillStyle = 'rgb(50,40,30)';
  x.fillRect(0, gY, W, H - gY);

  /* corners pop in one at a time, then lines join them */
  const sq = H * 0.26;
  const cx = W * 0.72;
  const cy = H * 0.55;
  const fadeSq = 1 - 0.6 * smooth((tt - 2.4) / 0.6);
  const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const join = smooth((tt - 1.6) / 0.5);
  if (join > 0.01) {
    x.strokeStyle = 'rgba(' + col + ',' + (join * fadeSq).toFixed(3) + ')';
    x.lineWidth = Math.max(2, 3 * S);
    ngon(x, cx, cy, sq * Math.SQRT2, 4, Math.PI / 4);
    x.stroke();
  }
  corners.forEach(([sx, sy], k) => {
    const pk = smooth((tt - (0.3 + k * 0.3)) / 0.15);
    if (pk <= 0.01) return;
    if (tt < 1.6) glow(x, cx + sx * sq, cy + sy * sq, 10 * S, col, 0.6 * pk);
    disc(x, cx + sx * sq, cy + sy * sq, 2.6 * S * pk + 1, 'rgba(255,240,200,' + fadeSq.toFixed(3) + ')');
  });

  /* the critter trots across, kicking up dust */
  const walk = (tt - 2.0) / 2.4;
  if (walk > 0) {
    const s = H * 0.46;
    const px = lerp(-s, W * 0.38, Math.min(1, walk));
    const ph = Math.min(1, walk) * 26;
    critter(x, px, gY, s, ph, 'rgb(230,180,120)');
    for (let i = 0; i < 12; i++) {
      const born = 2.0 + i * 0.2;
      const u = tt - born;
      if (u < 0 || u > 0.8) continue;
      const bx = lerp(-s, W * 0.38, Math.min(1, (born - 2.0) / 2.4)) - s * 0.3 + (rnd(i, 1) - 0.5) * s * 0.6;
      for (let j = 0; j < 3; j++) {
        disc(x, bx - u * (8 + 6 * j) * S, gY - 2 * S - u * (10 + 8 * j) * S * rnd(i, 2 + j), 1.6 * S, 'rgba(200,170,130,' + (1 - u / 0.8).toFixed(3) + ')');
      }
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.28, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
