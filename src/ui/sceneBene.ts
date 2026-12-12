/* Bene (good) — a ~7s story scene: a soggy puppy shivers in the rain, separate raindrops falling; a kid with an umbrella walks up and holds it over the puppy, the rain stops hitting it, its tail wags and a little heart of dots pops; then three pictograms (Benefit, Benefactor, Benevolent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,90,110)';
    x.fillRect(-R * 0.34, -R * 0.1, R * 0.68, R * 0.46);
    x.fillStyle = 'rgb(250,210,80)';
    x.fillRect(-R * 0.06, -R * 0.1, R * 0.12, R * 0.46);
    x.fillRect(-R * 0.4, -R * 0.24, R * 0.8, R * 0.14);
  } else if (kind === 1) {
    for (const s of [-1, 1]) disc(x, s * R * 0.22, -R * 0.16, R * 0.11, 'rgb(240,200,160)');
    line(x, [-R * 0.2, R * 0.04, R * 0.2, R * 0.04], 'rgb(240,200,160)', Math.max(1.6, R * 0.08));
    disc(x, 0, R * 0.28, R * 0.1, 'rgb(250,200,60)');
  } else {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const hx = 16 * Math.pow(Math.sin(a), 3);
      const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      disc(x, hx * R * 0.022, hy * R * 0.022, R * 0.06, 'rgb(250,120,150)');
    }
  }
}

const LABELS = ['Benefit', 'Benefactor', 'Benevolent'];

export const bene: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,32,44)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(60,80,70)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const px = W * 0.62;
  const py = H * 0.8;
  const walk = smooth((tt - 0.8) / 1.4);
  const kx = lerp(W * 0.1, px - W * 0.1, walk);
  const covered = walk > 0.95;
  const ux = kx + W * 0.06;
  const uy = H * 0.62;
  const ur = Math.min(W * 0.1, H * 0.26);
  // rain: separate drops, skipped under the umbrella
  for (let i = 0; i < 40; i++) {
    const ph = ((still ? 0.6 : tt * 1.1) + rnd(i, 1)) % 1;
    const rx = W * rnd(i, 2);
    const ry = H * (0.36 + 0.52 * ph);
    if (ry > uy && Math.abs(rx - ux) < ur) continue;
    disc(x, rx, ry, dot(S), 'rgba(160,200,240,0.75)');
  }
  // puppy: shivers until covered, then wags
  const shiver = covered ? 0 : Math.sin(tt * 40) * W * 0.003;
  const wag = covered ? Math.sin(tt * 25) * 0.6 : -0.3;
  line(x, [px + W * 0.05, py - H * 0.02, px + W * 0.05 + Math.cos(-1.2 + wag) * W * 0.04, py - H * 0.02 + Math.sin(-1.2 + wag) * H * 0.1], 'rgb(200,160,110)', Math.max(2, H * 0.025));
  ell(x, px + shiver, py, W * 0.05, H * 0.06, 'rgb(200,160,110)');
  disc(x, px - W * 0.05 + shiver, py - H * 0.05, H * 0.05, 'rgb(200,160,110)');
  ell(x, px - W * 0.04 + shiver, py - H * 0.06, W * 0.01, H * 0.04, 'rgb(150,110,70)');
  disc(x, px - W * 0.065 + shiver, py - H * 0.06, H * 0.01, 'rgb(20,20,20)');
  // the kid with the umbrella
  x.fillStyle = 'rgb(250,180,60)';
  x.fillRect(kx - W * 0.02, H * 0.73, W * 0.04, H * 0.15);
  disc(x, kx, H * 0.68, H * 0.05, 'rgb(240,200,160)');
  line(x, [kx + W * 0.02, H * 0.76, ux, uy], 'rgb(90,70,60)', Math.max(1.5, H * 0.015));
  x.fillStyle = 'rgb(220,60,80)';
  x.beginPath();
  x.arc(ux, uy, ur, Math.PI, 0);
  x.closePath();
  x.fill();
  if (covered && tt < 4.4) {
    const p = smooth((tt - 2.6) / 0.4) * (1 - smooth((tt - 4.0) / 0.4));
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      const hx = 16 * Math.pow(Math.sin(a), 3);
      const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      disc(x, px + hx * H * 0.005, py - H * 0.2 + hy * H * 0.005, dot(S), 'rgba(250,120,150,' + p.toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
