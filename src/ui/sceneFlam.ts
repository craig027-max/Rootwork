/* Flam (flame) — a ~7s story scene: a match scrapes in the dark with a shower of separate sparks,
   catches, and lights a little campfire whose fire grows tall while embers float up; then three
   pictograms (flammable, flamingo, inflame) snap together. No words unless opts.reveal; reduced
   motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function flame(x: CanvasRenderingContext2D, px: number, py: number, s: number, f: number): void {
  const w = Math.sin(f) * s * 0.05;
  x.fillStyle = 'rgb(250,140,40)';
  x.beginPath();
  x.moveTo(px - s * 0.25, py);
  x.quadraticCurveTo(px - s * 0.3, py - s * 0.5, px + w, py - s);
  x.quadraticCurveTo(px + s * 0.3, py - s * 0.5, px + s * 0.25, py);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(255,220,90)';
  x.beginPath();
  x.moveTo(px - s * 0.12, py);
  x.quadraticCurveTo(px - s * 0.15, py - s * 0.3, px + w * 0.5, py - s * 0.6);
  x.quadraticCurveTo(px + s * 0.15, py - s * 0.3, px + s * 0.12, py);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,200,50)';
    x.beginPath();
    x.moveTo(0, -R * 0.55);
    x.lineTo(R * 0.55, R * 0.45);
    x.lineTo(-R * 0.55, R * 0.45);
    x.closePath();
    x.fill();
    flame(x, 0, R * 0.35, R * 0.55, 0);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(250,130,170)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    x.moveTo(0, R * 0.1);
    x.lineTo(0, R * 0.6);
    x.moveTo(R * 0.1, -R * 0.05);
    x.quadraticCurveTo(R * 0.35, -R * 0.3, R * 0.2, -R * 0.55);
    x.stroke();
    x.fillStyle = 'rgb(250,130,170)';
    x.beginPath();
    x.ellipse(-R * 0.05, 0, R * 0.3, R * 0.16, -0.2, 0, TAU);
    x.fill();
    disc(x, R * 0.2, -R * 0.55, R * 0.09, 'rgb(250,130,170)');
    disc(x, R * 0.3, -R * 0.5, R * 0.05, 'rgb(40,30,40)');
  } else flame(x, 0, R * 0.5, R * 1.1, 0.5);
}

const LABELS = ['Flammable', 'Flamingo', 'Inflame'];

export const flam: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,10,10)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.94;
  const fx = W * 0.5;
  // match strike
  const strike = smooth((tt - 0.3) / 0.4);
  const mx = lerp(W * 0.25, W * 0.42, strike);
  const my = lerp(H * 0.45, H * 0.55, strike);
  if (tt < 1.6) {
    x.strokeStyle = 'rgb(220,190,140)';
    x.lineWidth = Math.max(2, H * 0.025);
    x.beginPath();
    x.moveTo(mx - H * 0.2, my + H * 0.1);
    x.lineTo(mx, my);
    x.stroke();
    disc(x, mx, my, H * 0.025, 'rgb(200,60,50)');
    if (tt > 0.7) flame(x, mx, my, H * 0.12, tt * 12);
  }
  // logs
  x.fillStyle = 'rgb(110,70,40)';
  x.save();
  x.translate(fx, gy - H * 0.04);
  for (const r of [-0.3, 0.3]) {
    x.save();
    x.rotate(r);
    x.fillRect(-H * 0.25, -H * 0.035, H * 0.5, H * 0.07);
    x.restore();
  }
  x.restore();
  // the fire catches and grows
  const grow = smooth((tt - 1.4) / 1.2);
  if (grow > 0.01) {
    glow(x, fx, gy - H * 0.2, H * 0.55 * grow, '250,140,40', 0.5 * grow);
    flame(x, fx, gy - H * 0.05, H * 0.6 * grow, tt * 9);
  }
  // sparks at the strike, embers after: separate dots
  for (let i = 0; i < 12; i++) {
    const u = (tt - 0.55 - i * 0.02) / 0.5;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.1 + rnd(i, 1) * 0.8);
    disc(x, mx + Math.cos(a) * u * H * 0.3, my + Math.sin(a) * u * H * 0.25 + u * u * H * 0.2, dot(S), 'rgba(255,220,120,' + (1 - u).toFixed(3) + ')');
  }
  for (let i = 0; i < 14; i++) {
    const st = 1.8 + rnd(i, 2) * 2.2;
    const u = (tt - st) / 1.2;
    if (u < 0 || u > 1) continue;
    disc(x, fx + (rnd(i, 3) - 0.5) * H * 0.3 + Math.sin(u * 6 + i) * 5, gy - H * 0.3 - u * H * 0.35, dot(S), 'rgba(255,170,60,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
