/* Cand (glow) — a ~7s story scene: a dark room with a tall candle, its wick sparks and catches, a
   warm halo spreads across the walls and separate motes of light drift up through it; then three
   pictograms (candle, incandescent, candidate) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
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
    x.fillStyle = 'rgb(245,240,225)';
    x.fillRect(-R * 0.15, -R * 0.1, R * 0.3, R * 0.65);
    flame(x, 0, -R * 0.12, R * 0.45, 0);
  } else if (kind === 1) {
    disc(x, 0, -R * 0.12, R * 0.38, 'rgb(255,230,120)');
    x.strokeStyle = 'rgb(250,140,40)';
    x.lineWidth = R * 0.06;
    x.beginPath();
    x.moveTo(-R * 0.12, R * 0.1);
    x.lineTo(-R * 0.06, -R * 0.15);
    x.lineTo(0, R * 0.0);
    x.lineTo(R * 0.06, -R * 0.15);
    x.lineTo(R * 0.12, R * 0.1);
    x.stroke();
    x.fillStyle = 'rgb(170,170,185)';
    x.fillRect(-R * 0.18, R * 0.25, R * 0.36, R * 0.25);
  } else {
    x.fillStyle = 'rgb(120,170,240)';
    x.fillRect(-R * 0.45, -R * 0.05, R * 0.9, R * 0.55);
    x.fillStyle = 'rgb(30,40,70)';
    x.fillRect(-R * 0.25, -R * 0.05, R * 0.5, R * 0.06);
    x.fillStyle = 'rgb(250,250,255)';
    x.fillRect(-R * 0.15, -R * 0.5, R * 0.3, R * 0.42);
    x.strokeStyle = 'rgb(60,180,90)';
    x.lineWidth = R * 0.06;
    x.beginPath();
    x.moveTo(-R * 0.08, -R * 0.3);
    x.lineTo(-R * 0.01, -R * 0.22);
    x.lineTo(R * 0.1, -R * 0.4);
    x.stroke();
  }
}

const LABELS = ['Candle', 'Incandescent', 'Candidate'];

export const cand: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(10,8,14)';
  x.fillRect(0, 0, W, H);
  const gy = H * 0.95;
  const cx = W * 0.5;
  const ch = H * 0.42;
  const lit = smooth((tt - 1.0) / 0.4);
  const halo = smooth((tt - 1.2) / 1.6);
  if (halo > 0.01) {
    glow(x, cx, gy - ch - H * 0.1, W * 0.5 * halo, '255,190,100', 0.35 * halo);
    glow(x, cx, gy - ch - H * 0.1, H * 0.3, '255,220,140', 0.5 * halo);
  }
  x.fillStyle = 'rgb(' + Math.round(lerp(60, 245, halo)) + ',' + Math.round(lerp(55, 238, halo)) + ',' + Math.round(lerp(60, 220, halo)) + ')';
  x.fillRect(cx - H * 0.08, gy - ch, H * 0.16, ch);
  x.fillStyle = 'rgb(140,110,60)';
  x.fillRect(cx - H * 0.15, gy - H * 0.03, H * 0.3, H * 0.03);
  x.strokeStyle = 'rgb(40,30,20)';
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(cx, gy - ch);
  x.lineTo(cx, gy - ch - H * 0.04);
  x.stroke();
  // wick sparks before it catches
  for (let i = 0; i < 8; i++) {
    const u = (tt - 0.5 - i * 0.04) / 0.4;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.15 + rnd(i, 1) * 0.7);
    disc(x, cx + Math.cos(a) * u * H * 0.15, gy - ch - H * 0.04 + Math.sin(a) * u * H * 0.15, dot(S), 'rgba(255,220,120,' + (1 - u).toFixed(3) + ')');
  }
  if (lit > 0.01) flame(x, cx, gy - ch - H * 0.02, H * 0.22 * lit, tt * 7);
  // motes of light drift up through the halo
  for (let i = 0; i < 14; i++) {
    const st = 1.6 + rnd(i, 2) * 2.4;
    const u = (tt - st) / 1.6;
    if (u < 0 || u > 1) continue;
    disc(x, cx + (rnd(i, 3) - 0.5) * W * 0.4 + Math.sin(u * 5 + i) * 6, gy - ch * 0.5 - u * H * 0.45, dot(S), 'rgba(255,225,150,' + (Math.sin(u * Math.PI) * 0.9).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
