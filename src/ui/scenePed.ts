/* Ped (foot) — a ~7s story scene: separate glowing footprints appear one by one in the dark,
   a kid's big feet stride after them, a bike pedal spins and a statue stands on its
   pedestal at the end of the trail, then three pictograms (pedal, pedestrian, pedestal)
   snap together. No words unless opts.reveal; reduced motion is one frame. */

import { disc, glow, person, rr, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, smooth, star, storyScale, twinkle } from './sceneStory';

function foot(x: CanvasRenderingContext2D, px: number, py: number, s: number, flip: number, fill: string): void {
  const rot = -0.25 * flip;
  const c = Math.cos(rot);
  const n = Math.sin(rot);
  x.fillStyle = fill;
  x.beginPath();
  x.ellipse(px, py, s * 0.55, s * 1.0, rot, 0, 6.2831853);
  x.fill();
  for (let k = 0; k < 4; k++) {
    const lx = (-0.4 + k * 0.27) * s * flip;
    const ly = -s * (1.2 - Math.abs(k - 1.2) * 0.1);
    disc(x, px + lx * c - ly * n, py + lx * n + ly * c, s * 0.17, fill);
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // pedal: crank arm with a flat pedal
    disc(x, -R * 0.3, -R * 0.2, R * 0.2, 'rgb(220,230,160)');
    x.strokeStyle = 'rgb(220,230,160)';
    x.lineWidth = R * 0.16;
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.2);
    x.lineTo(R * 0.25, R * 0.35);
    x.stroke();
    x.fillStyle = 'rgb(160,210,90)';
    rr(x, R * 0.1, R * 0.28, R * 0.55, R * 0.2, R * 0.05);
    x.fill();
  } else if (kind === 1) {
    // pedestrian: a walker at a crosswalk
    x.fillStyle = 'rgba(240,240,240,0.9)';
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.7 + k * R * 0.38, R * 0.45, R * 0.24, R * 0.14);
    disc(x, 0, -R * 0.5, R * 0.16, 'rgb(220,236,110)');
    x.strokeStyle = 'rgb(220,236,110)';
    x.lineWidth = R * 0.14;
    x.beginPath();
    x.moveTo(0, -R * 0.34);
    x.lineTo(0, R * 0.08);
    x.lineTo(-R * 0.25, R * 0.42);
    x.moveTo(0, R * 0.08);
    x.lineTo(R * 0.25, R * 0.42);
    x.moveTo(-R * 0.3, -R * 0.15);
    x.lineTo(R * 0.3, -R * 0.15);
    x.stroke();
  } else {
    // pedestal: a column base with a gem on top
    x.fillStyle = 'rgb(220,214,200)';
    rr(x, -R * 0.5, R * 0.4, R, R * 0.2, R * 0.04);
    x.fill();
    x.fillRect(-R * 0.32, -R * 0.15, R * 0.64, R * 0.58);
    rr(x, -R * 0.45, -R * 0.28, R * 0.9, R * 0.16, R * 0.04);
    x.fill();
    disc(x, 0, -R * 0.5, R * 0.2, 'rgb(255,200,70)');
  }
}

const LABELS = ['Pedal', 'Pedestrian', 'Pedestal'];

export const ped: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '182,232,74';
  const day = smooth((tt - 1.8) / 0.9);
  x.fillStyle = 'rgb(' + Math.round(lerp(8, 70, day)) + ',' + Math.round(lerp(12, 120, day)) + ',' + Math.round(lerp(18, 90, day)) + ')';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.88;
  x.fillStyle = 'rgb(' + Math.round(lerp(18, 190, day)) + ',' + Math.round(lerp(20, 170, day)) + ',' + Math.round(lerp(22, 120, day)) + ')';
  x.fillRect(0, gY, W, H - gY);

  /* footprints: separate glowing prints appear one by one along the path */
  const N = 8;
  for (let i = 0; i < N; i++) {
    const t0 = 0.3 + i * 0.28;
    const k = smooth((tt - t0) / 0.3);
    if (k <= 0) continue;
    const px = W * 0.08 + (i / (N - 1)) * W * 0.62;
    const py = gY + (i % 2 ? 1 : -1) * 0 + (H - gY) * (i % 2 ? 0.7 : 0.3);
    glow(x, px, py - 2 * S, 14 * S * (1 + (1 - k)), col, 0.45 * k * (1 - day * 0.6));
    foot(x, px, py, 4.2 * S * k, i % 2 ? -1 : 1, 'rgba(' + col + ',' + (0.95 * k).toFixed(3) + ')');
  }

  /* the kid strides along the prints */
  const walk = smooth((tt - 2.2) / 1.9);
  if (day > 0.05) {
    x.save();
    x.globalAlpha = day;
    x.translate(lerp(W * 0.08, W * 0.7, walk), gY - 2 * S);
    x.scale(S * 0.7, S * 0.7);
    person(x, 0, 0, '255,244,220', tt * 8);
    x.restore();
  }

  /* pedestal with a gold statue pops up at the end of the trail */
  const up = easeBack((tt - 3.5) / 0.5);
  if (up > 0.01) {
    const bx = W * 0.84;
    x.save();
    x.translate(bx, gY);
    x.scale(up, up);
    x.fillStyle = 'rgb(220,214,200)';
    rr(x, -17 * S, -9 * S, 34 * S, 9 * S, 2 * S);
    x.fill();
    x.fillRect(-11 * S, -26 * S, 22 * S, 18 * S);
    rr(x, -15 * S, -31 * S, 30 * S, 6 * S, 2 * S);
    x.fill();
    disc(x, 0, -42 * S, 8 * S, 'rgb(255,200,70)');
    x.fillStyle = 'rgb(255,200,70)';
    x.fillRect(-4 * S, -36 * S, 8 * S, 6 * S);
    x.restore();
    if (tt > 4.0) star(x, bx, gY - 50 * S, 7 * S, twinkle((tt - 4.0) * 4, 8));
  }

  /* a pedal spins in the corner */
  const spin = smooth((tt - 2.6) / 0.4);
  if (spin > 0.01) {
    x.save();
    x.globalAlpha = spin;
    const cx = W * 0.22;
    const cy = H * 0.32;
    disc(x, cx, cy, 5 * S, 'rgb(220,230,160)');
    const a = tt * 7;
    const ex = cx + Math.cos(a) * 15 * S;
    const ey = cy + Math.sin(a) * 15 * S;
    x.strokeStyle = 'rgb(220,230,160)';
    x.lineWidth = 3.5 * S;
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(ex, ey);
    x.stroke();
    rr(x, ex - 6 * S, ey - 2 * S, 12 * S, 4 * S, 1 * S);
    x.fillStyle = 'rgb(160,210,90)';
    x.fill();
    x.restore();
  }

  payoff(x, tt, { cx: W * 0.45, cy: H * 0.22, R: Math.min(0.075 * W, 0.17 * H), S, spread: W * 0.18, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
