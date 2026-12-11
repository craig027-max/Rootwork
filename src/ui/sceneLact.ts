/* Lact (milk) — a ~7s story scene: a single white drop falls in the dark, then a jug tips and pours
   separate drops into a glass that fills up, with a little splash of droplets and a cat that
   comes to lap; then three pictograms (lactose, lactation, lacteal) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function glass(x: CanvasRenderingContext2D, px: number, py: number, s: number, fill: number): void {
  x.fillStyle = 'rgba(200,220,240,0.25)';
  x.fillRect(px - s * 0.25, py - s * 0.7, s * 0.5, s * 0.7);
  x.fillStyle = 'rgb(250,250,255)';
  x.fillRect(px - s * 0.23, py - s * 0.68 * fill, s * 0.46, s * 0.68 * fill);
  x.strokeStyle = 'rgb(200,220,240)';
  x.lineWidth = Math.max(1.5, s * 0.03);
  x.beginPath();
  x.rect(px - s * 0.25, py - s * 0.7, s * 0.5, s * 0.7);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) glass(x, 0, R * 0.45, R * 1.25, 0.75);
  else if (kind === 1) {
    x.fillStyle = 'rgb(240,240,250)';
    rr(x, -R * 0.22, -R * 0.2, R * 0.44, R * 0.75, R * 0.12);
    x.fill();
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.26, -R * 0.28, R * 0.52, R * 0.12);
    disc(x, 0, -R * 0.42, R * 0.13, 'rgb(250,190,150)');
  } else {
    x.fillStyle = 'rgb(250,250,255)';
    x.beginPath();
    x.moveTo(0, -R * 0.55);
    x.quadraticCurveTo(R * 0.4, R * 0.0, 0, R * 0.4);
    x.quadraticCurveTo(-R * 0.4, R * 0.0, 0, -R * 0.55);
    x.fill();
  }
}

const LABELS = ['Lactose', 'Lactation', 'Lacteal'];

export const lact: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,14,24)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.94;
  const gx = W * 0.5;
  const s = H * 0.6;
  x.fillStyle = 'rgb(60,45,35)';
  x.fillRect(0, gy, W, H - gy);
  // first drop
  if (tt < 0.9) {
    const u = tt / 0.9;
    disc(x, gx, lerp(H * 0.1, gy - s * 0.1, u), H * 0.03, 'rgb(250,250,255)');
  }
  // the jug tips and pours drops
  const tip = smooth((tt - 0.8) / 0.4) * (1 - smooth((tt - 2.9) / 0.4));
  const jx = gx - s * 0.45;
  const jy = gy - s * 1.05;
  x.save();
  x.translate(jx, jy);
  x.rotate(tip * 0.9);
  x.fillStyle = 'rgb(140,180,230)';
  rr(x, -s * 0.2, -s * 0.25, s * 0.4, s * 0.45, s * 0.08);
  x.fill();
  x.restore();
  const fill = smooth((tt - 1.2) / 1.8);
  for (let i = 0; i < 16; i++) {
    const st = 1.0 + i * 0.12;
    const u = (tt - st) / 0.35;
    if (u < 0 || u > 1) continue;
    const sx = jx + s * 0.25;
    disc(x, lerp(sx, gx, u) + rnd(i, 1) * 3, lerp(jy + s * 0.05, gy - s * 0.68 * fill, u), dot(S), 'rgb(250,250,255)');
  }
  glass(x, gx, gy, s, fill);
  // splash droplets at the rim
  for (let i = 0; i < 8; i++) {
    const u = ((tt - 1.3) * 1.6 + i / 8) % 1;
    if (tt < 1.3 || tt > 3.0) continue;
    const a = -Math.PI * (0.2 + (i / 7) * 0.6);
    disc(x, gx + Math.cos(a) * s * 0.2 * u, gy - s * 0.68 * fill + Math.sin(a) * s * 0.25 * u, dot(S), 'rgba(250,250,255,' + (1 - u).toFixed(3) + ')');
  }
  // a cat comes to lap from a saucer
  const ck = smooth((tt - 3.0) / 0.8);
  if (ck > 0.01) {
    const cx = lerp(W * 1.1, W * 0.78, ck);
    x.fillStyle = 'rgb(250,250,255)';
    x.beginPath();
    x.ellipse(W * 0.7, gy - 2, H * 0.08, H * 0.02, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgb(160,160,175)';
    x.beginPath();
    x.ellipse(cx + H * 0.12, gy - H * 0.12, H * 0.14, H * 0.08, 0, 0, TAU);
    x.fill();
    disc(x, cx - H * 0.02, gy - H * 0.1, H * 0.07, 'rgb(160,160,175)');
    for (const sx of [-1, 1]) {
      x.beginPath();
      x.moveTo(cx - H * 0.02 + sx * H * 0.06, gy - H * 0.13);
      x.lineTo(cx - H * 0.02 + sx * H * 0.05, gy - H * 0.2);
      x.lineTo(cx - H * 0.02 + sx * H * 0.01, gy - H * 0.16);
      x.fill();
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
