/* Sult (leap) — a ~7s story scene: two gold eyes blink above a dark pond, then a frog crouches,
   springs in a big arc from lily pad to lily pad and lands with a splash of separate droplets and
   ripples; then three pictograms (Result, Consult, Insult) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function bubble(x: CanvasRenderingContext2D, px: number, py: number, r: number, col: string, left: boolean): void {
  x.fillStyle = col;
  x.beginPath();
  x.ellipse(px, py, r, r * 0.7, 0, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.moveTo(px + (left ? -r * 0.4 : r * 0.4), py + r * 0.5);
  x.lineTo(px + (left ? -r * 0.8 : r * 0.8), py + r * 0.95);
  x.lineTo(px + (left ? -r * 0.05 : r * 0.05), py + r * 0.6);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.5, -R * 0.5, R * 1.0, R * 1.0);
    x.strokeStyle = 'rgb(60,190,100)';
    x.lineWidth = Math.max(2, R * 0.18);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.3, 0);
    x.lineTo(-R * 0.05, R * 0.25);
    x.lineTo(R * 0.35, -R * 0.3);
    x.stroke();
  } else if (kind === 1) {
    bubble(x, -R * 0.22, -R * 0.2, R * 0.38, 'rgb(120,190,250)', true);
    bubble(x, R * 0.25, R * 0.15, R * 0.34, 'rgb(250,210,110)', false);
  } else {
    // a spiky shout bubble with a scribble
    x.fillStyle = 'rgb(240,90,90)';
    x.beginPath();
    for (let k = 0; k < 16; k++) {
      const r = (k % 2 === 0 ? 0.62 : 0.42) * R;
      const a = (k * Math.PI) / 8;
      if (k === 0) x.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.8);
      else x.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8);
    }
    x.closePath();
    x.fill();
    x.strokeStyle = 'rgb(250,250,255)';
    x.lineWidth = Math.max(1.4, R * 0.09);
    x.beginPath();
    x.moveTo(-R * 0.25, R * 0.05);
    x.lineTo(-R * 0.1, -R * 0.12);
    x.lineTo(R * 0.05, R * 0.08);
    x.lineTo(R * 0.2, -R * 0.1);
    x.stroke();
  }
}

function frog(x: CanvasRenderingContext2D, px: number, py: number, s: number, stretch: number): void {
  x.fillStyle = 'rgb(90,200,90)';
  x.beginPath();
  x.ellipse(px, py - s * 0.25, s * 0.42 * (1 - stretch * 0.2), s * 0.28 * (1 + stretch * 0.3), 0, 0, Math.PI * 2);
  x.fill();
  disc(x, px - s * 0.2, py - s * 0.5, s * 0.13, 'rgb(90,200,90)');
  disc(x, px + s * 0.2, py - s * 0.5, s * 0.13, 'rgb(90,200,90)');
  disc(x, px - s * 0.2, py - s * 0.52, s * 0.07, 'rgb(250,250,240)');
  disc(x, px + s * 0.2, py - s * 0.52, s * 0.07, 'rgb(250,250,240)');
  disc(x, px - s * 0.2, py - s * 0.52, s * 0.035, 'rgb(20,20,20)');
  disc(x, px + s * 0.2, py - s * 0.52, s * 0.035, 'rgb(20,20,20)');
  x.strokeStyle = 'rgb(60,160,70)';
  x.lineWidth = Math.max(2, s * 0.1);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px - s * 0.3, py - s * 0.1);
  x.lineTo(px - s * 0.45 - stretch * s * 0.2, py + stretch * s * 0.3);
  x.moveTo(px + s * 0.3, py - s * 0.1);
  x.lineTo(px + s * 0.45 + stretch * s * 0.2, py + stretch * s * 0.3);
  x.stroke();
}

const LABELS = ['Result', 'Consult', 'Insult'];

export const sult: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(6,12,20)';
  x.fillRect(0, 0, W, H);

  const pond = H * 0.74;
  x.fillStyle = 'rgb(20,50,70)';
  x.fillRect(0, pond, W, H - pond);
  const pads = [W * 0.15, W * 0.62];
  for (const p of pads) {
    x.fillStyle = 'rgb(50,140,70)';
    x.beginPath();
    x.ellipse(p, pond + H * 0.04, W * 0.08, H * 0.06, 0, 0.3, Math.PI * 2 - 0.1);
    x.lineTo(p, pond + H * 0.04);
    x.fill();
  }
  const s = H * 0.3;
  const jump = smooth((tt - 1.8) / 1.0);
  const fx = lerp(pads[0]!, pads[1]!, jump);
  const arc = Math.sin(jump * Math.PI) * H * 0.42;
  const crouch = tt > 1.3 && tt < 1.8 ? smooth((tt - 1.3) / 0.4) : 0;
  const stretch = jump > 0 && jump < 1 ? 1 : 0;
  const fy = pond + H * 0.02 - arc + crouch * s * 0.06;
  if (tt < 1.1) {
    // only the eyes in the dark
    const a = smooth((tt - 0.3) / 0.4) * (Math.sin(tt * 3) > 0.9 ? 0.2 : 1);
    disc(x, fx - s * 0.2, fy - s * 0.52, s * 0.07, 'rgba(255,215,90,' + a.toFixed(3) + ')');
    disc(x, fx + s * 0.2, fy - s * 0.52, s * 0.07, 'rgba(255,215,90,' + a.toFixed(3) + ')');
  } else frog(x, fx, fy, s, stretch);
  // splash: separate droplets where it lands
  for (let i = 0; i < 28; i++) {
    const st = 2.8 + rnd(i, 1) * 0.4;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const dir = (rnd(i, 2) - 0.5) * 2;
    disc(x, pads[1]! + dir * u * W * 0.14, pond - Math.sin(u * Math.PI) * H * (0.12 + rnd(i, 3) * 0.22), dot(S), 'rgba(180,225,255,' + (1 - u * 0.6).toFixed(3) + ')');
  }
  // ripples
  const rp = (tt - 2.8) / 1.6;
  if (rp > 0 && rp < 1) {
    x.strokeStyle = 'rgba(180,225,255,' + (1 - rp).toFixed(3) + ')';
    x.lineWidth = 1.5;
    x.beginPath();
    x.ellipse(pads[1]!, pond + H * 0.05, W * (0.09 + rp * 0.12), H * (0.05 + rp * 0.05), 0, 0, Math.PI * 2);
    x.stroke();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
