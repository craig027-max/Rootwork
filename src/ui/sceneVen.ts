/* Ven (come) — a ~7s story scene: a single spark glows in a dark wood; it catches into a cozy campfire, and one by one little rabbits hop in from both sides to gather around its warmth while sparks rise as separate dots; then three pictograms (Convene, Intervene, Prevent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    disc(x, 0, 0, R * 0.14, 'rgb(250,200,90)');
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      disc(x, Math.cos(a) * R * 0.28, Math.sin(a) * R * 0.28, R * 0.08, 'rgb(140,200,250)');
    }
  } else if (kind === 1) {
    disc(x, -R * 0.24, R * 0.04, R * 0.1, 'rgb(240,120,110)');
    disc(x, R * 0.24, R * 0.04, R * 0.1, 'rgb(240,120,110)');
    x.fillStyle = 'rgb(240,200,160)';
    x.fillRect(-R * 0.05, -R * 0.3, R * 0.1, R * 0.56);
  } else {
    x.strokeStyle = 'rgb(240,90,80)';
    x.lineWidth = Math.max(2, R * 0.08);
    x.beginPath();
    x.arc(0, 0, R * 0.3, 0, TAU);
    x.stroke();
    line(x, [-R * 0.21, -R * 0.21, R * 0.21, R * 0.21], 'rgb(240,90,80)', Math.max(2, R * 0.08));
  }
}

const LABELS = ['Convene', 'Intervene', 'Prevent'];

function bunny(x: CanvasRenderingContext2D, bx: number, by: number, s: number, dir: number): void {
  const c = 'rgb(220,215,230)';
  ell(x, bx, by, s * 0.8, s * 0.6, c);
  disc(x, bx + dir * s * 0.7, by - s * 0.45, s * 0.38, c);
  ell(x, bx + dir * s * 0.55, by - s * 1.1, s * 0.12, s * 0.42, c);
  ell(x, bx + dir * s * 0.85, by - s * 1.05, s * 0.12, s * 0.4, c);
  disc(x, bx + dir * s * 0.85, by - s * 0.5, Math.max(1, s * 0.08), 'rgb(30,30,40)');
  disc(x, bx - dir * s * 0.8, by - s * 0.1, s * 0.18, 'rgb(250,250,250)');
}

export const ven: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(12, 40, smooth((tt - 0.8) / 1.4))) + ',' + Math.round(lerp(16, 30, smooth((tt - 0.8) / 1.4))) + ',' + Math.round(lerp(30, 50, smooth((tt - 0.8) / 1.4))) + ')';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(40,60,40)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  const cx = W * 0.5;
  const fy = H * 0.84;
  const lit = smooth((tt - 0.8) / 0.8);
  // logs
  line(x, [cx - W * 0.06, fy, cx + W * 0.06, fy - H * 0.04], 'rgb(120,80,50)', Math.max(3, H * 0.04));
  line(x, [cx + W * 0.06, fy, cx - W * 0.06, fy - H * 0.04], 'rgb(120,80,50)', Math.max(3, H * 0.04));
  if (lit <= 0) disc(x, cx, fy - H * 0.05, H * 0.02 * (0.7 + 0.3 * Math.sin(tt * 12)), 'rgb(255,200,90)');
  else {
    const fl = 1 + 0.08 * Math.sin(tt * 14);
    for (const [c, k] of [['rgb(240,90,40)', 1], ['rgb(250,170,50)', 0.65], ['rgb(255,235,140)', 0.35]] as const) {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(cx - W * 0.05 * k * lit, fy - H * 0.03);
      x.quadraticCurveTo(cx, fy - H * 0.4 * k * lit * fl, cx + W * 0.05 * k * lit, fy - H * 0.03);
      x.closePath();
      x.fill();
    }
  }
  // rabbits hop in one by one from both sides
  const s = H * 0.09;
  const spots = [[-1, 0.3, 1.4], [1, 0.7, 1.9], [-1, 0.2, 2.4], [1, 0.8, 2.9]] as const;
  for (const [side, tx, t0] of spots) {
    const k = smooth((tt - t0) / 0.7);
    if (k <= 0) continue;
    const bx = lerp(side < 0 ? -W * 0.05 : W * 1.05, W * tx, k);
    const hop = k < 1 ? Math.abs(Math.sin(k * Math.PI * 3)) * H * 0.08 : 0;
    bunny(x, bx, H * 0.78 - hop, s, -side);
  }
  // rising sparks as separate dots
  if (lit > 0 && tt < 4.6) {
    for (let i = 0; i < 16; i++) {
      const k = (tt * 0.7 + rnd(i, 1)) % 1;
      disc(x, cx + (rnd(i, 2) - 0.5) * W * 0.16 + Math.sin(k * 8 + i) * W * 0.015, fy - H * 0.15 - k * H * 0.4, dot(S), 'rgba(255,190,90,' + ((1 - k) * lit).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
