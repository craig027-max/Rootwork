/* Labor (exertion) — a ~7s story scene: crumbs lie scattered on a dark path; a line of ants marches
   in, each heaves a crumb onto its back and hauls it up the slope to the anthill, puffing out
   separate specks of dust, until the hill is stocked; then three pictograms (Collaborate, Elaborate,
   Laboratory) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.lineCap = 'round';
  if (kind === 0) {
    disc(x, -R * 0.3, -R * 0.3, R * 0.15, 'rgb(250,190,140)');
    disc(x, R * 0.3, -R * 0.3, R * 0.15, 'rgb(200,150,110)');
    x.fillStyle = 'rgb(120,180,240)';
    x.fillRect(-R * 0.42, -R * 0.12, R * 0.24, R * 0.5);
    x.fillStyle = 'rgb(240,140,90)';
    x.fillRect(R * 0.18, -R * 0.12, R * 0.24, R * 0.5);
    x.strokeStyle = 'rgb(250,250,255)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    x.moveTo(-R * 0.2, 0);
    x.lineTo(R * 0.2, 0);
    x.stroke();
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(250,200,90)';
    x.lineWidth = Math.max(1.6, R * 0.1);
    x.beginPath();
    for (let k = 0; k <= 60; k++) {
      const a = k * 0.25;
      const r = R * 0.05 + k * R * 0.008;
      if (k === 0) x.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.stroke();
  } else {
    x.fillStyle = 'rgb(130,230,160)';
    x.beginPath();
    x.moveTo(-R * 0.1, -R * 0.55);
    x.lineTo(R * 0.1, -R * 0.55);
    x.lineTo(R * 0.1, -R * 0.15);
    x.lineTo(R * 0.45, R * 0.5);
    x.lineTo(-R * 0.45, R * 0.5);
    x.lineTo(-R * 0.1, -R * 0.15);
    x.closePath();
    x.fill();
    disc(x, -R * 0.1, R * 0.25, R * 0.07, 'rgb(240,255,245)');
    disc(x, R * 0.12, R * 0.1, R * 0.05, 'rgb(240,255,245)');
  }
}

function ant(x: CanvasRenderingContext2D, px: number, py: number, s: number, ph: number, crumb: boolean): void {
  disc(x, px - s * 0.35, py - s * 0.2, s * 0.18, 'rgb(200,90,60)');
  disc(x, px, py - s * 0.22, s * 0.13, 'rgb(200,90,60)');
  disc(x, px + s * 0.28, py - s * 0.26, s * 0.13, 'rgb(200,90,60)');
  x.strokeStyle = 'rgb(200,90,60)';
  x.lineWidth = Math.max(1.2, s * 0.06);
  for (let k = -1; k <= 1; k++) {
    const a = Math.sin(ph + k) * s * 0.1;
    x.beginPath();
    x.moveTo(px + k * s * 0.1, py - s * 0.2);
    x.lineTo(px + k * s * 0.15 + a, py);
    x.stroke();
  }
  if (crumb) {
    x.fillStyle = 'rgb(240,200,120)';
    x.fillRect(px - s * 0.3, py - s * 0.62, s * 0.4, s * 0.3);
  }
}

const LABELS = ['Collaborate', 'Elaborate', 'Laboratory'];

export const labor: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,12,20)';
  x.fillRect(0, 0, W, H);

  const hillX = W * 0.86;
  const groundAt = (px: number): number => H * 0.9 - Math.max(0, (px - W * 0.45) / (W * 0.41)) * H * 0.18;
  x.fillStyle = 'rgb(70,55,40)';
  x.beginPath();
  x.moveTo(0, H);
  for (let k = 0; k <= 20; k++) x.lineTo((k / 20) * W, groundAt((k / 20) * W));
  x.lineTo(W, H);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(140,100,60)';
  x.beginPath();
  x.ellipse(hillX, groundAt(hillX), W * 0.09, H * 0.2, 0, Math.PI, 0);
  x.fill();
  disc(x, hillX, groundAt(hillX) - H * 0.17, H * 0.03, 'rgb(30,20,15)');
  // crumbs on the path, picked up one by one and hauled uphill
  const s = H * 0.28;
  for (let k = 0; k < 4; k++) {
    const pick = 1.0 + k * 0.35;
    const ax0 = W * (0.08 + k * 0.08);
    const u = smooth((tt - pick) / 2.4);
    const ax = lerp(ax0, hillX - W * 0.05, u);
    if (tt < pick) {
      x.fillStyle = 'rgb(240,200,120)';
      x.fillRect(ax0 - s * 0.2, groundAt(ax0) - s * 0.3, s * 0.4, s * 0.3);
    }
    const antX = tt < pick ? lerp(-W * 0.05, ax0, smooth((tt - 0.5) / (pick - 0.5))) : ax;
    if (tt > 0.5 && u < 0.999) ant(x, antX, groundAt(antX), s, tt * 14 + k, tt >= pick);
  }
  const stock = smooth((tt - 3.6) / 0.4);
  if (stock > 0.01) {
    x.fillStyle = 'rgb(240,200,120)';
    for (let k = 0; k < 4; k++) x.fillRect(hillX - W * 0.07 + k * s * 0.22, groundAt(hillX - W * 0.07) - s * 0.25 * stock, s * 0.2, s * 0.2);
  }
  // dust puffs as they toil: separate specks
  for (let i = 0; i < 34; i++) {
    const st = 1.0 + rnd(i, 1) * 2.6;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    const k = i % 4;
    const ox = lerp(W * (0.08 + k * 0.08), hillX - W * 0.05, smooth((st - 1.0 - k * 0.35) / 2.4));
    disc(x, ox - s * 0.4 - u * W * 0.04, groundAt(ox) - Math.sin(u * Math.PI) * H * (0.05 + rnd(i, 2) * 0.12), dot(S), 'rgba(210,180,140,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
