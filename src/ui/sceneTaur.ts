/* Taur (bull) — a ~7s story scene: two puffs of breath appear in the dark, then a heavy horned
   animal paws the dirt, snorts separate puffs of steam, and charges at a red flag that flaps
   away; then three pictograms (Taurus, Taurean, Minotaur) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function beast(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string, step: number, headDx: number, headDy: number, headR: number): void {
  x.fillStyle = c;
  for (const [lx, ph] of [[-0.3, 0], [-0.15, Math.PI], [0.18, Math.PI], [0.32, 0]] as const) {
    const sw = Math.sin(step + ph) * s * 0.08;
    x.fillRect(px + lx * s + sw - s * 0.045, py - s * 0.28, s * 0.09, s * 0.28);
  }
  x.beginPath();
  x.ellipse(px, py - s * 0.38, s * 0.42, s * 0.18, 0, 0, TAU);
  x.fill();
  disc(x, px + headDx * s, py + headDy * s, headR * s, c);
}

function starDot(x: CanvasRenderingContext2D, px: number, py: number, r: number): void {
  disc(x, px, py, r, 'rgb(255,230,140)');
}

function bullHead(x: CanvasRenderingContext2D, px: number, py: number, r: number): void {
  x.strokeStyle = 'rgb(240,230,200)';
  x.lineWidth = Math.max(2, r * 0.3);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px - r * 0.6, py - r * 0.5);
  x.quadraticCurveTo(px - r * 1.2, py - r * 0.6, px - r * 1.0, py - r * 1.3);
  x.moveTo(px + r * 0.6, py - r * 0.5);
  x.quadraticCurveTo(px + r * 1.2, py - r * 0.6, px + r * 1.0, py - r * 1.3);
  x.stroke();
  x.lineCap = 'butt';
  disc(x, px, py, r, 'rgb(110,70,50)');
  disc(x, px, py + r * 0.45, r * 0.5, 'rgb(150,100,80)');
  disc(x, px - r * 0.18, py + r * 0.45, r * 0.09, 'rgb(40,25,20)');
  disc(x, px + r * 0.18, py + r * 0.45, r * 0.09, 'rgb(40,25,20)');
  disc(x, px - r * 0.38, py - r * 0.2, r * 0.1, 'rgb(20,15,15)');
  disc(x, px + r * 0.38, py - r * 0.2, r * 0.1, 'rgb(20,15,15)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) bullHead(x, 0, R * 0.15, R * 0.38);
  else if (kind === 1) {
    const pts: [number, number][] = [[-0.5, -0.4], [-0.2, 0], [0, 0.25], [0.2, 0], [0.5, -0.4]];
    x.strokeStyle = 'rgba(255,230,140,0.6)';
    x.lineWidth = R * 0.04;
    x.beginPath();
    pts.forEach(([a, b], k) => (k === 0 ? x.moveTo(a * R, b * R) : x.lineTo(a * R, b * R)));
    x.stroke();
    for (const [a, b] of pts) starDot(x, a * R, b * R, R * 0.08);
  } else {
    x.strokeStyle = 'rgb(200,170,120)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.rect(-R * 0.5, -R * 0.5, R * 1.0, R * 1.0);
    x.moveTo(-R * 0.3, -R * 0.5);
    x.lineTo(-R * 0.3, R * 0.25);
    x.lineTo(R * 0.25, R * 0.25);
    x.lineTo(R * 0.25, -R * 0.25);
    x.lineTo(-R * 0.05, -R * 0.25);
    x.lineTo(-R * 0.05, R * 0.05);
    x.stroke();
  }
}

const LABELS = ['Taurus', 'Taurean', 'Minotaur'];

export const taur: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,12,10)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.92;
  x.fillStyle = 'rgb(70,45,30)';
  x.fillRect(0, gy, W, H - gy);
  const s = H * 0.7;
  const ch = smooth((tt - 2.4) / 0.9);
  const bx = lerp(W * 0.3, W * 0.72, ch);
  const paw = tt > 0.9 && tt < 2.4 ? Math.sin(tt * 10) : 0;
  if (tt > 0.6) {
    beast(x, bx, gy, s, 'rgb(110,70,50)', paw, 0, 0, 0);
    bullHead(x, bx + s * 0.45, gy - s * 0.42, s * 0.15);
  }
  // the flag flaps away as it charges
  const fx = lerp(W * 0.82, W * 1.2, smooth((tt - 2.9) / 0.6));
  x.fillStyle = 'rgb(220,40,50)';
  x.beginPath();
  x.moveTo(fx, gy - s * 0.7);
  x.quadraticCurveTo(fx + W * 0.06, gy - s * 0.6 + Math.sin(tt * 8) * 4, fx + W * 0.03, gy - s * 0.25);
  x.lineTo(fx, gy - s * 0.25);
  x.fill();
  // steam puffs from the nostrils, and dirt from the pawing: separate dots
  const nx = bx + s * 0.45 + s * 0.15;
  for (let i = 0; i < 12; i++) {
    const st = 0.2 + i * 0.2;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    disc(x, nx + u * H * 0.25 + rnd(i, 1) * 4, gy - s * 0.35 + (i % 2 ? -1 : 1) * u * H * 0.06 + rnd(i, 2) * 4, dot(S), 'rgba(230,230,240,' + (1 - u).toFixed(3) + ')');
  }
  for (let i = 0; i < 10; i++) {
    const st = 1.0 + i * 0.14;
    const u = (tt - st) / 0.6;
    if (u < 0 || u > 1) continue;
    disc(x, bx + s * 0.32 - u * H * 0.3 - rnd(i, 3) * 6, gy - Math.sin(u * Math.PI) * H * 0.12 - rnd(i, 4) * 3, dot(S), 'rgba(150,110,70,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
