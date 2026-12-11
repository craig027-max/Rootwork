/* Hipp (horse) — a ~7s story scene: drumming hoof marks appear in the dark, then a horse with a
   flowing mane gallops across the card, kicking up separate clods of dust; then three
   pictograms (hippopotamus, hippocampus, hippodrome) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { TAU, disc, rr, type SceneFn } from './sceneUtil';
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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(170,150,190)';
    rr(x, -R * 0.5, -R * 0.35, R * 1.0, R * 0.75, R * 0.3);
    x.fill();
    disc(x, -R * 0.3, -R * 0.42, R * 0.12, 'rgb(170,150,190)');
    disc(x, R * 0.3, -R * 0.42, R * 0.12, 'rgb(170,150,190)');
    disc(x, -R * 0.2, R * 0.15, R * 0.07, 'rgb(60,40,70)');
    disc(x, R * 0.2, R * 0.15, R * 0.07, 'rgb(60,40,70)');
    disc(x, -R * 0.2, -R * 0.15, R * 0.06, 'rgb(20,20,30)');
    disc(x, R * 0.2, -R * 0.15, R * 0.06, 'rgb(20,20,30)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(250,190,80)';
    x.lineWidth = R * 0.2;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(0, -R * 0.3);
    x.quadraticCurveTo(R * 0.35, 0, 0, R * 0.25);
    x.quadraticCurveTo(-R * 0.15, R * 0.55, R * 0.15, R * 0.5);
    x.stroke();
    x.lineCap = 'butt';
    disc(x, R * 0.05, -R * 0.4, R * 0.17, 'rgb(250,190,80)');
    x.fillStyle = 'rgb(250,190,80)';
    x.fillRect(R * 0.15, -R * 0.42, R * 0.3, R * 0.1);
  } else {
    x.strokeStyle = 'rgb(200,160,110)';
    x.lineWidth = R * 0.14;
    x.beginPath();
    x.ellipse(0, R * 0.1, R * 0.55, R * 0.32, 0, 0, TAU);
    x.stroke();
    x.strokeStyle = 'rgb(230,230,240)';
    x.lineWidth = R * 0.05;
    x.beginPath();
    x.moveTo(0, R * 0.1);
    x.lineTo(0, -R * 0.55);
    x.stroke();
    x.fillStyle = 'rgb(240,80,90)';
    x.fillRect(0, -R * 0.55, R * 0.28, R * 0.18);
  }
}

const LABELS = ['Hippopotamus', 'Hippocampus', 'Hippodrome'];

export const hipp: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,14,12)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.92;
  x.fillStyle = 'rgb(50,40,28)';
  x.fillRect(0, gy, W, H - gy);
  // hoof marks drum in, one by one
  for (let k = 0; k < 8; k++) {
    const a = smooth((tt - (0.2 + k * 0.12)) / 0.1) * (1 - smooth((tt - 1.6) / 0.4));
    if (a > 0.01) {
      x.fillStyle = 'rgba(200,170,120,' + a.toFixed(3) + ')';
      x.beginPath();
      x.arc(W * (0.1 + k * 0.11), gy - H * 0.04 - (k % 2) * H * 0.05, H * 0.035, Math.PI, 0);
      x.fill();
    }
  }
  // the horse gallops across
  const gp = (tt - 1.3) / 2.6;
  if (gp > 0) {
    const s = H * 0.75;
    const hx = lerp(-W * 0.15, W * 0.6, smooth(Math.min(1, gp)));
    const run = gp < 1 ? 1 : 0;
    const bob = Math.abs(Math.sin(tt * 12)) * H * 0.04 * run;
    const c = 'rgb(170,110,70)';
    beast(x, hx, gy - bob, s, c, tt * 12 * run, 0.0, 0, 0);
    x.strokeStyle = c;
    x.lineWidth = s * 0.14;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(hx + s * 0.3, gy - bob - s * 0.45);
    x.lineTo(hx + s * 0.5, gy - bob - s * 0.75);
    x.lineTo(hx + s * 0.68, gy - bob - s * 0.65);
    x.stroke();
    x.strokeStyle = 'rgb(60,40,30)';
    x.lineWidth = s * 0.06;
    x.beginPath();
    x.moveTo(hx + s * 0.44, gy - bob - s * 0.8);
    x.lineTo(hx + s * 0.25, gy - bob - s * 0.55 + Math.sin(tt * 12) * 3);
    x.moveTo(hx - s * 0.4, gy - bob - s * 0.42);
    x.lineTo(hx - s * 0.6, gy - bob - s * 0.25 + Math.sin(tt * 12) * 4);
    x.stroke();
    x.lineCap = 'butt';
  }
  // clods of dust: separate specks kicked up behind
  for (let i = 0; i < 18; i++) {
    const st = 1.4 + i * 0.13;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const ox = lerp(-W * 0.15, W * 0.6, smooth(Math.min(1, (st - 1.3) / 2.6))) - H * 0.25;
    disc(x, ox - u * 18 + rnd(i, 1) * 6, gy - Math.sin(u * Math.PI) * H * 0.15 - rnd(i, 2) * 5, dot(S), 'rgba(200,170,120,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
