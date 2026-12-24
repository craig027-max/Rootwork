/* Puls (drive) — a ~7s story scene: a small red heart throbs in the dark, beat by beat; it is the
   window light of a rocket whose engine thumps in pulses, then roars and drives it up off the pad
   on a spray of separate glowing exhaust dots; then three pictograms (Pulse, Impulse, Propulsion)
   snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, p0, p1, type SceneFn } from './sceneUtil';
import { clamp01, easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function heart(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(px, py + s * 0.35);
  x.bezierCurveTo(px - s * 0.6, py - s * 0.05, px - s * 0.3, py - s * 0.55, px, py - s * 0.2);
  x.bezierCurveTo(px + s * 0.3, py - s * 0.55, px + s * 0.6, py - s * 0.05, px, py + s * 0.35);
  x.fill();
}

function rocket(
  x: CanvasRenderingContext2D,
  px: number,
  py: number,
  s: number,
  hull: string,
  fin: string,
): void {
  x.fillStyle = `rgb(${hull})`;
  x.beginPath();
  x.moveTo(px, py - s);
  x.quadraticCurveTo(px + s * 0.3, py - s * 0.6, px + s * 0.22, py);
  x.lineTo(px - s * 0.22, py);
  x.quadraticCurveTo(px - s * 0.3, py - s * 0.6, px, py - s);
  x.fill();
  x.fillStyle = `rgb(${fin})`;
  x.beginPath();
  x.moveTo(px - s * 0.22, py - s * 0.25);
  x.lineTo(px - s * 0.4, py + s * 0.05);
  x.lineTo(px - s * 0.22, py);
  x.moveTo(px + s * 0.22, py - s * 0.25);
  x.lineTo(px + s * 0.4, py + s * 0.05);
  x.lineTo(px + s * 0.22, py);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number, hull: string, fin: string): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(240,90,100)';
    x.lineWidth = Math.max(1.8, R * 0.13);
    x.lineCap = 'round';
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(-R * 0.6, 0);
    x.lineTo(-R * 0.25, 0);
    x.lineTo(-R * 0.1, -R * 0.45);
    x.lineTo(R * 0.08, R * 0.4);
    x.lineTo(R * 0.22, 0);
    x.lineTo(R * 0.6, 0);
    x.stroke();
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,210,70)';
    x.beginPath();
    x.moveTo(R * 0.15, -R * 0.6);
    x.lineTo(-R * 0.3, R * 0.08);
    x.lineTo(-R * 0.02, R * 0.08);
    x.lineTo(-R * 0.15, R * 0.6);
    x.lineTo(R * 0.32, -R * 0.1);
    x.lineTo(R * 0.04, -R * 0.1);
    x.closePath();
    x.fill();
  } else {
    rocket(x, 0, R * 0.3, R * 0.75, hull, fin);
    disc(x, 0, R * 0.48, R * 0.12, `rgb(${fin})`);
  }
}

const LABELS = ['Pulse', 'Impulse', 'Propulsion'];

export const puls: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const c0 = p0(pal);
  const c1 = p1(pal);
  x.fillStyle = 'rgba(7,6,15,0.96)';
  x.fillRect(0, 0, W, H);

  const padY = H * 0.9;
  const padW = W * 0.34;
  const rx = W * 0.5;
  x.fillStyle = `rgba(${c0},0.38)`;
  x.fillRect(rx - padW / 2, padY, padW, H - padY);

  const s = H * 0.36;
  const restY = padY - s * 0.06;
  const topSafe = H * 0.27;
  const hoverY = topSafe + s;
  const reveal = smooth((tt - 1.3) / 0.5);
  const lift = easeOut(clamp01((tt - 2.6) / 1.6));
  const shake = tt < 2.6 && tt > 1.6 ? Math.sin(tt * 40) * 0.8 : 0;
  const ry = lerp(restY, hoverY, lift) + shake;

  if (reveal > 0.01) {
    x.globalAlpha = reveal;
    rocket(x, rx, ry, s, c0, c1);
    x.globalAlpha = 1;
  }
  heart(x, rx, ry - s * 0.55, H * 0.11 * (1 + 0.25 * Math.pow(Math.max(0, Math.sin(tt * 11.4)), 8)), `rgb(${c1})`);
  glow(x, rx, ry - s * 0.55, H * 0.14, c1, 0.35);

  const roar = smooth((tt - 2.4) / 0.4);
  for (let i = 0; i < 34; i++) {
    const st = 1.6 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    if (st < 2.4 && Math.sin(st * 11.4) < 0.3) continue;
    const spread = (rnd(i, 2) - 0.5) * W * (0.04 + 0.1 * u);
    const stLift = easeOut(clamp01((st - 2.6) / 1.6));
    const baseY = lerp(restY, hoverY, stLift);
    const ex = Math.min(
      H * 0.96,
      baseY + s * 0.06 + u * H * (0.14 + 0.22 * roar) + (rnd(i, 3) - 0.5) * H * 0.04,
    );
    const alpha = (1 - u).toFixed(3);
    disc(x, rx + spread, ex, dot(S), `rgba(${c1},${alpha})`);
    if (roar > 0.2) glow(x, rx, ex, dot(S) * 2.5, c1, roar * (1 - u) * 0.25);
  }

  payoff(x, tt, {
    cx: W * 0.5,
    cy: H * 0.17,
    R: Math.min(0.075 * W, 0.15 * H),
    S,
    spread: W * 0.3,
    t0: 4.4,
    draw: (ctx, kind, R) => pictogram(ctx, kind, R, c0, c1),
    labels: LABELS,
    reveal: opts?.reveal === true,
  });
  loopVeil(x, W, H, tt, 7.2, still);
};