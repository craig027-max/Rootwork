/* Gram (written / letter) — a ~7s story scene: two telegraph poles stand with a wire between a dark little station and a dark house; a clerk taps a key, bright pulses travel along the wire as separate dots, and the house window lights up as a paper slip prints out; then three pictograms (Telegram, Diagram, Grammar) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,235,215)';
    x.fillRect(-R * 0.45, -R * 0.28, R * 0.9, R * 0.56);
    x.strokeStyle = 'rgb(170,150,120)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.beginPath();
    x.moveTo(-R * 0.45, -R * 0.28);
    x.lineTo(0, R * 0.05);
    x.lineTo(R * 0.45, -R * 0.28);
    x.stroke();
    x.fillStyle = 'rgb(250,200,70)';
    x.beginPath();
    x.moveTo(R * 0.25, -R * 0.5);
    x.lineTo(R * 0.12, -R * 0.3);
    x.lineTo(R * 0.22, -R * 0.3);
    x.lineTo(R * 0.12, -R * 0.12);
    x.lineTo(R * 0.36, -R * 0.36);
    x.lineTo(R * 0.26, -R * 0.36);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.42, 'rgb(120,190,250)');
    x.fillStyle = 'rgb(250,200,80)';
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, R * 0.42, -Math.PI / 2, 0.4);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(240,110,120)';
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, R * 0.42, 0.4, 1.8);
    x.closePath();
    x.fill();
  } else {
    x.fillStyle = 'rgb(90,140,220)';
    x.fillRect(-R * 0.36, -R * 0.42, R * 0.72, R * 0.84);
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.36, R * 0.3, R * 0.72, R * 0.08);
    x.strokeStyle = 'rgb(250,220,110)';
    x.lineWidth = Math.max(2, R * 0.1);
    x.beginPath();
    x.moveTo(-R * 0.16, -R * 0.02);
    x.lineTo(-R * 0.02, R * 0.12);
    x.lineTo(R * 0.2, -R * 0.18);
    x.stroke();
  }
}

const LABELS = ['Telegram', 'Diagram', 'Grammar'];

export const gram: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,16,28)';
  x.fillRect(0, 0, W, H);

  const ground = H * 0.92;
  x.fillStyle = 'rgb(50,70,55)';
  x.fillRect(0, ground, W, H - ground);
  // station on the left, house on the right
  x.fillStyle = 'rgb(120,100,90)';
  x.fillRect(W * 0.04, H * 0.62, W * 0.16, ground - H * 0.62);
  const lit = smooth((tt - 2.9) / 0.3);
  x.fillStyle = 'rgb(200,90,80)';
  x.beginPath();
  x.moveTo(W * 0.78, H * 0.62);
  x.lineTo(W * 0.88, H * 0.5);
  x.lineTo(W * 0.98, H * 0.62);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(200,185,160)';
  x.fillRect(W * 0.79, H * 0.62, W * 0.18, ground - H * 0.62);
  x.fillStyle = 'rgb(' + Math.round(lerp(40, 250, lit)) + ',' + Math.round(lerp(40, 225, lit)) + ',' + Math.round(lerp(60, 140, lit)) + ')';
  x.fillRect(W * 0.83, H * 0.68, W * 0.07, H * 0.1);
  // poles and the sagging wire
  x.fillStyle = 'rgb(130,95,65)';
  x.fillRect(W * 0.3, H * 0.44, W * 0.015, ground - H * 0.44);
  x.fillRect(W * 0.62, H * 0.44, W * 0.015, ground - H * 0.44);
  const wy = (u: number): number => H * 0.46 + Math.sin(u * Math.PI * 3) * H * 0.03 * (u > 0.1 && u < 0.9 ? 1 : 0) + Math.abs(Math.sin(u * Math.PI * 3)) * H * 0.04;
  x.strokeStyle = 'rgb(160,160,175)';
  x.lineWidth = 1.4;
  x.beginPath();
  for (let s = 0; s <= 30; s++) {
    const u = s / 30;
    const px = lerp(W * 0.18, W * 0.8, u);
    if (s === 0) x.moveTo(px, wy(u)); else x.lineTo(px, wy(u));
  }
  x.stroke();
  // the clerk tapping the key
  const tap = still ? 0 : Math.max(0, Math.sin(tt * 14)) * smooth((tt - 0.6) / 0.2) * (1 - smooth((tt - 2.4) / 0.2));
  disc(x, W * 0.12, H * 0.66, H * 0.05, 'rgb(250,200,150)');
  x.fillStyle = 'rgb(60,60,70)';
  x.fillRect(W * 0.1, H * 0.8 - tap * H * 0.02, W * 0.06, H * 0.02);
  // pulses: separate bright dots running along the wire
  for (let i = 0; i < 50; i++) {
    const st = 0.7 + rnd(i, 1) * 1.8;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    disc(x, lerp(W * 0.18, W * 0.8, u), wy(u) + (rnd(i, 2) - 0.5) * H * 0.02, dot(S), 'rgba(255,230,120,' + (1 - u * 0.4).toFixed(3) + ')');
  }
  // a paper slip prints out of the house window
  const slip = smooth((tt - 3.1) / 0.6);
  if (slip > 0) {
    x.fillStyle = 'rgb(245,240,225)';
    x.fillRect(W * 0.84, H * 0.78, W * 0.05, H * 0.12 * slip);
    x.fillStyle = 'rgb(140,130,120)';
    for (let k = 0; k < 3; k++) if (slip > 0.3 + k * 0.2) x.fillRect(W * 0.845, H * (0.8 + k * 0.03), W * 0.04, H * 0.01);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
