/* Pulmo (lung) — a ~7s story scene: something in the dark slowly swells and sinks, then
   separate puffs of air ride in, fill two soft lobes and puff back out; then three pictograms
   (pulmonary, pulmonology, cardiopulmonary) snap together. No words unless opts.reveal; reduced
   motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function lungs(x: CanvasRenderingContext2D, px: number, py: number, s: number, b: number, fill: string): void {
  x.strokeStyle = fill;
  x.lineWidth = Math.max(2, s * 0.07);
  x.beginPath();
  x.moveTo(px, py - s * 0.6);
  x.lineTo(px, py - s * 0.2);
  x.moveTo(px, py - s * 0.2);
  x.lineTo(px - s * 0.15, py - s * 0.05);
  x.moveTo(px, py - s * 0.2);
  x.lineTo(px + s * 0.15, py - s * 0.05);
  x.stroke();
  x.fillStyle = fill;
  for (const sx of [-1, 1]) {
    x.beginPath();
    x.ellipse(px + sx * s * (0.26 + 0.03 * b), py + s * 0.08, s * (0.2 + 0.04 * b), s * (0.36 + 0.05 * b), sx * 0.15, 0, TAU);
    x.fill();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) lungs(x, 0, R * 0.1, R * 1.1, 0.5, 'rgb(250,150,170)');
  else if (kind === 1) {
    x.strokeStyle = 'rgb(120,220,220)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.moveTo(-R * 0.35, -R * 0.5);
    x.quadraticCurveTo(-R * 0.4, R * 0.2, 0, R * 0.25);
    x.quadraticCurveTo(R * 0.4, R * 0.2, R * 0.35, -R * 0.5);
    x.moveTo(0, R * 0.25);
    x.quadraticCurveTo(R * 0.05, R * 0.5, R * 0.4, R * 0.45);
    x.stroke();
    disc(x, R * 0.45, R * 0.42, R * 0.14, 'rgb(200,200,215)');
  } else {
    lungs(x, 0, R * 0.1, R * 1.0, 0.3, 'rgb(250,150,170)');
    disc(x, -R * 0.07, R * 0.15, R * 0.15, 'rgb(230,60,90)');
    disc(x, R * 0.07, R * 0.15, R * 0.15, 'rgb(230,60,90)');
    x.fillStyle = 'rgb(230,60,90)';
    x.beginPath();
    x.moveTo(-R * 0.21, R * 0.2);
    x.lineTo(R * 0.21, R * 0.2);
    x.lineTo(0, R * 0.45);
    x.fill();
  }
}

const LABELS = ['Pulmonary', 'Pulmonology', 'Cardiopulmonary'];

export const pulmo: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,16,20)';
  x.fillRect(0, 0, W, H);
  const px = W * 0.5;
  const py = H * 0.62;
  const s = H * 0.62;
  const breath = 0.5 - 0.5 * Math.cos(Math.max(0, tt - 0.3) * 2.2);
  const a = smooth(tt / 1.0);
  glow(x, px, py, s * (0.6 + 0.2 * breath), '120,220,220', 0.25 * a);
  lungs(x, px, py, s, breath, 'rgba(250,150,170,' + a.toFixed(3) + ')');
  // separate puffs of air ride in from the sides, then back out
  for (let i = 0; i < 18; i++) {
    const st = 1.0 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 1.0;
    if (u < 0 || u > 1) continue;
    const side = i % 2 === 0 ? -1 : 1;
    const sx = px + side * W * (0.35 + rnd(i, 2) * 0.12);
    const sy = py + (rnd(i, 3) - 0.5) * s * 0.8;
    const ex = px + side * s * 0.28;
    disc(x, lerp(sx, ex, u), lerp(sy, py + s * 0.05, u), dot(S), 'rgba(170,240,240,' + (1 - u * 0.7).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
