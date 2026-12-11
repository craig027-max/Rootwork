/* Saur (lizard) — a ~7s story scene: the dark ground thuds and separate pebbles jump with
   each heavy step; then a huge long-necked, long-tailed lizard-giant strides in, plates on its
   back, and lifts its head with a roar of breath puffs, then three pictograms (dinosaur,
   stegosaurus, pterosaur) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function beast(x: CanvasRenderingContext2D, px: number, gY: number, s: number, ph: number, neck: number, plates: boolean, fill: string): void {
  x.fillStyle = fill;
  // legs
  for (const [lx, o] of [[-0.25, 0], [0.2, Math.PI]] as [number, number][]) {
    const sw = Math.sin(ph + o) * s * 0.06;
    x.fillRect(px + lx * s + sw - s * 0.06, gY - s * 0.35, s * 0.12, s * 0.35);
  }
  // body
  x.beginPath();
  x.ellipse(px, gY - s * 0.42, s * 0.42, s * 0.2, 0, 0, TAU);
  x.fill();
  // tail
  x.beginPath();
  x.moveTo(px - s * 0.35, gY - s * 0.5);
  x.quadraticCurveTo(px - s * 0.8, gY - s * 0.45, px - s * 1.0, gY - s * 0.2);
  x.lineTo(px - s * 0.35, gY - s * 0.32);
  x.fill();
  // neck and head
  const hx = px + s * (0.55 + 0.1 * neck);
  const hy = gY - s * (0.75 + 0.25 * neck);
  x.strokeStyle = fill;
  x.lineWidth = s * 0.13;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px + s * 0.3, gY - s * 0.5);
  x.quadraticCurveTo(px + s * 0.5, gY - s * 0.6, hx, hy);
  x.stroke();
  x.beginPath();
  x.ellipse(hx + s * 0.08, hy, s * 0.14, s * 0.08, -0.2 * neck, 0, TAU);
  x.fill();
  disc(x, hx + s * 0.1, hy - s * 0.03, s * 0.025, 'rgb(20,20,20)');
  if (plates) {
    x.fillStyle = 'rgb(240,150,90)';
    for (let k = 0; k < 5; k++) {
      const bx = px - s * 0.3 + k * s * 0.15;
      x.beginPath();
      x.moveTo(bx - s * 0.06, gY - s * 0.58);
      x.lineTo(bx, gY - s * 0.78);
      x.lineTo(bx + s * 0.06, gY - s * 0.58);
      x.fill();
    }
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) beast(x, R * 0.05, R * 0.55, R * 0.9, 0, 1, false, 'rgb(110,200,180)');
  else if (kind === 1) beast(x, R * 0.1, R * 0.55, R * 0.85, 0, 0, true, 'rgb(110,200,180)');
  else {
    // pterosaur: a flying reptile with wide pointed wings
    x.fillStyle = 'rgb(110,200,180)';
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(-R * 0.65, -R * 0.3);
    x.lineTo(-R * 0.2, R * 0.1);
    x.lineTo(R * 0.2, R * 0.1);
    x.lineTo(R * 0.65, -R * 0.3);
    x.closePath();
    x.fill();
    x.beginPath();
    x.moveTo(-R * 0.05, -R * 0.05);
    x.lineTo(R * 0.12, -R * 0.35);
    x.lineTo(R * 0.4, -R * 0.3);
    x.lineTo(R * 0.1, -R * 0.15);
    x.fill();
  }
}

const LABELS = ['Dinosaur', 'Stegosaurus', 'Pterosaur'];

export const saur: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '45,212,191';
  x.fillStyle = 'rgb(10,16,16)';
  x.fillRect(0, 0, W, H);
  const gY = H * 0.9;
  // thuds: the ground shakes on each step
  const step = Math.floor(tt / 0.55);
  const since = tt - step * 0.55;
  const shake = tt < 3.4 ? Math.exp(-since * 10) * 2 * S : 0;
  x.fillStyle = 'rgb(50,44,34)';
  x.fillRect(0, gY + shake, W, H - gY);
  // pebbles jump with each thud: separate specks
  for (let i = 0; i < 12; i++) {
    const v = since * 2.2;
    if (tt > 3.4 || v > 1) continue;
    const px = W * rnd(i + step * 13, 1);
    const hop = Math.sin(v * Math.PI) * H * (0.04 + 0.05 * rnd(i, 2));
    disc(x, px, gY - 2 * S - hop, Math.min(3, Math.max(2.2, 2 * S)), 'rgb(170,150,120)');
  }
  // the giant strides in
  const walk = smooth((tt - 1.1) / 2.2);
  if (walk > 0.001) {
    const s = H * 0.56;
    const px = lerp(-s * 0.6, W * 0.45, walk);
    const neck = 0.4 * smooth((tt - 3.3) / 0.5);
    beast(x, px, gY + shake, s, tt * 6 * (walk < 1 ? 1 : 0), neck, true, 'rgb(' + col + ')');
    // breath puffs as it lifts its head
    const u = tt - 3.5;
    if (u > 0 && u < 1.2) {
      const hx = px + s * 0.75;
      const hy = gY - s * 1.0;
      for (let i = 0; i < 6; i++) disc(x, hx + u * W * 0.12 + i * 3 * S, hy + (rnd(i, 4) - 0.5) * 10 * S, 2 * S, 'rgba(230,230,240,' + (1 - u / 1.2).toFixed(3) + ')');
    }
  } else if (tt < 1.0) glow(x, W * 0.1, gY, H * 0.3, col, 0.3);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
