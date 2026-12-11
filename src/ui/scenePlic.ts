/* Plic (fold) — a ~7s story scene: a flat sheet of paper glows in the dark, folds in half, then
   in again, its wings bend down, and it becomes a little plane that glides off trailing
   separate sparkles; then three pictograms (explicit, implicit, complicate) snap together. No
   words unless opts.reveal; reduced motion is one calm frame. */

import { disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function plane(x: CanvasRenderingContext2D, px: number, py: number, s: number): void {
  x.fillStyle = 'rgb(245,245,250)';
  x.beginPath();
  x.moveTo(px + s * 0.5, py);
  x.lineTo(px - s * 0.5, py - s * 0.25);
  x.lineTo(px - s * 0.3, py);
  x.closePath();
  x.fill();
  x.fillStyle = 'rgb(210,215,230)';
  x.beginPath();
  x.moveTo(px + s * 0.5, py);
  x.lineTo(px - s * 0.3, py);
  x.lineTo(px - s * 0.45, py + s * 0.12);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.5, -R * 0.1, R * 1.0, R * 0.55);
    x.fillStyle = 'rgb(210,215,230)';
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.1);
    x.lineTo(0, -R * 0.55);
    x.lineTo(R * 0.5, -R * 0.1);
    x.fill();
    disc(x, 0, -R * 0.2, R * 0.1, 'rgb(255,220,100)');
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,240,250)';
    x.fillRect(-R * 0.5, -R * 0.3, R * 1.0, R * 0.6);
    x.strokeStyle = 'rgb(180,185,200)';
    x.lineWidth = R * 0.05;
    x.beginPath();
    x.moveTo(-R * 0.5, -R * 0.3);
    x.lineTo(0, R * 0.05);
    x.lineTo(R * 0.5, -R * 0.3);
    x.stroke();
  } else {
    x.strokeStyle = 'rgb(250,150,90)';
    x.lineWidth = R * 0.07;
    x.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = i * 0.5;
      const px = Math.sin(a * 1.3) * R * 0.45;
      const py = Math.cos(a * 0.9) * R * 0.4;
      if (i === 0) x.moveTo(px, py);
      else x.lineTo(px, py);
    }
    x.stroke();
  }
}

const LABELS = ['Explicit', 'Implicit', 'Complicate'];

export const plic: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,12,20)';
  x.fillRect(0, 0, W, H);
  const cx = W * 0.4;
  const cy = H * 0.62;
  const s = H * 0.5;
  const f1 = smooth((tt - 0.6) / 0.5);
  const f2 = smooth((tt - 1.3) / 0.5);
  const f3 = smooth((tt - 2.0) / 0.4);
  if (tt < 2.2) {
    if (tt < 0.7) glow(x, cx, cy, s * 0.8, '240,240,255', 0.4);
    const w = s * lerp(1.0, 0.5, f1);
    const h = s * lerp(0.7, 0.35, f2);
    x.fillStyle = 'rgb(245,245,250)';
    x.fillRect(cx - w / 2, cy - h / 2, w, h);
    if (f1 > 0.01 && f1 < 0.99) {
      x.fillStyle = 'rgb(215,220,235)';
      x.fillRect(cx, cy - h / 2, (w / 2) * (1 - f1) + 2, h);
    }
    x.strokeStyle = 'rgb(190,195,210)';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(cx - w / 2, cy - h / 2);
    x.lineTo(cx + w / 2 * (1 - f3), cy + h / 2 * (1 - f3));
    x.stroke();
  }
  const fly = smooth((tt - 2.2) / 1.8);
  if (tt >= 2.0) {
    const px = lerp(cx, W * 0.82, fly);
    const py = cy - Math.sin(fly * Math.PI) * H * 0.18 + fly * H * 0.05;
    plane(x, px, py, s * 1.4 * Math.max(0.6, f3));
  }
  // sparkles trail behind: separate dots
  for (let i = 0; i < 16; i++) {
    const st = 2.3 + i * 0.1;
    const u = (tt - st) / 0.8;
    if (u < 0 || u > 1) continue;
    const ff = smooth((st - 2.2) / 1.8);
    const ox = lerp(cx, W * 0.82, ff) - s * 0.35;
    const oy = cy - Math.sin(ff * Math.PI) * H * 0.18 + ff * H * 0.05;
    disc(x, ox - u * 8 + rnd(i, 1) * 4, oy + u * 10 + rnd(i, 2) * 4, dot(S), 'rgba(255,230,140,' + (1 - u).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
