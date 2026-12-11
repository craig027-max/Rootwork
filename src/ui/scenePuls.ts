/* Puls (drive) — a ~7s story scene: a small red heart throbs in the dark, beat by beat; it is the
   window light of a rocket whose engine thumps in pulses, then roars and drives it up off the pad
   on a spray of separate glowing exhaust dots; then three pictograms (Pulse, Impulse, Propulsion)
   snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { easeOut, lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function heart(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(px, py + s * 0.35);
  x.bezierCurveTo(px - s * 0.6, py - s * 0.05, px - s * 0.3, py - s * 0.55, px, py - s * 0.2);
  x.bezierCurveTo(px + s * 0.3, py - s * 0.55, px + s * 0.6, py - s * 0.05, px, py + s * 0.35);
  x.fill();
}

function rocket(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(235,235,245)';
  x.beginPath();
  x.moveTo(px, py - s);
  x.quadraticCurveTo(px + s * 0.3, py - s * 0.6, px + s * 0.22, py);
  x.lineTo(px - s * 0.22, py);
  x.quadraticCurveTo(px - s * 0.3, py - s * 0.6, px, py - s);
  x.fill();
  x.fillStyle = 'rgb(230,80,80)';
  x.beginPath();
  x.moveTo(px - s * 0.22, py - s * 0.25);
  x.lineTo(px - s * 0.4, py + s * 0.05);
  x.lineTo(px - s * 0.22, py);
  x.moveTo(px + s * 0.22, py - s * 0.25);
  x.lineTo(px + s * 0.4, py + s * 0.05);
  x.lineTo(px + s * 0.22, py);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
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
    rocket(x, 0, R * 0.3, R * 0.75);
    disc(x, 0, R * 0.48, R * 0.12, 'rgb(255,170,60)');
  }
}

const LABELS = ['Pulse', 'Impulse', 'Propulsion'];

export const puls: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(8,8,24)';
  x.fillRect(0, 0, W, H);

  const pad = H * 0.88;
  x.fillStyle = 'rgb(70,70,90)';
  x.fillRect(W * 0.66, pad, W * 0.3, H - pad);
  const rx = W * 0.81;
  const s = H * 0.46;
  const reveal = smooth((tt - 1.3) / 0.5);
  const lift = easeOut((tt - 2.6) / 1.6);
  const ry = lerp(pad, -H * 0.1, lift * 0.55) + (tt < 2.6 && tt > 1.6 ? Math.sin(tt * 40) * 0.8 : 0);
  // beat: a throb every 0.55s
  const beat = 1 + 0.25 * Math.pow(Math.max(0, Math.sin(tt * 11.4)), 8);
  if (reveal > 0.01) {
    x.globalAlpha = reveal;
    rocket(x, rx, ry, s);
    x.globalAlpha = 1;
  }
  heart(x, rx, ry - s * 0.55, H * 0.12 * beat, 'rgb(240,70,90)');
  glow(x, rx, ry - s * 0.55, H * 0.15 * beat, '240,70,90', 0.35);
  // engine pulses then the full roar: separate exhaust dots
  const roar = smooth((tt - 2.4) / 0.4);
  for (let i = 0; i < 34; i++) {
    const st = 1.6 + rnd(i, 1) * 2.4;
    const u = (tt - st) / 0.7;
    if (u < 0 || u > 1) continue;
    if (st < 2.4 && Math.sin(st * 11.4) < 0.3) continue;
    const spread = (rnd(i, 2) - 0.5) * W * (0.04 + 0.12 * u);
    const ey = lerp(pad, -H * 0.1, easeOut((st - 2.6) / 1.6) * 0.55);
    disc(x, rx + spread, ey + u * H * (0.15 + 0.25 * roar), dot(S), 'rgba(255,' + Math.round(200 - u * 120) + ',80,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
