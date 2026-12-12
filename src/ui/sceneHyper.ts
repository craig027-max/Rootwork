/* Hyper (over · too much) — a ~7s story scene: a sleepy puppy lies by a little fence; a ball bounces past, the puppy zooms round and round way too fast in a blur of separate dust dots, then leaps right over the fence and lands panting; then three pictograms (Hyperactive, Hyperbole, Hypersensitive) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pup(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, dir: number, sleep: number): void {
  ell(x, cx, cy, r * 1.3, r * 0.7, 'rgb(210,160,100)');
  disc(x, cx + dir * r * 1.2, cy - r * 0.5 + sleep * r * 0.4, r * 0.6, 'rgb(220,170,110)');
  ell(x, cx + dir * r * 0.95, cy - r * 0.95 + sleep * r * 0.4, r * 0.2, r * 0.38, 'rgb(150,100,60)');
  disc(x, cx + dir * r * 1.75, cy - r * 0.4 + sleep * r * 0.4, r * 0.14, 'rgb(40,30,30)');
  if (sleep < 0.5) disc(x, cx + dir * r * 1.35, cy - r * 0.6, r * 0.1, 'rgb(30,30,30)');
  line(x, [cx - dir * r * 1.2, cy - r * 0.2, cx - dir * r * 1.7, cy - r * 0.7], 'rgb(210,160,100)', Math.max(2, r * 0.25));
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(250,210,60)';
    x.beginPath();
    x.moveTo(R * 0.08, -R * 0.36);
    x.lineTo(-R * 0.18, R * 0.04);
    x.lineTo(R * 0.0, R * 0.04);
    x.lineTo(-R * 0.08, R * 0.36);
    x.lineTo(R * 0.2, -R * 0.06);
    x.lineTo(R * 0.02, -R * 0.06);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    disc(x, -R * 0.24, R * 0.14, R * 0.05, 'rgb(140,210,250)');
    line(x, [-R * 0.14, R * 0.1, R * 0.0, R * 0.04], 'rgb(220,225,240)', Math.max(1.5, R * 0.05));
    disc(x, R * 0.16, -R * 0.04, R * 0.2, 'rgb(140,210,250)');
  } else {
    ell(x, -R * 0.12, R * 0.08, R * 0.16, R * 0.1, 'rgb(240,200,160)');
    x.fillRect(-R * 0.36, R * 0.02, R * 0.12, R * 0.12);
    x.strokeStyle = 'rgb(250,150,170)';
    x.lineWidth = Math.max(1, R * 0.05);
    for (let k = 1; k <= 3; k++) {
      x.beginPath();
      x.arc(R * 0.06, R * 0.06, R * 0.09 * k, -0.9, 0.9);
      x.stroke();
    }
  }
}

const LABELS = ['Hyperactive', 'Hyperbole', 'Hypersensitive'];

export const hyper: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,30,44)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(80,140,80)';
  x.fillRect(0, H * 0.82, W, H * 0.18);
  // the fence
  for (let i = 0; i < 4; i++) {
    x.fillStyle = 'rgb(230,220,200)';
    x.fillRect(W * (0.58 + i * 0.03), H * 0.62, W * 0.018, H * 0.2);
  }
  x.fillRect(W * 0.57, H * 0.68, W * 0.11, H * 0.025);
  // ball bounces past
  const bk = smooth((tt - 0.4) / 1.2);
  if (tt < 1.7) disc(x, lerp(-W * 0.05, W * 0.45, bk), H * 0.78 - Math.abs(Math.sin(bk * Math.PI * 3)) * H * 0.2, H * 0.04, 'rgb(240,90,90)');
  const zoom = tt > 1.4 && tt < 2.9 ? 1 : 0;
  const leap = smooth((tt - 2.9) / 0.7);
  let px = W * 0.25;
  let py = H * 0.76;
  let dir = 1;
  if (zoom) {
    const a = (tt - 1.4) * 14;
    px = W * 0.28 + Math.cos(a) * W * 0.12;
    py = H * 0.74 + Math.sin(a) * H * 0.06;
    dir = Math.sin(a) > 0 ? -1 : 1;
  } else if (tt >= 2.9) {
    px = lerp(W * 0.4, W * 0.84, leap);
    py = H * 0.76 - Math.sin(Math.PI * leap) * H * 0.3;
  }
  pup(x, px, py, H * 0.06, dir, tt < 1.0 ? 1 : 0);
  // separate dust dots blur behind the zooming puppy
  if (tt > 1.4 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.4) * 1.4 + rnd(i, 1)) % 1;
      const a = rnd(i, 2) * TAU;
      disc(x, W * 0.28 + Math.cos(a) * W * (0.08 + 0.1 * k), H * 0.8 + Math.sin(a) * H * 0.08 * (1 + k) - k * H * 0.12, dot(S), 'rgba(220,200,160,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
