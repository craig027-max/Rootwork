/* Hol (whole) — a ~7s story scene: four jigsaw pieces lie scattered and jumbled on a dark table, one glinting; they slide and spin into place one by one until they click together into one whole round picture of a smiling sun, separate sparkle dots popping; then three pictograms (Holistic, Hologram, Catholic) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(140,220,160)';
    x.lineWidth = Math.max(1.5, R * 0.06);
    x.beginPath();
    x.arc(0, 0, R * 0.3, 0, TAU);
    x.stroke();
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i / 3) * TAU;
      disc(x, Math.cos(a) * R * 0.13, Math.sin(a) * R * 0.13, R * 0.08, ['rgb(240,110,110)', 'rgb(110,200,120)', 'rgb(110,170,240)'][i] ?? 'rgb(240,110,110)');
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgba(120,230,255,0.35)';
    x.beginPath();
    x.moveTo(-R * 0.14, R * 0.24);
    x.lineTo(R * 0.14, R * 0.24);
    x.lineTo(R * 0.26, -R * 0.24);
    x.lineTo(-R * 0.26, -R * 0.24);
    x.closePath();
    x.fill();
    disc(x, 0, -R * 0.08, R * 0.12, 'rgb(150,240,255)');
    x.fillStyle = 'rgb(160,165,190)';
    x.fillRect(-R * 0.2, R * 0.24, R * 0.4, R * 0.08);
  } else {
    disc(x, 0, 0, R * 0.28, 'rgb(70,140,220)');
    ell(x, -R * 0.08, -R * 0.06, R * 0.1, R * 0.08, 'rgb(90,190,110)');
    ell(x, R * 0.12, R * 0.1, R * 0.08, R * 0.06, 'rgb(90,190,110)');
  }
}

const LABELS = ['Holistic', 'Hologram', 'Catholic'];
const PCOL = ['rgb(250,200,70)', 'rgb(250,180,60)', 'rgb(250,190,80)', 'rgb(245,175,55)'];

export const hol: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,24,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,65,50)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const cx = W * 0.5;
  const cy = H * 0.66;
  const r = H * 0.17;
  for (let i = 0; i < 4; i++) {
    const k = smooth((tt - 0.9 - i * 0.4) / 0.6);
    const qa = (i / 4) * TAU;
    const sx = W * (0.12 + 0.76 * rnd(i, 1));
    const sy = H * (0.6 + 0.2 * rnd(i, 2));
    const px = lerp(sx, cx, k);
    const py = lerp(sy, cy, k);
    const spin = (1 - k) * (rnd(i, 3) - 0.5) * 3;
    x.save();
    x.translate(px, py);
    x.rotate(spin);
    x.fillStyle = PCOL[i] ?? 'rgb(250,200,70)';
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, r, qa, qa + Math.PI / 2);
    x.closePath();
    x.fill();
    const ma = qa + Math.PI / 4;
    disc(x, Math.cos(ma) * r * 0.55, Math.sin(ma) * r * 0.55, r * 0.12, 'rgb(250,230,150)');
    x.restore();
  }
  const done = smooth((tt - 2.9) / 0.3);
  if (done > 0) {
    disc(x, cx - r * 0.35, cy - r * 0.15, r * 0.08 * done, 'rgb(90,60,30)');
    disc(x, cx + r * 0.35, cy - r * 0.15, r * 0.08 * done, 'rgb(90,60,30)');
    x.strokeStyle = 'rgb(90,60,30)';
    x.lineWidth = Math.max(1.5, H * 0.015);
    x.beginPath();
    x.arc(cx, cy + r * 0.05, r * 0.4 * done, 0.3, Math.PI - 0.3);
    x.stroke();
  }
  if (tt < 0.9) disc(x, W * 0.3, H * 0.55, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate sparkle dots pop
  if (tt > 1.4 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.4) * 0.9 + rnd(i, 4)) % 1;
      const a = rnd(i, 5) * TAU;
      disc(x, cx + Math.cos(a) * (r + W * 0.12 * k), cy + Math.sin(a) * (r * 0.8 + H * 0.12 * k), dot(S), 'rgba(255,240,170,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
