/* Clin (lean) — a ~7s story scene: a drooping sunflower stands in the dark; the sun rises at the
   side and the flower slowly tilts its whole stem toward it, petals opening, while separate specks
   of pollen float off; a ladder tips against a fence beside it; then three pictograms (Recline,
   Decline, Clinic) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    // a reclining deck chair
    x.strokeStyle = 'rgb(240,170,80)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.45);
    x.lineTo(-R * 0.1, R * 0.15);
    x.lineTo(R * 0.55, R * 0.15);
    x.moveTo(-R * 0.3, R * 0.5);
    x.lineTo(-R * 0.1, R * 0.15);
    x.moveTo(R * 0.45, R * 0.5);
    x.lineTo(R * 0.45, R * 0.15);
    x.stroke();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(240,100,90)';
    x.lineWidth = Math.max(2, R * 0.14);
    x.beginPath();
    x.moveTo(-R * 0.55, -R * 0.45);
    x.lineTo(-R * 0.15, -R * 0.1);
    x.lineTo(R * 0.05, -R * 0.2);
    x.lineTo(R * 0.5, R * 0.35);
    x.moveTo(R * 0.25, R * 0.38);
    x.lineTo(R * 0.52, R * 0.38);
    x.lineTo(R * 0.52, R * 0.1);
    x.stroke();
  } else {
    // a small clinic building with a green plus
    x.fillStyle = 'rgb(235,240,250)';
    x.fillRect(-R * 0.55, -R * 0.25, R * 1.1, R * 0.8);
    x.fillStyle = 'rgb(110,190,240)';
    x.beginPath();
    x.moveTo(-R * 0.65, -R * 0.25);
    x.lineTo(0, -R * 0.6);
    x.lineTo(R * 0.65, -R * 0.25);
    x.fill();
    x.fillStyle = 'rgb(70,190,110)';
    x.fillRect(-R * 0.06, -R * 0.15, R * 0.12, R * 0.4);
    x.fillRect(-R * 0.2, -R * 0.01, R * 0.4, R * 0.12);
  }
}

const LABELS = ['Recline', 'Decline', 'Clinic'];

export const clin: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,12,24)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  const sun = smooth((tt - 0.8) / 1.6);
  if (sun > 0.01) {
    glow(x, W * 0.9, H * 0.5, H * 0.8, '255,190,100', 0.45 * sun);
    disc(x, W * 0.9, lerp(ground + H * 0.1, H * 0.45, sun), H * 0.11, 'rgb(255,205,110)');
  }
  x.fillStyle = 'rgb(35,70,45)';
  x.fillRect(0, ground, W, H - ground);
  // fence and a ladder that tips against it
  x.fillStyle = 'rgb(130,100,80)';
  for (let k = 0; k < 4; k++) x.fillRect(W * (0.05 + k * 0.06), ground - H * 0.4, W * 0.03, H * 0.4);
  x.fillRect(W * 0.04, ground - H * 0.32, W * 0.24, H * 0.04);
  const tip = smooth((tt - 2.6) / 0.6);
  x.save();
  x.translate(W * 0.36, ground);
  x.rotate(lerp(0, -0.42, tip));
  x.strokeStyle = 'rgb(220,190,120)';
  x.lineWidth = Math.max(2, 2 * S);
  x.beginPath();
  x.moveTo(-H * 0.06, 0);
  x.lineTo(-H * 0.06, -H * 0.5);
  x.moveTo(H * 0.06, 0);
  x.lineTo(H * 0.06, -H * 0.5);
  for (let k = 1; k < 5; k++) {
    x.moveTo(-H * 0.06, -k * H * 0.1);
    x.lineTo(H * 0.06, -k * H * 0.1);
  }
  x.stroke();
  x.restore();
  // the sunflower tilts toward the sun
  const tilt = smooth((tt - 1.4) / 1.8);
  const fx = W * 0.62;
  const len = H * 0.55;
  const ang = lerp(-0.25, 0.42, tilt);
  const hx = fx + Math.sin(ang) * len;
  const hy = ground - Math.cos(ang) * len;
  x.strokeStyle = 'rgb(80,170,80)';
  x.lineWidth = Math.max(3, 3 * S);
  x.beginPath();
  x.moveTo(fx, ground);
  x.quadraticCurveTo(fx, ground - len * 0.5, hx, hy);
  x.stroke();
  const openP = lerp(0.5, 1, tilt);
  x.fillStyle = 'rgb(255,205,60)';
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    x.beginPath();
    x.ellipse(hx + Math.cos(a) * H * 0.1 * openP, hy + Math.sin(a) * H * 0.1 * openP, H * 0.06 * openP, H * 0.025, a, 0, Math.PI * 2);
    x.fill();
  }
  disc(x, hx, hy, H * 0.07, 'rgb(120,80,40)');
  // pollen floats off: separate specks
  for (let i = 0; i < 26; i++) {
    const st = 1.8 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 1.4;
    if (u < 0 || u > 1) continue;
    disc(x, hx + u * W * (0.05 + rnd(i, 2) * 0.15), hy - u * H * (0.1 + rnd(i, 3) * 0.3) + Math.sin(u * 8 + i) * 3, dot(S), 'rgba(255,225,90,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
