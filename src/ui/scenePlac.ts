/* Plac (calm) — a ~7s story scene: a little duck bobs on a choppy pond as wind whips the water; the wind dies down, the waves smooth to glass, fireflies drift out as separate dots and the duck tucks its head under its wing; then three pictograms (Placid, Placate, Complacent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(110,170,230)';
    x.fillRect(-R * 0.52, 0, R * 1.04, R * 0.3);
    x.fillStyle = 'rgb(110,180,100)';
    for (let k = 0; k < 3; k++) x.fillRect(-R * 0.4 + k * R * 0.08, -R * 0.4 + k * R * 0.05, R * 0.05, R * 0.42);
    disc(x, R * 0.25, -R * 0.25, R * 0.12, 'rgb(250,220,120)');
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.42, 'rgb(250,205,70)');
    disc(x, -R * 0.24, R * 0.1, R * 0.08, 'rgb(250,150,150)');
    disc(x, R * 0.24, R * 0.1, R * 0.08, 'rgb(250,150,150)');
    x.strokeStyle = 'rgb(60,40,30)';
    x.lineWidth = Math.max(1.4, R * 0.07);
    x.beginPath();
    x.arc(-R * 0.14, -R * 0.08, R * 0.07, Math.PI, 0);
    x.moveTo(R * 0.21, -R * 0.08);
    x.arc(R * 0.14, -R * 0.08, R * 0.07, Math.PI, 0);
    x.moveTo(R * 0.15, R * 0.14);
    x.arc(0, R * 0.12, R * 0.15, 0.2, Math.PI - 0.2);
    x.stroke();
  } else {
    x.fillStyle = 'rgb(200,160,120)';
    x.beginPath();
    x.ellipse(0, R * 0.15, R * 0.48, R * 0.22, 0, 0, Math.PI * 2);
    x.fill();
    disc(x, -R * 0.36, -R * 0.02, R * 0.18, 'rgb(200,160,120)');
    x.beginPath();
    x.moveTo(-R * 0.48, -R * 0.12);
    x.lineTo(-R * 0.44, -R * 0.3);
    x.lineTo(-R * 0.36, -R * 0.16);
    x.lineTo(-R * 0.28, -R * 0.3);
    x.lineTo(-R * 0.24, -R * 0.1);
    x.fill();
  }
}

const LABELS = ['Placid', 'Placate', 'Complacent'];

export const plac: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,18,30)';
  x.fillRect(0, 0, W, H);

  const calm = still ? 1 : smooth((tt - 1.4) / 2.0);
  const water = H * 0.62;
  const amp = H * 0.05 * (1 - calm);
  // reeds on the left bank, bending in the wind then still
  x.strokeStyle = 'rgb(90,150,80)';
  x.lineWidth = Math.max(1.6, H * 0.02);
  for (let k = 0; k < 4; k++) {
    const rx = W * (0.05 + k * 0.03);
    const bend = (1 - calm) * (still ? 0 : Math.sin(tt * 5 + k)) * W * 0.02;
    x.beginPath();
    x.moveTo(rx, water + H * 0.05);
    x.quadraticCurveTo(rx, water - H * 0.1, rx + bend + W * 0.01, water - H * 0.2);
    x.stroke();
  }
  // the pond with a wavy surface
  x.fillStyle = 'rgb(30,70,120)';
  x.beginPath();
  x.moveTo(0, H);
  for (let s = 0; s <= 24; s++) {
    const sx = (s / 24) * W;
    x.lineTo(sx, water + Math.sin(s * 1.3 + (still ? 0 : tt * 6)) * amp);
  }
  x.lineTo(W, H);
  x.closePath();
  x.fill();
  // the duck bobbing, then still and tucked
  const dx = W * 0.5;
  const dy = water - H * 0.04 + Math.sin(still ? 0 : tt * 6) * amp;
  const tuck = smooth((tt - 3.4) / 0.6);
  x.fillStyle = 'rgb(250,220,90)';
  x.beginPath();
  x.ellipse(dx, dy, H * 0.12, H * 0.07, 0, 0, Math.PI * 2);
  x.fill();
  const hx = dx + lerp(H * 0.1, H * 0.02, tuck);
  const hy = dy - lerp(H * 0.1, H * 0.03, tuck);
  disc(x, hx, hy, H * 0.055, 'rgb(250,220,90)');
  if (tuck < 0.6) {
    disc(x, hx + H * 0.015, hy - H * 0.01, H * 0.01, 'rgb(30,30,40)');
    x.fillStyle = 'rgb(250,150,60)';
    x.fillRect(hx + H * 0.04, hy, H * 0.05, H * 0.02);
  }
  // fireflies: separate dots drifting over the calm water
  for (let i = 0; i < 40; i++) {
    const on = smooth((tt - 2.4 - rnd(i, 1) * 1.6) / 0.4);
    if (on <= 0) continue;
    const fx = W * (0.1 + rnd(i, 2) * 0.85) + (still ? 0 : Math.sin(tt * 0.9 + i) * W * 0.02);
    const fy = H * (0.38 + rnd(i, 3) * 0.2) + (still ? 0 : Math.cos(tt * 1.1 + i) * H * 0.02);
    disc(x, fx, fy, dot(S), 'rgba(250,240,140,' + (on * 0.9).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
