/* Simil (likeness) — a ~7s story scene: one lonely spotted mitten hangs on a line; odd socks and gloves drift past that don't match, then a twin mitten floats in, flips to face the same way, and clips on beside it with separate sparkles; then three pictograms (Similar, Simile, Assimilate) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function mitten(x: CanvasRenderingContext2D, px: number, py: number, s: number, col: string, spot: string): void {
  x.fillStyle = col;
  x.beginPath();
  x.ellipse(px, py, s * 0.3, s * 0.42, 0, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.ellipse(px - s * 0.3, py + s * 0.02, s * 0.12, s * 0.2, -0.5, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = 'rgb(250,250,250)';
  x.fillRect(px - s * 0.3, py - s * 0.55, s * 0.6, s * 0.16);
  disc(x, px + s * 0.05, py - s * 0.05, s * 0.07, spot);
  disc(x, px - s * 0.08, py + s * 0.18, s * 0.07, spot);
  disc(x, px + s * 0.14, py + s * 0.2, s * 0.07, spot);
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.27, 0, R * 0.25, 'rgb(250,150,90)');
    disc(x, R * 0.27, 0, R * 0.25, 'rgb(250,150,90)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(150,210,250)';
    x.lineWidth = Math.max(2, R * 0.12);
    for (const dy of [-R * 0.15, R * 0.15]) {
      x.beginPath();
      x.moveTo(-R * 0.5, dy);
      x.quadraticCurveTo(-R * 0.25, dy - R * 0.18, 0, dy);
      x.quadraticCurveTo(R * 0.25, dy + R * 0.18, R * 0.5, dy);
      x.stroke();
    }
  } else {
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3;
      disc(x, Math.cos(a) * R * 0.35, Math.sin(a) * R * 0.35, R * 0.12, 'rgb(140,220,160)');
    }
    disc(x, 0, 0, R * 0.12, 'rgb(250,210,90)');
  }
}

const LABELS = ['Similar', 'Simile', 'Assimilate'];

export const simil: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,18,30)';
  x.fillRect(0, 0, W, H);

  const floor = H * 0.95;
  const lineY = H * 0.45;
  x.strokeStyle = 'rgb(180,180,195)';
  x.lineWidth = Math.max(1.4, H * 0.015);
  x.beginPath();
  x.moveTo(0, lineY);
  x.quadraticCurveTo(W * 0.5, lineY + H * 0.08, W, lineY);
  x.stroke();
  const s = H * 0.42;
  const hx = W * 0.4;
  const hy = lineY + H * 0.27;
  mitten(x, hx, hy, s, 'rgb(220,80,90)', 'rgb(255,220,120)');
  x.fillStyle = 'rgb(200,170,120)';
  x.fillRect(hx - W * 0.008, lineY, W * 0.016, H * 0.08);
  // odd things drifting past, low across the bottom
  const odd = [['rgb(120,180,240)', 0.6], ['rgb(140,220,140)', 1.4], ['rgb(220,160,240)', 2.2]] as const;
  for (const [col, st] of odd) {
    const u = (tt - st) / 1.6;
    if (u < 0 || u > 1) continue;
    const ox = lerp(W * 1.05, W * 0.55, u);
    const oy = floor - H * 0.2 + Math.sin(u * 6) * H * 0.05;
    x.globalAlpha = 1 - smooth((u - 0.7) / 0.3);
    x.fillStyle = col;
    x.fillRect(ox - W * 0.02, oy - H * 0.15, W * 0.04, H * 0.2);
    x.fillRect(ox - W * 0.02, oy, W * 0.06, H * 0.06);
    x.globalAlpha = 1;
  }
  // the twin floats in and clips on beside it
  const come = smooth((tt - 2.4) / 1.0);
  if (come > 0.01) {
    const tx = lerp(W * 0.95, W * 0.6, come);
    const ty = lerp(floor - H * 0.2, hy, come);
    x.save();
    x.translate(tx, ty);
    x.scale(come > 0.6 ? 1 : -1, 1);
    mitten(x, 0, 0, s, 'rgb(220,80,90)', 'rgb(255,220,120)');
    x.restore();
    if (come > 0.98) {
      x.fillStyle = 'rgb(200,170,120)';
      x.fillRect(tx - W * 0.008, lineY + H * 0.03, W * 0.016, H * 0.08);
    }
  }
  // sparkles around the matched pair: separate dots
  for (let i = 0; i < 42; i++) {
    const st = 3.2 + rnd(i, 1) * 1.0;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const a = rnd(i, 2) * Math.PI * 2;
    const d = H * (0.25 + rnd(i, 3) * 0.15) * (0.6 + u * 0.6);
    disc(x, W * 0.5 + Math.cos(a) * d * 1.6, hy + Math.sin(a) * d * 0.7, dot(S), 'rgba(255,230,150,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
