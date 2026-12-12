/* Rami (branch) — a ~7s story scene: a single tiny pink bud sits on a dark seabed; it grows upward, splits in two, and each arm splits again and again into a big branching coral while little fish dart in to hide among the arms and separate plankton dots drift by; then three pictograms (Ramify, Ramification, Ramiform) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    line(x, [0, R * 0.3, 0, 0, -R * 0.22, -R * 0.24], 'rgb(140,220,160)', Math.max(2, R * 0.08));
    line(x, [0, 0, R * 0.22, -R * 0.24], 'rgb(140,220,160)', Math.max(2, R * 0.08));
  } else if (kind === 1) {
    line(x, [-R * 0.3, 0, -R * 0.06, 0], 'rgb(140,200,250)', Math.max(2, R * 0.07));
    line(x, [-R * 0.06, 0, R * 0.26, -R * 0.22], 'rgb(140,200,250)', Math.max(2, R * 0.07));
    line(x, [-R * 0.06, 0, R * 0.3, 0], 'rgb(140,200,250)', Math.max(2, R * 0.07));
    line(x, [-R * 0.06, 0, R * 0.26, R * 0.22], 'rgb(140,200,250)', Math.max(2, R * 0.07));
  } else {
    line(x, [0, R * 0.32, 0, -R * 0.3], 'rgb(150,110,70)', Math.max(2, R * 0.08));
    for (let i = 0; i < 3; i++) {
      const y = R * 0.14 - i * R * 0.16;
      line(x, [0, y, -R * 0.2, y - R * 0.14], 'rgb(150,110,70)', Math.max(1.5, R * 0.05));
      line(x, [0, y, R * 0.2, y - R * 0.14], 'rgb(150,110,70)', Math.max(1.5, R * 0.05));
    }
  }
}

const LABELS = ['Ramify', 'Ramification', 'Ramiform'];

function coral(x: CanvasRenderingContext2D, px: number, py: number, ang: number, len: number, depth: number, grow: number, w: number): void {
  const g = Math.max(0, Math.min(1, grow - (4 - depth) * 0.9));
  if (g <= 0) return;
  const ex = px + Math.cos(ang) * len * g;
  const ey = py + Math.sin(ang) * len * g;
  line(x, [px, py, ex, ey], 'rgb(250,120,140)', Math.max(1.5, w));
  if (depth > 0 && g >= 1) {
    coral(x, ex, ey, ang - 0.45, len * 0.75, depth - 1, grow, w * 0.75);
    coral(x, ex, ey, ang + 0.45, len * 0.75, depth - 1, grow, w * 0.75);
  } else if (g >= 1) disc(x, ex, ey, w * 0.7, 'rgb(255,170,180)');
}

export const rami: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(10, 20, smooth((tt - 0.8) / 2.4))) + ',' + Math.round(lerp(20, 50, smooth((tt - 0.8) / 2.4))) + ',' + Math.round(lerp(44, 90, smooth((tt - 0.8) / 2.4))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(170,150,110)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const grow = smooth((tt - 0.4) / 3.0) * 4.6;
  const bx = W * 0.5;
  const by = H * 0.89;
  if (grow < 0.1) disc(x, bx, by - H * 0.02, H * 0.025 * (1 + 0.2 * Math.sin(tt * 6)), 'rgb(250,140,160)');
  coral(x, bx, by, -Math.PI / 2, H * 0.16, 4, grow, H * 0.05);
  // fish dart in to hide
  for (let i = 0; i < 3; i++) {
    const k = smooth((tt - 2.6 - i * 0.25) / 0.6);
    const side = i % 2 === 0 ? -1 : 1;
    const fx = lerp(side < 0 ? -W * 0.05 : W * 1.05, bx + side * W * (0.06 + i * 0.03), k) + Math.sin(tt * 3 + i) * W * 0.006;
    const fy = H * (0.6 + i * 0.07);
    const dir = k < 1 ? -side : side;
    ell(x, fx, fy, W * 0.022, H * 0.035, i === 1 ? 'rgb(250,200,70)' : 'rgb(90,180,240)');
    x.fillStyle = i === 1 ? 'rgb(250,200,70)' : 'rgb(90,180,240)';
    x.beginPath();
    x.moveTo(fx - dir * W * 0.018, fy);
    x.lineTo(fx - dir * W * 0.035, fy - H * 0.03);
    x.lineTo(fx - dir * W * 0.035, fy + H * 0.03);
    x.closePath();
    x.fill();
  }
  // plankton dots drifting
  for (let i = 0; i < 18; i++) {
    const k = (tt * 0.2 + rnd(i, 1)) % 1;
    disc(x, W * (0.03 + 0.94 * rnd(i, 2)) + Math.sin(k * 6 + i) * W * 0.02, H * 0.9 - k * H * 0.5, dot(S), 'rgba(200,235,255,' + ((1 - k) * 0.7).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
