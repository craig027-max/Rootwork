/* Riv (brook) — a ~7s story scene: separate drops spill from a rocky spring, a thin silver
   trickle winds down the slope and swells into a sparkling stream past pebbles, and a little fish
   leaps out and back; then three pictograms (Rival, Rivulet, Derive) snap together. No words
   unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, star, storyScale, twinkle } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    // rivals: two flags facing each other across a line
    x.strokeStyle = 'rgb(240,240,245)';
    x.lineWidth = Math.max(1.4, R * 0.1);
    x.beginPath();
    x.moveTo(-R * 0.5, R * 0.55);
    x.lineTo(-R * 0.5, -R * 0.5);
    x.moveTo(R * 0.5, R * 0.55);
    x.lineTo(R * 0.5, -R * 0.5);
    x.moveTo(0, -R * 0.2);
    x.lineTo(0, R * 0.55);
    x.stroke();
    x.fillStyle = 'rgb(240,90,90)';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.5);
    x.lineTo(-R * 0.1, -R * 0.32);
    x.lineTo(-R * 0.5, -R * 0.14);
    x.fill();
    x.fillStyle = 'rgb(90,140,240)';
    x.beginPath();
    x.moveTo(R * 0.5, -R * 0.5);
    x.lineTo(R * 0.1, -R * 0.32);
    x.lineTo(R * 0.5, -R * 0.14);
    x.fill();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(110,190,250)';
    x.lineWidth = Math.max(2, R * 0.16);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.3, -R * 0.55);
    x.quadraticCurveTo(R * 0.5, -R * 0.2, -R * 0.1, R * 0.1);
    x.quadraticCurveTo(-R * 0.6, R * 0.35, R * 0.3, R * 0.55);
    x.stroke();
  } else {
    // derive: one source splitting into branches
    disc(x, 0, -R * 0.45, R * 0.16, 'rgb(110,190,250)');
    x.strokeStyle = 'rgb(110,190,250)';
    x.lineWidth = Math.max(1.6, R * 0.12);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(0, -R * 0.3);
    x.lineTo(0, 0);
    x.lineTo(-R * 0.45, R * 0.5);
    x.moveTo(0, 0);
    x.lineTo(R * 0.45, R * 0.5);
    x.moveTo(0, 0);
    x.lineTo(0, R * 0.55);
    x.stroke();
  }
}

const LABELS = ['Rival', 'Rivulet', 'Derive'];
const pathX = (W: number, k: number): number => W * (0.04 + k * 0.92);
const pathY = (H: number, k: number): number => H * (0.5 + k * 0.38) + Math.sin(k * 9) * H * 0.07;

export const riv: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,14,22)';
  x.fillRect(0, 0, W, H);

  // grassy slope
  x.fillStyle = 'rgb(30,70,45)';
  x.beginPath();
  x.moveTo(0, H * 0.42);
  x.lineTo(W, H * 0.72);
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.closePath();
  x.fill();
  // the spring rocks
  disc(x, W * 0.05, H * 0.46, H * 0.12, 'rgb(110,105,115)');
  disc(x, W * 0.1, H * 0.5, H * 0.08, 'rgb(130,125,135)');
  // the stream winds down and swells
  const reach = easeOut((tt - 1.0) / 1.6);
  const swell = smooth((tt - 2.4) / 1.0);
  if (reach > 0.01) {
    x.strokeStyle = 'rgb(90,170,240)';
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.lineWidth = lerp(2, H * 0.09, swell);
    x.beginPath();
    for (let k = 0; k <= 30; k++) {
      const u = (k / 30) * reach;
      if (k === 0) x.moveTo(pathX(W, u), pathY(H, u));
      else x.lineTo(pathX(W, u), pathY(H, u));
    }
    x.stroke();
  }
  // pebbles
  for (let k = 0; k < 6; k++) disc(x, W * (0.15 + k * 0.15), H * (0.8 + rnd(k, 4) * 0.12), H * 0.03, 'rgb(150,140,130)');
  // drops spill from the spring: separate dots
  for (let i = 0; i < 32; i++) {
    const st = 0.4 + rnd(i, 1) * 1.6;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    disc(x, W * 0.08 + u * W * (0.05 + rnd(i, 2) * 0.12), H * 0.42 - Math.sin(u * Math.PI) * H * (0.08 + rnd(i, 3) * 0.1) + u * H * 0.08, dot(S), 'rgba(170,220,255,' + (1 - u * 0.5).toFixed(3) + ')');
  }
  // sparkles on the water
  for (let k = 0; k < 4; k++) {
    const u = 0.2 + k * 0.2;
    star(x, pathX(W, u), pathY(H, u), 4 * S, twinkle(tt * 3 + k * 1.9, 8) * swell);
  }
  // a fish leaps out and back
  const jump = (tt - 3.2) / 0.9;
  if (jump > 0 && jump < 1) {
    const fx = lerp(pathX(W, 0.55), pathX(W, 0.7), jump);
    const fy = lerp(pathY(H, 0.55), pathY(H, 0.7), jump) - Math.sin(jump * Math.PI) * H * 0.25;
    x.save();
    x.translate(fx, fy);
    x.rotate(lerp(-0.8, 0.8, jump));
    x.fillStyle = 'rgb(250,150,80)';
    x.beginPath();
    x.ellipse(0, 0, H * 0.07, H * 0.035, 0, 0, Math.PI * 2);
    x.fill();
    x.beginPath();
    x.moveTo(-H * 0.06, 0);
    x.lineTo(-H * 0.11, -H * 0.035);
    x.lineTo(-H * 0.11, H * 0.035);
    x.fill();
    x.restore();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
