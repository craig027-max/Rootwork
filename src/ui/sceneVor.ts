/* Vor (eat) — a ~7s story scene: dark water, and a sprinkle of separate food pellets drifts
   down; a round fish swims in, opens wide and gulps them one by one — chomp, chomp — growing a
   little rounder each time, then three pictograms (carnivore, herbivore, omnivore) snap
   together. No words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, leaf, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function fish(x: CanvasRenderingContext2D, px: number, py: number, s: number, open: number, fill: string): void {
  x.fillStyle = fill;
  // tail and fins
  x.beginPath();
  x.moveTo(px - s * 0.45, py);
  x.lineTo(px - s * 0.8, py - s * 0.28);
  x.lineTo(px - s * 0.72, py);
  x.lineTo(px - s * 0.8, py + s * 0.28);
  x.fill();
  x.beginPath();
  x.moveTo(px - s * 0.1, py - s * 0.22);
  x.lineTo(px - s * 0.25, py - s * 0.42);
  x.lineTo(px + s * 0.1, py - s * 0.24);
  x.fill();
  // long oval body with stripes
  x.beginPath();
  x.ellipse(px, py, s * 0.5, s * 0.28, 0, 0, TAU);
  x.fill();
  x.fillStyle = 'rgba(255,255,255,0.35)';
  for (const sx of [-0.2, 0.0]) x.fillRect(px + sx * s, py - s * 0.24, s * 0.07, s * 0.48);
  // small mouth that opens and shuts at the nose
  x.fillStyle = 'rgb(6,16,30)';
  x.beginPath();
  x.moveTo(px + s * 0.52, py);
  x.lineTo(px + s * 0.34, py - s * 0.12 * open);
  x.lineTo(px + s * 0.34, py + s * 0.12 * open);
  x.closePath();
  x.fill();
  disc(x, px + s * 0.28, py - s * 0.09, s * 0.06, 'rgb(255,255,255)');
  disc(x, px + s * 0.29, py - s * 0.09, s * 0.03, 'rgb(20,20,30)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // carnivore: a drumstick
    disc(x, R * 0.15, -R * 0.1, R * 0.35, 'rgb(200,120,70)');
    x.fillStyle = 'rgb(245,240,225)';
    x.save();
    x.rotate(0.7);
    x.fillRect(-R * 0.06, R * 0.1, R * 0.12, R * 0.45);
    x.restore();
    disc(x, -R * 0.42, R * 0.42, R * 0.08, 'rgb(245,240,225)');
  } else if (kind === 1) {
    leaf(x, 0, 0, 0.5, R * 0.55, 'rgb(100,200,100)', 'rgb(50,130,50)');
  } else {
    // omnivore: a plate with a leaf and a drumstick
    disc(x, 0, 0, R * 0.58, 'rgb(240,240,250)');
    leaf(x, -R * 0.18, 0, 0.5, R * 0.25, 'rgb(100,200,100)', 'rgb(50,130,50)');
    disc(x, R * 0.2, -R * 0.05, R * 0.16, 'rgb(200,120,70)');
  }
}

const LABELS = ['Carnivore', 'Herbivore', 'Omnivore'];
const N = 7;

export const vor: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(6,16,30)';
  x.fillRect(0, 0, W, H);
  // pellets drift down; each gets eaten when the fish reaches it
  const swim = smooth((tt - 1.2) / 2.6);
  const fx = lerp(-W * 0.1, W * 0.88, swim);
  const fy = H * 0.62 + Math.sin(tt * 3) * H * 0.04;
  let eaten = 0;
  for (let i = 0; i < N; i++) {
    const px = W * (0.15 + 0.7 * (i / (N - 1))) + (rnd(i, 1) - 0.5) * W * 0.05;
    const drop = smooth((tt - (0.2 + i * 0.12)) / 1.2);
    const py = lerp(-4, H * (0.5 + 0.2 * rnd(i, 2)), drop) + Math.sin(tt * 2 + i) * 2 * S;
    if (fx > px - H * 0.06 && tt > 1.2) {
      eaten++;
      continue;
    }
    disc(x, px, py, Math.min(3, Math.max(2.4, 2.4 * S)), 'rgb(240,180,90)');
  }
  // chomp: the mouth snaps open near each pellet
  const chomp = Math.abs(Math.sin(tt * 12));
  const s = H * (0.42 + 0.03 * eaten);
  if (tt < 1.2) glow(x, W * 0.5, H * 0.3, H * 0.4, '240,180,90', 0.2);
  if (swim > 0.001) fish(x, fx, fy, s, tt > 1.2 && tt < 4.0 ? chomp : 0.25, 'rgb(90,170,240)');
  // a few crumbs after each gulp: separate specks
  for (let i = 0; i < eaten; i++) {
    const at = 1.2 + 2.6 * ((i + 0.5) / N);
    const u = tt - at;
    if (u < 0 || u > 0.8) continue;
    for (let j = 0; j < 3; j++) disc(x, fx + s * 0.4 + j * 3 * S, fy + (j - 1) * 4 * S + u * 10 * S, 1.5 * S, 'rgba(240,180,90,' + (1 - u / 0.8).toFixed(3) + ')');
  }
  // bubbles
  for (let i = 0; i < 6; i++) {
    const v = (tt * 0.4 + rnd(i, 6)) % 1;
    disc(x, W * rnd(i, 7), H - v * H, 1.6 * S, 'rgba(180,220,255,' + (0.6 * (1 - v)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.28, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
