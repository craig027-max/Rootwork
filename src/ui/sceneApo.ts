/* Apo (away) — a ~7s story scene: a kid on a hill holds a fluffy dandelion that glows in the dusk; the kid takes a big breath and blows, and the seeds lift off as separate drifting dots and float far away over the hills until the stem is bare; then three pictograms (Apogee, Apology, Apostrophe) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function line(x: CanvasRenderingContext2D, pts: number[], c: string, w: number): void {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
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
    x.strokeStyle = 'rgba(200,210,240,0.8)';
    x.lineWidth = Math.max(1, R * 0.05);
    x.beginPath();
    x.ellipse(R * 0.06, 0, R * 0.32, R * 0.18, 0, 0, TAU);
    x.stroke();
    disc(x, -R * 0.12, 0, R * 0.1, 'rgb(90,170,240)');
    disc(x, R * 0.38, 0, R * 0.06, 'rgb(250,200,60)');
  } else if (kind === 1) {
    line(x, [0, R * 0.36, 0, 0], 'rgb(90,170,80)', Math.max(2, R * 0.07));
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      disc(x, Math.cos(a) * R * 0.12, -R * 0.06 + Math.sin(a) * R * 0.12, R * 0.09, 'rgb(250,140,170)');
    }
    disc(x, 0, -R * 0.06, R * 0.07, 'rgb(250,210,80)');
  } else {
    disc(x, 0, -R * 0.12, R * 0.12, 'rgb(220,225,240)');
    x.fillStyle = 'rgb(220,225,240)';
    x.beginPath();
    x.moveTo(R * 0.1, -R * 0.08);
    x.lineTo(-R * 0.06, R * 0.24);
    x.lineTo(-R * 0.04, -R * 0.06);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Apogee', 'Apology', 'Apostrophe'];

export const apo: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,26,50)';
  x.fillRect(0, 0, W, H);

  ell(x, W * 0.25, H * 1.02, W * 0.35, H * 0.26, 'rgb(60,100,60)');
  ell(x, W * 0.85, H * 1.05, W * 0.4, H * 0.2, 'rgb(50,85,55)');
  const kx = W * 0.2;
  x.fillStyle = 'rgb(240,120,90)';
  x.fillRect(kx - W * 0.02, H * 0.66, W * 0.04, H * 0.14);
  const breath = smooth((tt - 0.8) / 0.5) * (1 - smooth((tt - 1.5) / 0.3));
  disc(x, kx, H * 0.6, H * (0.055 + 0.008 * breath), 'rgb(240,200,160)');
  disc(x, kx + H * 0.04, H * 0.61, H * (0.008 + 0.01 * breath), 'rgb(200,90,90)');
  const sx = kx + W * 0.07;
  const sy = H * 0.56;
  line(x, [kx + W * 0.02, H * 0.72, sx, sy], 'rgb(110,180,90)', Math.max(2, H * 0.02));
  const blown = smooth((tt - 1.5) / 0.4);
  disc(x, sx, sy, H * 0.02, 'rgb(170,150,90)');
  // seeds: a fluffy head, then separate dots drifting away
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    const start = 1.5 + rnd(i, 1) * 0.6;
    const k = Math.max(0, Math.min(1, (tt - start) / 2.4));
    if (k <= 0) {
      line(x, [sx, sy, sx + Math.cos(a) * H * 0.07, sy + Math.sin(a) * H * 0.07], 'rgba(240,240,250,0.6)', 1);
      disc(x, sx + Math.cos(a) * H * 0.07, sy + Math.sin(a) * H * 0.07, dot(S), 'rgb(245,245,250)');
    } else if (k < 1 && tt < 4.2) {
      disc(x, lerp(sx, W * (0.55 + 0.45 * rnd(i, 2)), k) + Math.sin(k * 9 + i) * W * 0.02, lerp(sy, H * (0.4 + 0.3 * rnd(i, 3)), k), dot(S), 'rgba(245,245,250,' + (1 - k * 0.7).toFixed(3) + ')');
    }
  }
  void blown;
  if (tt < 0.8) disc(x, sx, sy - H * 0.08, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
