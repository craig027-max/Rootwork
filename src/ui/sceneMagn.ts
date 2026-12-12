/* Magn (great) — a ~7s story scene: a tiny ladybug dot crawls along a leaf, almost too small to see; a magnifying glass slides over it and inside the lens it becomes huge and bold, spots and all, with separate shimmer dots around the rim; then three pictograms (Magnify, Magnificent, Magnitude) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(220,225,240)';
    x.lineWidth = Math.max(1.6, R * 0.08);
    x.beginPath();
    x.arc(-R * 0.08, -R * 0.08, R * 0.26, 0, TAU);
    x.stroke();
    line(x, [R * 0.12, R * 0.12, R * 0.4, R * 0.4], 'rgb(200,150,90)', Math.max(2, R * 0.12));
  } else if (kind === 1) {
    x.fillStyle = 'rgb(250,200,60)';
    x.fillRect(-R * 0.36, -R * 0.05, R * 0.72, R * 0.3);
    x.beginPath();
    x.moveTo(-R * 0.36, -R * 0.05);
    x.lineTo(-R * 0.36, -R * 0.35);
    x.lineTo(-R * 0.15, -R * 0.12);
    x.lineTo(0, -R * 0.4);
    x.lineTo(R * 0.15, -R * 0.12);
    x.lineTo(R * 0.36, -R * 0.35);
    x.lineTo(R * 0.36, -R * 0.05);
    x.closePath();
    x.fill();
  } else {
    for (let i = 0; i < 4; i++) {
      x.fillStyle = 'rgb(120,200,250)';
      x.fillRect(-R * 0.4 + i * R * 0.21, R * 0.34 - (i + 1) * R * 0.17, R * 0.15, (i + 1) * R * 0.17);
    }
  }
}

const LABELS = ['Magnify', 'Magnificent', 'Magnitude'];

function bug(x: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  disc(x, cx, cy, r, 'rgb(220,40,40)');
  disc(x, cx - r * 0.9, cy, r * 0.5, 'rgb(25,25,30)');
  line(x, [cx, cy - r, cx, cy + r], 'rgb(25,25,30)', Math.max(1, r * 0.12));
  for (const [dx, dy] of [[-0.4, -0.5], [0.45, -0.45], [-0.35, 0.45], [0.4, 0.5]] as [number, number][]) disc(x, cx + dx * r, cy + dy * r, r * 0.2, 'rgb(25,25,30)');
}

export const magn: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,34,28)';
  x.fillRect(0, 0, W, H);

  ell(x, W * 0.5, H * 0.78, W * 0.38, H * 0.12, 'rgb(70,150,70)');
  line(x, [W * 0.14, H * 0.78, W * 0.86, H * 0.78], 'rgb(50,110,50)', Math.max(1.5, H * 0.015));
  const bx = lerp(W * 0.3, W * 0.56, Math.min(1, tt / 3.0));
  const by = H * 0.76;
  bug(x, bx, by, H * 0.012);
  // the lens slides over the bug
  const slide = smooth((tt - 1.0) / 1.2);
  const lx = lerp(W * 0.95, bx, slide);
  const ly = H * 0.66;
  const lr = H * 0.2;
  if (slide > 0) {
    x.save();
    x.beginPath();
    x.arc(lx, ly, lr, 0, TAU);
    x.clip();
    x.fillStyle = 'rgba(200,240,220,0.18)';
    x.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
    const big = smooth((tt - 2.0) / 0.4);
    const dx = (bx - lx) * 3;
    if (big > 0) bug(x, lx + dx, ly + (by - ly) * 0.6, H * (0.012 + 0.09 * big));
    x.restore();
    x.strokeStyle = 'rgb(200,205,220)';
    x.lineWidth = Math.max(3, H * 0.035);
    x.beginPath();
    x.arc(lx, ly, lr, 0, TAU);
    x.stroke();
    line(x, [lx + lr * 0.7, ly + lr * 0.7, lx + lr * 1.3, ly + lr * 1.3], 'rgb(160,110,60)', Math.max(4, H * 0.05));
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + tt * 0.6;
      const tw = 0.5 + 0.5 * Math.sin(tt * 4 + i * 1.3);
      const yy = ly + Math.sin(a) * lr * 1.2;
      if (yy < H * 0.36) continue;
      disc(x, lx + Math.cos(a) * lr * 1.2, yy, dot(S), 'rgba(255,250,210,' + (0.8 * tw * slide).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
