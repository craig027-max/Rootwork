/* Sacchar (sugar) — a ~7s story scene: little white cubes glint and stack in the dark, then a spoon
   tips over a cup and separate sparkling crystals sprinkle down into it, and the cup steams
   sweetly; then three pictograms (saccharide, saccharin, saccharine) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, rr, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function cube(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(250,250,255)';
  rr(x, px - s / 2, py - s, s, s, s * 0.12);
  x.fill();
  x.fillStyle = 'rgb(220,225,240)';
  x.fillRect(px - s / 2, py - s * 0.2, s, s * 0.2);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(140,220,200)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    for (let k = 0; k <= 6; k++) {
      const a = (k / 6) * TAU + Math.PI / 6;
      const px = Math.cos(a) * R * 0.42;
      const py = Math.sin(a) * R * 0.42;
      if (k === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + Math.PI / 6;
      disc(x, Math.cos(a) * R * 0.42, Math.sin(a) * R * 0.42, R * 0.09, 'rgb(250,250,255)');
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,160,200)';
    rr(x, -R * 0.4, -R * 0.3, R * 0.8, R * 0.6, R * 0.08);
    x.fill();
    x.fillStyle = 'rgb(255,255,255)';
    for (let k = 0; k < 3; k++) disc(x, -R * 0.2 + k * R * 0.2, 0, R * 0.06, 'rgb(255,255,255)');
  } else {
    disc(x, 0, 0, R * 0.3, 'rgb(240,90,120)');
    x.fillStyle = 'rgb(240,90,120)';
    for (const sx of [-1, 1]) {
      x.beginPath();
      x.moveTo(sx * R * 0.25, 0);
      x.lineTo(sx * R * 0.6, -R * 0.2);
      x.lineTo(sx * R * 0.6, R * 0.2);
      x.fill();
    }
    disc(x, -R * 0.1, -R * 0.1, R * 0.07, 'rgb(255,200,220)');
  }
}

const LABELS = ['Saccharide', 'Saccharin', 'Saccharine'];

export const sacchar: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,12,18)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.95;
  const cs = H * 0.15;
  // cubes pop into a stack on the left
  for (let k = 0; k < 5; k++) {
    const p = easeBack((tt - (0.2 + k * 0.2)) / 0.3);
    if (p <= 0.01) continue;
    const col = k < 3 ? k : k - 3;
    const row = k < 3 ? 0 : 1;
    cube(x, W * 0.14 + col * cs * 1.05 + row * cs * 0.5, gy - row * cs * 1.05, cs * Math.min(1.1, p));
  }
  // cup and spoon
  const cx = W * 0.62;
  const cw = H * 0.4;
  x.fillStyle = 'rgb(240,240,250)';
  x.beginPath();
  x.moveTo(cx - cw / 2, gy - cw * 0.75);
  x.lineTo(cx + cw / 2, gy - cw * 0.75);
  x.quadraticCurveTo(cx + cw * 0.45, gy, cx, gy);
  x.quadraticCurveTo(cx - cw * 0.45, gy, cx - cw / 2, gy - cw * 0.75);
  x.fill();
  x.strokeStyle = 'rgb(240,240,250)';
  x.lineWidth = Math.max(3, cw * 0.08);
  x.beginPath();
  x.arc(cx + cw * 0.5, gy - cw * 0.45, cw * 0.15, -1.4, 1.4);
  x.stroke();
  x.fillStyle = 'rgb(150,90,50)';
  x.beginPath();
  x.ellipse(cx, gy - cw * 0.72, cw * 0.46, cw * 0.06, 0, 0, TAU);
  x.fill();
  const tip = smooth((tt - 1.3) / 0.4) * (1 - smooth((tt - 3.2) / 0.4));
  const sx = cx - cw * 0.1;
  const sy = gy - cw * 1.5;
  x.save();
  x.translate(sx, sy);
  x.rotate(-0.3 + tip * 0.6);
  x.fillStyle = 'rgb(200,200,215)';
  x.fillRect(-cw * 0.7, -cw * 0.03, cw * 0.6, cw * 0.06);
  x.beginPath();
  x.ellipse(0, 0, cw * 0.14, cw * 0.08, 0, 0, TAU);
  x.fill();
  x.restore();
  // crystals sprinkle down: separate sparkly dots
  for (let i = 0; i < 20; i++) {
    const st = 1.5 + i * 0.08;
    const u = (tt - st) / 0.5;
    if (u < 0 || u > 1) continue;
    disc(x, sx + (rnd(i, 1) - 0.3) * cw * 0.3, lerp(sy + cw * 0.05, gy - cw * 0.72, u), dot(S), 'rgb(255,255,255)');
  }
  // sweet steam curls up: separate soft dots
  const st2 = smooth((tt - 3.2) / 0.5);
  if (st2 > 0.01) {
    for (let i = 0; i < 8; i++) {
      const u = ((tt - 3.2) * 0.6 + i / 8) % 1;
      disc(x, cx + Math.sin(u * 6 + i) * cw * 0.15, gy - cw * 0.8 - u * H * 0.35, dot(S), 'rgba(250,200,230,' + (st2 * (1 - u)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
