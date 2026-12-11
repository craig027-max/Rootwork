/* Ovi (egg) — a ~7s story scene: a round shape sits on a nest of straw in the dark, a hen stands up
   and flaps, sending separate wisps of straw flying, and reveals smooth oval shapes underneath
   that wobble one by one; then three pictograms (oviparous, oviduct, oviform) snap together. No
   words unless opts.reveal; reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function oval(x: CanvasRenderingContext2D, px: number, py: number, s: number, rot: number, fill: string): void {
  x.save();
  x.translate(px, py);
  x.rotate(rot);
  x.fillStyle = fill;
  x.beginPath();
  x.ellipse(0, 0, s * 0.3, s * 0.4, 0, 0, TAU);
  x.fill();
  x.restore();
}

function nest(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(170,120,60)';
  x.beginPath();
  x.ellipse(px, py, s * 0.65, s * 0.22, 0, 0, Math.PI);
  x.fill();
  x.strokeStyle = 'rgb(210,160,90)';
  x.lineWidth = Math.max(1.5, s * 0.03);
  for (let k = 0; k < 5; k++) {
    x.beginPath();
    x.moveTo(px - s * 0.6, py + k * s * 0.03);
    x.quadraticCurveTo(px, py + s * 0.12 + k * s * 0.02, px + s * 0.6, py + k * s * 0.03);
    x.stroke();
  }
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    oval(x, -R * 0.15, -R * 0.05, R * 0.7, 0, 'rgb(250,240,220)');
    oval(x, R * 0.18, 0, R * 0.6, 0.2, 'rgb(240,220,190)');
    nest(x, 0, R * 0.15, R * 1.0);
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(250,160,180)';
    x.lineWidth = R * 0.18;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.4);
    x.quadraticCurveTo(R * 0.4, -R * 0.4, R * 0.3, R * 0.4);
    x.stroke();
    x.lineCap = 'butt';
    oval(x, R * 0.05, -R * 0.3, R * 0.45, 1.2, 'rgb(250,240,220)');
  } else {
    x.strokeStyle = 'rgb(250,240,220)';
    x.lineWidth = R * 0.08;
    x.setLineDash([R * 0.12, R * 0.08]);
    x.beginPath();
    x.ellipse(0, 0, R * 0.32, R * 0.45, 0, 0, TAU);
    x.stroke();
    x.setLineDash([]);
  }
}

const LABELS = ['Oviparous', 'Oviduct', 'Oviform'];

export const ovi: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,14,10)';
  x.fillRect(0, 0, W, H);
  const nx = W * 0.5;
  const ny = H * 0.82;
  const s = H * 0.55;
  const up = smooth((tt - 1.2) / 0.6);
  const off = smooth((tt - 1.8) / 0.8);
  // the ovals, revealed when the hen moves off
  for (let k = 0; k < 3; k++) {
    const wob = smooth((tt - (2.6 + k * 0.35)) / 0.1) * (1 - smooth((tt - (2.9 + k * 0.35)) / 0.1));
    oval(x, nx + (k - 1) * s * 0.28, ny - s * 0.12 - (k === 1 ? s * 0.04 : 0), s * 0.5, Math.sin(tt * 30) * 0.2 * wob, 'rgb(' + ['250,240,220', '240,220,190', '250,235,210'][k] + ')');
  }
  nest(x, nx, ny, s * 1.1);
  // the hen
  const hx = lerp(nx, W * 0.85, off);
  const hy = ny - s * 0.25 - up * s * 0.2;
  const flap = up > 0.01 && off < 1 ? Math.sin(tt * 20) : 0;
  x.fillStyle = 'rgb(245,245,240)';
  x.beginPath();
  x.ellipse(hx, hy, s * 0.42, s * 0.3, 0, 0, TAU);
  x.fill();
  x.beginPath();
  x.ellipse(hx - s * 0.1, hy - s * 0.1, s * 0.25, s * (0.1 + 0.12 * Math.abs(flap)), -0.3 - flap * 0.4, 0, TAU);
  x.fill();
  disc(x, hx + s * 0.35, hy - s * 0.3, s * 0.15, 'rgb(245,245,240)');
  disc(x, hx + s * 0.36, hy - s * 0.47, s * 0.07, 'rgb(230,60,60)');
  disc(x, hx + s * 0.4, hy - s * 0.33, s * 0.03, 'rgb(20,20,30)');
  x.fillStyle = 'rgb(250,170,40)';
  x.beginPath();
  x.moveTo(hx + s * 0.48, hy - s * 0.32);
  x.lineTo(hx + s * 0.6, hy - s * 0.27);
  x.lineTo(hx + s * 0.48, hy - s * 0.22);
  x.fill();
  if (tt < 1.0) glow(x, nx, ny - s * 0.2, s * 0.6, '255,230,180', 0.3);
  // straw wisps: separate bits flung out by the flapping
  for (let i = 0; i < 16; i++) {
    const st = 1.3 + i * 0.07;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const a = -Math.PI * (0.1 + rnd(i, 1) * 0.8);
    const r = s * (0.3 + u * (0.4 + rnd(i, 2) * 0.3));
    disc(x, nx + Math.cos(a) * r * 1.4, ny + Math.sin(a) * r + u * u * s * 0.5, dot(S), 'rgba(220,170,90,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
