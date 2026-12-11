/* Api (bee) — a ~7s story scene: a little striped flyer zigzags through dark flowers, visiting
   each in turn and gathering separate grains of pollen, then carries them home to a hive box;
   then three pictograms (apiary, apian, apiculture) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { TAU, disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function bug(x: CanvasRenderingContext2D, px: number, py: number, s: number, flap: number): void {
  x.fillStyle = 'rgba(220,240,255,0.8)';
  x.beginPath();
  x.ellipse(px - s * 0.05, py - s * 0.3, s * 0.18, s * (0.1 + 0.08 * flap), -0.4, 0, TAU);
  x.fill();
  x.fillStyle = 'rgb(255,200,40)';
  x.beginPath();
  x.ellipse(px, py, s * 0.32, s * 0.22, 0, 0, TAU);
  x.fill();
  x.fillStyle = 'rgb(40,30,20)';
  x.fillRect(px - s * 0.1, py - s * 0.2, s * 0.08, s * 0.4);
  x.fillRect(px + s * 0.08, py - s * 0.2, s * 0.08, s * 0.4);
  disc(x, px + s * 0.32, py - s * 0.02, s * 0.12, 'rgb(40,30,20)');
}

function box(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(240,200,120)';
  for (let k = 0; k < 3; k++) {
    rr(x, px - s * 0.5, py - (k + 1) * s * 0.3, s, s * 0.27, s * 0.04);
    x.fill();
  }
  x.fillStyle = 'rgb(200,150,80)';
  x.fillRect(px - s * 0.6, py - s * 1.0, s * 1.2, s * 0.1);
  disc(x, px, py - s * 0.15, s * 0.06, 'rgb(60,40,20)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    box(x, -R * 0.28, R * 0.5, R * 0.45);
    box(x, R * 0.28, R * 0.5, R * 0.45);
  } else if (kind === 1) bug(x, -R * 0.05, R * 0.1, R * 1.1, 0.5);
  else {
    x.fillStyle = 'rgb(240,170,40)';
    rr(x, -R * 0.35, -R * 0.25, R * 0.7, R * 0.75, R * 0.15);
    x.fill();
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.38, -R * 0.4, R * 0.76, R * 0.15);
    x.fillStyle = 'rgb(255,220,120)';
    x.fillRect(-R * 0.25, 0, R * 0.5, R * 0.25);
  }
}

const LABELS = ['Apiary', 'Apian', 'Apiculture'];
const FLOWERS: [number, string][] = [[0.15, '250,130,170'], [0.32, '180,150,250'], [0.5, '250,200,90']];

export const api: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,16,14)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.95;
  const fy = H * 0.66;
  FLOWERS.forEach(([fx, c]) => {
    x.strokeStyle = 'rgb(90,160,90)';
    x.lineWidth = Math.max(2, H * 0.025);
    x.beginPath();
    x.moveTo(W * fx, gy);
    x.lineTo(W * fx, fy);
    x.stroke();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      disc(x, W * fx + Math.cos(a) * H * 0.07, fy + Math.sin(a) * H * 0.07, H * 0.055, 'rgb(' + c + ')');
    }
    disc(x, W * fx, fy, H * 0.045, 'rgb(255,220,90)');
  });
  box(x, W * 0.82, gy, H * 0.5);
  // the flyer visits each flower, then goes home
  const stops: [number, number][] = [[-0.05, 0.3], [0.15, 0.55], [0.32, 0.55], [0.5, 0.55], [0.82, 0.75]];
  const prog = Math.max(0, Math.min(stops.length - 1, (tt - 0.5) / 0.75));
  const i0 = Math.floor(prog);
  const f = smooth(prog - i0);
  const p = stops[i0] ?? [0, 0];
  const q = stops[Math.min(stops.length - 1, i0 + 1)] ?? p;
  const bx = W * lerp(p[0], q[0], f);
  const by = H * lerp(p[1], q[1], f) - Math.sin(f * Math.PI) * H * 0.15 + Math.sin(tt * 20) * 1.5;
  const home = smooth((tt - 3.5) / 0.3);
  if (home < 1) bug(x, bx, by, H * 0.34 * (1 - home * 0.6), Math.abs(Math.sin(tt * 40)));
  // pollen: separate grains that puff from each flower as it lands
  for (let i = 0; i < 18; i++) {
    const k = i % 3;
    const st = 0.5 + (k + 1) * 0.75 - 0.1 + (i / 18) * 0.2;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const fx = W * (FLOWERS[k]?.[0] ?? 0.5);
    const a = (i / 18) * TAU * 3 + rnd(i, 1);
    disc(x, fx + Math.cos(a) * H * (0.06 + u * 0.12), fy + Math.sin(a) * H * (0.06 + u * 0.1), dot(S), 'rgba(255,220,90,' + (1 - u).toFixed(3) + ')');
  }
  if (home > 0.01) glow(x, W * 0.82, gy - H * 0.25, H * 0.3, '255,200,90', 0.4 * home);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
