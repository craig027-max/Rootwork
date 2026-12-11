/* Lin (flax) — a ~7s story scene: slender stalks sway in a dark field and open little sky-blue
   flowers, then seed pods rattle loose separate seeds, and the stalks are gathered and turn into
   a folded pale cloth; then three pictograms (linen, linseed, linnet) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function cloth(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  for (let k = 0; k < 3; k++) {
    x.fillStyle = 'rgb(' + [240 - k * 12, 232 - k * 12, 210 - k * 12].join(',') + ')';
    rr(x, px - s * 0.5, py - (k + 1) * s * 0.17, s, s * 0.17, s * 0.04);
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) cloth(x, 0, R * 0.3, R * 1.1);
  else if (kind === 1) {
    for (let k = 0; k < 5; k++) {
      x.fillStyle = 'rgb(170,110,60)';
      x.beginPath();
      x.ellipse(-R * 0.35 + (k % 3) * R * 0.35, -R * 0.15 + Math.floor(k / 3) * R * 0.35, R * 0.12, R * 0.07, 0.6, 0, TAU);
      x.fill();
    }
  } else {
    x.fillStyle = 'rgb(160,120,90)';
    x.beginPath();
    x.ellipse(-R * 0.05, R * 0.05, R * 0.38, R * 0.25, -0.2, 0, TAU);
    x.fill();
    disc(x, R * 0.27, -R * 0.2, R * 0.18, 'rgb(160,120,90)');
    disc(x, R * 0.1, R * 0.05, R * 0.16, 'rgb(230,90,90)');
    disc(x, R * 0.32, -R * 0.23, R * 0.04, 'rgb(20,20,30)');
    x.fillStyle = 'rgb(90,80,70)';
    x.beginPath();
    x.moveTo(R * 0.43, -R * 0.22);
    x.lineTo(R * 0.55, -R * 0.17);
    x.lineTo(R * 0.43, -R * 0.12);
    x.fill();
  }
}

const LABELS = ['Linen', 'Linseed', 'Linnet'];

export const lin: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,14,16)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.95;
  const bloom = smooth((tt - 0.6) / 0.8);
  const gather = smooth((tt - 2.8) / 0.8);
  for (let k = 0; k < 9; k++) {
    const bx = W * (0.1 + k * 0.06);
    const px = lerp(bx, W * 0.36, gather);
    const sw = Math.sin(tt * 1.6 + k) * H * 0.04 * (1 - gather);
    const h = H * (0.45 + (k % 3) * 0.06);
    x.strokeStyle = 'rgb(130,170,90)';
    x.lineWidth = Math.max(1.5, H * 0.015);
    x.beginPath();
    x.moveTo(px, gy);
    x.quadraticCurveTo(px, gy - h * 0.6, px + sw, gy - h);
    x.stroke();
    if (bloom > 0.01) {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * TAU;
        disc(x, px + sw + Math.cos(a) * H * 0.025 * bloom, gy - h + Math.sin(a) * H * 0.025 * bloom, H * 0.02 * bloom, 'rgb(110,160,250)');
      }
      disc(x, px + sw, gy - h, H * 0.012, 'rgb(250,230,120)');
    }
  }
  // seeds rattle loose: separate dots falling and bouncing
  for (let i = 0; i < 16; i++) {
    const st = 1.6 + i * 0.07;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const sx = W * (0.1 + (i % 9) * 0.06);
    disc(x, sx + u * 8 + rnd(i, 1) * 4, lerp(gy - H * 0.45, gy - 4, u * u), dot(S), 'rgb(190,130,70)');
  }
  // the bundle becomes a folded cloth
  const ck = easeBack((tt - 3.5) / 0.5);
  if (ck > 0.01) {
    glow(x, W * 0.7, gy - H * 0.2, H * 0.3, '240,230,200', 0.3 * Math.min(1, ck));
    cloth(x, W * 0.7, gy, H * 0.55 * Math.min(1.1, ck));
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
