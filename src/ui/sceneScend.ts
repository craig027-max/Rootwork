/* Scend (climb) — a ~7s story scene: a little climber stands at the foot of a dark cliff of
   ledges, hops up from ledge to ledge while separate pebbles skitter down, reaches the top as the
   sun breaks out and plants a flag; then three pictograms (Ascend, Descend, Transcend) snap
   together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeBack, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function stairs(x: CanvasRenderingContext2D, R: number, up: boolean, col: string): void {
  x.fillStyle = 'rgb(160,150,170)';
  x.beginPath();
  x.moveTo(-R * 0.6, R * 0.5);
  for (let k = 0; k < 3; k++) {
    const y = up ? R * (0.5 - (k + 1) * 0.3) : R * (-0.4 + k * 0.3);
    x.lineTo(-R * 0.6 + k * R * 0.4, y);
    x.lineTo(-R * 0.6 + (k + 1) * R * 0.4, y);
  }
  x.lineTo(R * 0.6, R * 0.5);
  x.closePath();
  x.fill();
  x.strokeStyle = col;
  x.lineWidth = Math.max(1.6, R * 0.12);
  x.lineCap = 'round';
  const y0 = up ? R * 0.2 : -R * 0.6;
  const y1 = up ? -R * 0.6 : R * 0.2;
  x.beginPath();
  x.moveTo(-R * 0.4, y0);
  x.lineTo(R * 0.35, y1);
  x.stroke();
  x.beginPath();
  x.arc(R * 0.35, y1, R * 0.12, 0, Math.PI * 2);
  x.fillStyle = col;
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) stairs(x, R, true, 'rgb(120,230,140)');
  else if (kind === 1) stairs(x, R, false, 'rgb(250,170,90)');
  else {
    x.fillStyle = 'rgb(160,150,170)';
    x.fillRect(-R * 0.12, -R * 0.05, R * 0.24, R * 0.6);
    x.strokeStyle = 'rgb(250,220,110)';
    x.lineWidth = Math.max(1.6, R * 0.12);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.55, R * 0.45);
    x.quadraticCurveTo(0, -R * 0.9, R * 0.55, R * 0.45);
    x.stroke();
  }
}

const LABELS = ['Ascend', 'Descend', 'Transcend'];
const LEDGES = 4;

export const scend: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,10,24)';
  x.fillRect(0, 0, W, H);

  const base = H * 0.95;
  const topY = H * 0.4;
  const x0 = W * 0.08;
  const stepW = W * 0.11;
  const stepH = (base - topY) / LEDGES;
  const sun = smooth((tt - 3.0) / 1.0);
  if (sun > 0.01) {
    glow(x, W * 0.82, topY, H * 0.7, '255,180,100', 0.45 * sun);
    disc(x, W * 0.82, lerp(base, topY - H * 0.05, sun), H * 0.1, 'rgb(255,205,110)');
  }
  // the cliff of ledges
  x.fillStyle = 'rgb(95,85,105)';
  x.beginPath();
  x.moveTo(x0, base);
  for (let k = 0; k < LEDGES; k++) {
    x.lineTo(x0 + (k + 1) * stepW, base - k * stepH);
    x.lineTo(x0 + (k + 1) * stepW, base - (k + 1) * stepH);
  }
  x.lineTo(x0 + (LEDGES + 1.6) * stepW, topY);
  x.lineTo(x0 + (LEDGES + 1.6) * stepW, base);
  x.closePath();
  x.fill();
  // the climber hops ledge to ledge
  const prog = clampSteps(tt);
  const k = Math.floor(prog);
  const f = prog - k;
  const cxA = x0 + (k + 0.5) * stepW;
  const cxB = x0 + (Math.min(k + 1, LEDGES) + 0.5) * stepW;
  const cyA = base - k * stepH;
  const cyB = base - Math.min(k + 1, LEDGES) * stepH;
  const px = lerp(cxA, cxB, f);
  const py = lerp(cyA, cyB, f) - Math.sin(f * Math.PI) * stepH * 0.8;
  const s = H * 0.12;
  disc(x, px, py - s * 1.1, s * 0.32, 'rgb(255,210,170)');
  x.fillStyle = 'rgb(240,90,80)';
  x.fillRect(px - s * 0.3, py - s * 0.8, s * 0.6, s * 0.55);
  x.strokeStyle = 'rgb(60,70,140)';
  x.lineWidth = Math.max(2, s * 0.18);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px - s * 0.15, py - s * 0.25);
  x.lineTo(px - s * 0.25, py);
  x.moveTo(px + s * 0.15, py - s * 0.25);
  x.lineTo(px + s * 0.25, py);
  x.stroke();
  // pebbles skitter down: separate dots
  for (let i = 0; i < 36; i++) {
    const st = 0.8 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const sx = x0 + (1 + rnd(i, 2) * (LEDGES - 0.5)) * stepW;
    disc(x, sx - u * W * (0.03 + rnd(i, 3) * 0.06), lerp(base - rnd(i, 2) * (LEDGES - 0.5) * stepH, base, u * u), dot(S), 'rgba(200,190,180,' + (1 - u * 0.5).toFixed(3) + ')');
  }
  // the flag at the top
  const fl = easeBack((tt - 3.5) / 0.45);
  if (fl > 0.01) {
    const fx = x0 + (LEDGES + 0.95) * stepW;
    x.strokeStyle = 'rgb(230,230,240)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(fx, topY);
    x.lineTo(fx, topY - H * 0.2 * Math.min(1, fl));
    x.stroke();
    x.fillStyle = 'rgb(120,220,140)';
    x.beginPath();
    x.moveTo(fx, topY - H * 0.2 * Math.min(1, fl));
    x.lineTo(fx + H * 0.11 * Math.min(1.1, fl), topY - H * 0.16);
    x.lineTo(fx, topY - H * 0.12);
    x.fill();
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};

function clampSteps(tt: number): number {
  // four hops, between 0.9s and 3.3s, then stand on top
  const u = smooth((tt - 0.9) / 2.4);
  return Math.min(LEDGES - 0.0001, u * LEDGES) * (u >= 1 ? 1 : 1) + (u >= 1 ? 0 : 0);
}
