/* Tort (twist) — a ~7s story scene: a soggy towel hangs dripping between two hands; the hands twist it tighter and tighter, the towel coils into a spiral rope and water squeezes out as separate flying drops, and it ends dry and twisted; then three pictograms (Distort, Contort, Tortuous) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    const pts: number[] = [];
    for (let i = 0; i <= 16; i++) pts.push(-R * 0.3 + Math.sin(i * 0.8) * R * 0.08, -R * 0.3 + i * R * 0.0375);
    line(x, pts, 'rgb(140,200,250)', Math.max(2, R * 0.07));
    const pts2: number[] = [];
    for (let i = 0; i <= 16; i++) pts2.push(R * 0.3 + Math.sin(i * 0.8 + 1) * R * 0.08, -R * 0.3 + i * R * 0.0375);
    line(x, pts2, 'rgb(140,200,250)', Math.max(2, R * 0.07));
    disc(x, 0, 0, R * 0.12, 'rgb(250,200,90)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(250,150,110)';
    x.lineWidth = Math.max(2, R * 0.08);
    x.beginPath();
    x.ellipse(-R * 0.1, 0, R * 0.18, R * 0.12, 0.6, 0, TAU);
    x.stroke();
    x.beginPath();
    x.ellipse(R * 0.1, 0, R * 0.18, R * 0.12, -0.6, 0, TAU);
    x.stroke();
  } else {
    line(x, [-R * 0.3, R * 0.3, R * 0.2, R * 0.18, -R * 0.2, 0, R * 0.2, -R * 0.16, -R * 0.1, -R * 0.32], 'rgb(220,190,130)', Math.max(2, R * 0.09));
  }
}

const LABELS = ['Distort', 'Contort', 'Tortuous'];

export const tort: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(20, 34, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(24, 40, smooth((tt - 3) / 1.2))) + ',' + Math.round(lerp(46, 70, smooth((tt - 3) / 1.2))) + ')';
  x.fillRect(0, 0, W, H);

  const tw = smooth((tt - 0.9) / 2.6);
  const lx = W * 0.3;
  const rx = W * 0.7;
  const cy = H * 0.62;
  // towel: wide band shrinking into a twisted rope
  const half = lerp(H * 0.14, H * 0.05, tw);
  const turns = lerp(0, 5, tw);
  for (let s = 0; s < 2; s++) {
    const pts: number[] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const sag = Math.sin(Math.PI * u) * H * 0.08 * (1 - tw);
      pts.push(lerp(lx, rx, u), cy + sag + Math.sin(u * TAU * turns + s * Math.PI) * half);
    }
    line(x, pts, s === 0 ? 'rgb(240,120,150)' : 'rgb(250,190,200)', Math.max(4, H * lerp(0.08, 0.05, tw)));
  }
  // hands: fists at each end, rotating
  for (const [hx, sgn] of [[lx, -1], [rx, 1]] as const) {
    const a = sgn * tw * Math.PI * 2;
    ell(x, hx, cy, W * 0.035, H * 0.1, 'rgb(240,200,160)');
    line(x, [hx + Math.cos(a) * W * 0.02, cy + Math.sin(a) * H * 0.06, hx - Math.cos(a) * W * 0.02, cy - Math.sin(a) * H * 0.06], 'rgb(200,150,120)', Math.max(1.5, H * 0.015));
    line(x, [hx, cy + H * 0.1, hx + sgn * W * 0.05, H], 'rgb(240,200,160)', Math.max(4, H * 0.05));
  }
  // drips at first, then flying squeezed drops as separate dots
  if (tt < 1.2) {
    for (let i = 0; i < 4; i++) {
      const k = (tt * 1.4 + rnd(i, 5)) % 1;
      disc(x, W * (0.38 + 0.08 * i), cy + H * 0.12 + k * H * 0.25, dot(S), 'rgba(150,200,250,' + (1 - k).toFixed(3) + ')');
    }
  }
  if (tt > 1.0 && tt < 4.4) {
    for (let i = 0; i < 20; i++) {
      const k = ((tt - 1.0) * 1.3 + rnd(i, 1)) % 1;
      const ox = lerp(lx, rx, 0.1 + 0.8 * rnd(i, 2));
      const a = -Math.PI * (0.15 + 0.7 * rnd(i, 3));
      disc(x, ox + Math.cos(a) * W * 0.08 * k, cy + Math.sin(a) * H * 0.2 * k + k * k * H * 0.25, dot(S), 'rgba(150,200,250,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
