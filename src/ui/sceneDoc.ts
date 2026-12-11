/* Doc (teach) — a ~7s story scene: a dark board, then a pointer taps it and separate chalk dots
   appear one by one to draw a triangle while three small listeners watch, and their little bulbs
   light up; then three pictograms (doctor, document, docent) snap together. No words unless
   opts.reveal; reduced motion is one calm frame. */

import { disc, glow, rr, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function fig(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string): void {
  disc(x, px, py - s * 0.55, s * 0.26, 'rgb(' + c + ')');
  x.fillStyle = 'rgb(' + c + ')';
  rr(x, px - s * 0.28, py - s * 0.24, s * 0.56, s * 0.6, s * 0.2);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(240,80,90)';
    x.fillRect(-R * 0.15, -R * 0.5, R * 0.3, R * 1.0);
    x.fillRect(-R * 0.5, -R * 0.15, R * 1.0, R * 0.3);
  } else if (kind === 1) {
    x.fillStyle = 'rgb(240,240,250)';
    rr(x, -R * 0.4, -R * 0.55, R * 0.8, R * 1.1, R * 0.08);
    x.fill();
    x.fillStyle = 'rgb(140,160,200)';
    for (let k = 0; k < 4; k++) x.fillRect(-R * 0.28, -R * 0.35 + k * R * 0.22, R * (k === 3 ? 0.3 : 0.56), R * 0.07);
  } else {
    x.strokeStyle = 'rgb(255,200,80)';
    x.lineWidth = R * 0.08;
    x.beginPath();
    x.rect(R * 0.0, -R * 0.5, R * 0.55, R * 0.45);
    x.stroke();
    disc(x, R * 0.27, -R * 0.27, R * 0.1, 'rgb(140,200,250)');
    fig(x, -R * 0.35, R * 0.6, R * 0.75, '140,210,150');
  }
}

const LABELS = ['Doctor', 'Document', 'Docent'];
const TRI: [number, number][] = [[0, -1], [0.95, 0.75], [-0.95, 0.75]];

export const doc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,14,12)';
  x.fillRect(0, 0, W, H);
  const bx = W * 0.5;
  const by = H * 0.62;
  const bw = W * 0.34;
  const bh = H * 0.48;
  const a = smooth(tt / 0.6);
  x.fillStyle = 'rgba(40,70,55,' + a.toFixed(3) + ')';
  x.fillRect(bx - bw / 2, by - bh / 2, bw, bh);
  x.strokeStyle = 'rgba(150,110,70,' + a.toFixed(3) + ')';
  x.lineWidth = Math.max(3, 3 * S);
  x.beginPath();
  x.rect(bx - bw / 2, by - bh / 2, bw, bh);
  x.stroke();
  // chalk dots appear one by one along a triangle
  const n = 21;
  const shown = Math.floor(Math.max(0, Math.min(n, (tt - 0.9) / 0.09)));
  const tr = Math.min(bw, bh) * 0.34;
  for (let i = 0; i < shown; i++) {
    const seg = Math.floor(i / 7);
    const f = (i % 7) / 7;
    const p = TRI[seg] ?? [0, 0];
    const q = TRI[(seg + 1) % 3] ?? [0, 0];
    disc(x, bx + lerp(p[0], q[0], f) * tr + (rnd(i, 1) - 0.5) * 2, by + lerp(p[1], q[1], f) * tr + (rnd(i, 2) - 0.5) * 2, dot(S), 'rgb(240,240,235)');
  }
  // the pointer tracks the newest dot
  if (tt > 0.8 && tt < 3.0) {
    const i = Math.max(0, shown - 1);
    const seg = Math.floor(i / 7);
    const p = TRI[seg] ?? [0, 0];
    const q = TRI[(seg + 1) % 3] ?? [0, 0];
    const f = (i % 7) / 7;
    const tx = bx + lerp(p[0], q[0], f) * tr;
    const ty = by + lerp(p[1], q[1], f) * tr;
    x.strokeStyle = 'rgb(200,150,90)';
    x.lineWidth = Math.max(2, 2.5 * S);
    x.beginPath();
    x.moveTo(bx + bw * 0.75, H * 0.95);
    x.lineTo(tx, ty);
    x.stroke();
  }
  // three listeners; their bulbs light one by one
  for (let k = 0; k < 3; k++) {
    const px = k === 0 ? W * 0.1 : k === 1 ? W * 0.2 : W * 0.86;
    fig(x, px, H * 0.98, H * 0.34, ['250,180,190', '140,200,250', '255,210,110'][k] ?? '255,255,255');
    const on = smooth((tt - (3.0 + k * 0.3)) / 0.25);
    if (on > 0.01) {
      glow(x, px, H * 0.5, H * 0.12, '255,230,120', 0.6 * on);
      disc(x, px, H * 0.5, H * 0.05 * on, 'rgb(255,230,120)');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
