/* Can (dog) — a ~7s story scene: little paw prints appear one by one across the dark, then a
   ball bounces past and a floppy-eared pup bounds after it, tail wagging, kicking up separate
   bits of grass; then three pictograms (canine, canid, canary) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pup(x: CanvasRenderingContext2D, px: number, py: number, s: number, wag: number): void {
  const c = 'rgb(200,150,100)';
  x.fillStyle = c;
  rr(x, px - s * 0.45, py - s * 0.45, s * 0.8, s * 0.32, s * 0.15);
  x.fill();
  for (const lx of [-0.35, -0.15, 0.1, 0.25]) x.fillRect(px + lx * s, py - s * 0.2, s * 0.09, s * 0.2);
  disc(x, px + s * 0.42, py - s * 0.55, s * 0.2, c);
  disc(x, px + s * 0.58, py - s * 0.5, s * 0.1, c);
  disc(x, px + s * 0.66, py - s * 0.52, s * 0.04, 'rgb(30,30,40)');
  disc(x, px + s * 0.45, py - s * 0.6, s * 0.035, 'rgb(30,30,40)');
  x.fillStyle = 'rgb(140,95,60)';
  x.beginPath();
  x.ellipse(px + s * 0.32, py - s * 0.5, s * 0.07, s * 0.16, 0.3, 0, TAU);
  x.fill();
  x.strokeStyle = c;
  x.lineWidth = Math.max(2, s * 0.07);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px - s * 0.42, py - s * 0.4);
  x.lineTo(px - s * 0.62, py - s * (0.6 + 0.12 * wag));
  x.stroke();
  x.lineCap = 'butt';
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.42, 'rgb(200,150,100)');
    for (const sx of [-1, 1]) {
      x.fillStyle = 'rgb(140,95,60)';
      x.beginPath();
      x.ellipse(sx * R * 0.4, R * 0.0, R * 0.13, R * 0.3, sx * 0.3, 0, TAU);
      x.fill();
      disc(x, sx * R * 0.15, -R * 0.1, R * 0.06, 'rgb(30,30,40)');
    }
    disc(x, 0, R * 0.12, R * 0.09, 'rgb(30,30,40)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(170,170,185)';
    x.beginPath();
    x.moveTo(-R * 0.45, -R * 0.5);
    x.lineTo(-R * 0.15, -R * 0.2);
    x.lineTo(R * 0.15, -R * 0.2);
    x.lineTo(R * 0.45, -R * 0.5);
    x.lineTo(R * 0.4, R * 0.1);
    x.lineTo(0, R * 0.5);
    x.lineTo(-R * 0.4, R * 0.1);
    x.closePath();
    x.fill();
    disc(x, -R * 0.16, -R * 0.02, R * 0.06, 'rgb(250,210,90)');
    disc(x, R * 0.16, -R * 0.02, R * 0.06, 'rgb(250,210,90)');
    disc(x, 0, R * 0.32, R * 0.07, 'rgb(30,30,40)');
  } else {
    x.fillStyle = 'rgb(255,220,60)';
    x.beginPath();
    x.ellipse(-R * 0.05, R * 0.1, R * 0.4, R * 0.26, -0.2, 0, TAU);
    x.fill();
    disc(x, R * 0.28, -R * 0.2, R * 0.2, 'rgb(255,220,60)');
    disc(x, R * 0.33, -R * 0.24, R * 0.04, 'rgb(30,30,40)');
    x.fillStyle = 'rgb(250,150,40)';
    x.beginPath();
    x.moveTo(R * 0.46, -R * 0.22);
    x.lineTo(R * 0.6, -R * 0.16);
    x.lineTo(R * 0.46, -R * 0.1);
    x.fill();
  }
}

const LABELS = ['Canine', 'Canid', 'Canary'];

export const can: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,18,12)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.92;
  x.fillStyle = 'rgb(30,50,30)';
  x.fillRect(0, gy, W, H - gy);
  // paw prints appear one by one
  for (let k = 0; k < 6; k++) {
    const a = smooth((tt - (0.2 + k * 0.22)) / 0.15) * (1 - smooth((tt - 2.2) / 0.5));
    if (a <= 0.01) continue;
    const px = W * (0.12 + k * 0.14);
    const py = H * (k % 2 ? 0.72 : 0.8);
    const col = 'rgba(200,150,100,' + a.toFixed(3) + ')';
    disc(x, px, py, H * 0.045, col);
    for (let j = 0; j < 3; j++) disc(x, px + (j - 1) * H * 0.04, py - H * 0.055, H * 0.018, col);
  }
  // ball bounces past, pup bounds after it
  const bt = tt - 1.8;
  if (bt > 0) {
    const bp = Math.min(1, bt / 1.8);
    const bx = lerp(-W * 0.05, W * 0.8, bp);
    const by = gy - H * 0.07 - Math.abs(Math.sin(bp * Math.PI * 3)) * H * 0.3 * (1 - bp * 0.6);
    disc(x, bx, by, H * 0.07, 'rgb(240,90,90)');
    const pk = smooth((tt - 2.1) / 1.8);
    const px = lerp(-W * 0.2, W * 0.58, pk);
    const hop = pk < 1 ? Math.abs(Math.sin(tt * 9)) * H * 0.06 : 0;
    pup(x, px, gy - hop, H * 0.45, Math.sin(tt * 18));
    for (let i = 0; i < 14; i++) {
      const st = 2.2 + i * 0.12;
      const u = (tt - st) / 0.6;
      if (u < 0 || u > 1) continue;
      const ox = lerp(-W * 0.2, W * 0.58, smooth((st - 2.1) / 1.8)) - H * 0.2;
      disc(x, ox - u * 16 + rnd(i, 1) * 5, gy - Math.sin(u * Math.PI) * H * 0.12 - rnd(i, 2) * 4, dot(S), 'rgba(120,200,100,' + (1 - u).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
