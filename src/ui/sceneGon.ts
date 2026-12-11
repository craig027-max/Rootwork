/* Gon (angle) — a ~7s story scene: a bright ball shoots through a dark room and caroms off
   the walls; at every bounce a glowing corner and a little arc mark the angle, spitting a few
   separate sparks, until its trail closes into a many-cornered shape, then three pictograms
   (polygon, pentagon, hexagon) snap together. No words unless opts.reveal. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

function ngon(x: CanvasRenderingContext2D, px: number, py: number, r: number, n: number, rot: number): void {
  x.beginPath();
  for (let k = 0; k < n; k++) {
    const a = rot + (k / n) * TAU;
    if (k === 0) x.moveTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
    else x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
  }
  x.closePath();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  x.fillStyle = kind === 0 ? 'rgb(255,120,160)' : kind === 1 ? 'rgb(255,170,200)' : 'rgb(240,110,150)';
  if (kind === 0) {
    x.beginPath();
    x.moveTo(-R * 0.55, R * 0.1);
    x.lineTo(-R * 0.2, -R * 0.5);
    x.lineTo(R * 0.5, -R * 0.35);
    x.lineTo(R * 0.6, R * 0.3);
    x.lineTo(-R * 0.05, R * 0.5);
    x.lineTo(-R * 0.3, R * 0.2);
    x.closePath();
    x.fill();
  } else {
    ngon(x, 0, R * 0.04, R * 0.58, kind === 1 ? 5 : 6, kind === 1 ? -Math.PI / 2 : 0);
    x.fill();
  }
}

const LABELS = ['Polygon', 'Pentagon', 'Hexagon'];
// bounce points as fractions of the room; the path closes back to the start
const PTS: [number, number][] = [[0.2, 0.75], [0.42, 0.32], [0.78, 0.36], [0.86, 0.8], [0.55, 0.95], [0.2, 0.75]];

export const gon: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  const col = pal[0] ?? '244,114,182';
  x.fillStyle = 'rgb(18,8,16)';
  x.fillRect(0, 0, W, H);
  const P = PTS.map(([a, b]) => [W * a, H * b] as [number, number]);
  const legT = 0.5;
  const t0 = 0.4;
  const prog = Math.max(0, (tt - t0) / legT);
  const legs = P.length - 1;
  // trail of the finished legs
  x.strokeStyle = 'rgba(' + col + ',0.9)';
  x.lineWidth = Math.max(2, 3 * S);
  x.lineJoin = 'round';
  x.beginPath();
  const first = P[0] ?? [0, 0];
  x.moveTo(first[0], first[1]);
  let ball: [number, number] = first;
  for (let k = 0; k < legs; k++) {
    const a = P[k] ?? first;
    const b = P[k + 1] ?? first;
    const f = Math.min(1, Math.max(0, prog - k));
    if (f <= 0) break;
    ball = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
    x.lineTo(ball[0], ball[1]);
  }
  x.stroke();
  const closed = smooth((tt - (t0 + legs * legT)) / 0.4);
  if (closed > 0.01) {
    x.fillStyle = 'rgba(' + col + ',' + (0.25 * closed).toFixed(3) + ')';
    x.beginPath();
    P.forEach(([px, py], k) => (k === 0 ? x.moveTo(px, py) : x.lineTo(px, py)));
    x.fill();
  }
  // corners: a glowing point, an angle arc, and a puff of sparks at the bounce
  for (let k = 1; k <= legs; k++) {
    const at = t0 + k * legT;
    const u = tt - at;
    if (u < 0) continue;
    const c = P[k] ?? first;
    const prev = P[k - 1] ?? first;
    const next = P[k + 1] ?? P[1] ?? first;
    disc(x, c[0], c[1], Math.min(3, Math.max(2.4, 2.4 * S)), 'rgb(255,230,240)');
    const a1 = Math.atan2(prev[1] - c[1], prev[0] - c[0]);
    const a2 = Math.atan2(next[1] - c[1], next[0] - c[0]);
    x.strokeStyle = 'rgba(255,214,90,0.9)';
    x.lineWidth = Math.max(1.2, 1.6 * S);
    x.beginPath();
    let d = a2 - a1;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    x.arc(c[0], c[1], 9 * S, a1, a1 + d * Math.min(1, u * 4), d < 0);
    x.stroke();
    if (u < 0.6) {
      glow(x, c[0], c[1], 12 * S, '255,230,240', 0.6 * (1 - u / 0.6));
      for (let j = 0; j < 4; j++) {
        const a = rnd(k * 5 + j, 1) * TAU;
        disc(x, c[0] + Math.cos(a) * u * 30 * S, c[1] + Math.sin(a) * u * 30 * S, 1.5 * S, 'rgba(255,230,180,' + (1 - u / 0.6).toFixed(3) + ')');
      }
    }
  }
  if (prog < legs) {
    glow(x, ball[0], ball[1], 10 * S, col, 0.7);
    disc(x, ball[0], ball[1], 2.8 * S, 'rgb(255,255,255)');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
