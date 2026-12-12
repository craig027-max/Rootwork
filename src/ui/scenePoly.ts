/* Poly (many) — a ~7s story scene: a single little fish swims alone in the deep blue; then another and another flash in from every side until a whole school of many fish swirls together in a big shimmering ball, separate bubble dots rising; then three pictograms (Polygon, Polyglot, Polymer) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(pts[0] ?? 0, pts[1] ?? 0);
  for (let i = 2; i + 1 < pts.length; i += 2) x.lineTo(pts[i] ?? 0, pts[i + 1] ?? 0);
  x.stroke();
}

function fish(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, dir: number, c: string): void {
  ell(x, cx, cy, s, s * 0.5, c);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(cx - dir * s * 0.8, cy);
  x.lineTo(cx - dir * s * 1.5, cy - s * 0.5);
  x.lineTo(cx - dir * s * 1.5, cy + s * 0.5);
  x.closePath();
  x.fill();
  disc(x, cx + dir * s * 0.5, cy - s * 0.1, Math.max(0.8, s * 0.13), 'rgb(20,20,30)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(120,200,250)';
    x.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      if (i === 0) x.moveTo(Math.cos(a) * R * 0.38, Math.sin(a) * R * 0.38);
      else x.lineTo(Math.cos(a) * R * 0.38, Math.sin(a) * R * 0.38);
    }
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    ell(x, -R * 0.16, -R * 0.14, R * 0.22, R * 0.15, 'rgb(250,180,90)');
    ell(x, R * 0.16, R * 0.0, R * 0.22, R * 0.15, 'rgb(120,200,250)');
    ell(x, -R * 0.06, R * 0.22, R * 0.22, R * 0.15, 'rgb(150,220,140)');
  } else {
    for (let i = 0; i < 5; i++) {
      disc(x, -R * 0.36 + i * R * 0.18, (i % 2 ? 1 : -1) * R * 0.1, R * 0.08, 'rgb(200,170,250)');
      if (i < 4) line(x, [-R * 0.36 + i * R * 0.18, (i % 2 ? 1 : -1) * R * 0.1, -R * 0.18 + i * R * 0.18, (i % 2 ? -1 : 1) * R * 0.1], 'rgb(200,170,250)', Math.max(1, R * 0.04));
    }
  }
}

const LABELS = ['Polygon', 'Polyglot', 'Polymer'];
const COLS = ['rgb(250,170,60)', 'rgb(120,210,250)', 'rgb(250,120,150)', 'rgb(160,230,120)', 'rgb(250,220,90)'];

export const polyfish: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(12,40,70)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,90,120)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  const cx = W * 0.5;
  const cy = H * 0.64;
  const gather = smooth((tt - 1.0) / 2.0);
  for (let i = 0; i < 24; i++) {
    const on = i === 0 ? 1 : smooth((tt - 0.8 - i * 0.08) / 0.4);
    if (on <= 0) continue;
    const fromA = rnd(i, 1) * TAU;
    const fx = cx + Math.cos(fromA) * W * 0.7;
    const fy = cy + Math.sin(fromA) * H * 0.4;
    const ang = (i / 24) * TAU + (still ? 0 : tt * 1.2);
    const rr = H * (0.06 + 0.18 * rnd(i, 2));
    const sx = cx + Math.cos(ang) * rr * 1.6;
    const sy = cy + Math.sin(ang) * rr * 0.9;
    const k = i === 0 ? gather : Math.min(on, gather + 0.2);
    const px = i === 0 && tt < 1 ? lerp(W * 0.2, W * 0.35, tt) : lerp(fx, sx, k);
    const py = i === 0 && tt < 1 ? cy : Math.max(H * 0.4, lerp(fy, sy, k));
    const dir = Math.sin(ang) > 0 ? -1 : 1;
    fish(x, px, py, H * 0.05, i === 0 && tt < 1 ? 1 : dir, COLS[i % COLS.length] ?? 'rgb(250,170,60)');
  }
  for (let i = 0; i < 22; i++) {
    const ph = ((still ? 0.5 : tt * 0.35) + rnd(i, 3)) % 1;
    disc(x, W * (0.1 + 0.8 * rnd(i, 4)) + Math.sin(ph * 6 + i) * W * 0.01, H * (0.9 - ph * 0.52), dot(S), 'rgba(200,235,255,' + (0.7 * (1 - ph)).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
