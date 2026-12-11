/* Capr (goat) — a ~7s story scene: a jagged cliff of ledges looms in the dark, then a horned,
   bearded climber springs from ledge to ledge to the top, knocking loose separate pebbles; then
   three pictograms (caprine, Capricorn, capricious) snap together. No words unless opts.reveal;
   reduced motion is one calm frame. */

import { TAU, disc, glow, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));

function beast(x: CanvasRenderingContext2D, px: number, py: number, s: number, c: string, step: number, headDx: number, headDy: number, headR: number): void {
  x.fillStyle = c;
  for (const [lx, ph] of [[-0.3, 0], [-0.15, Math.PI], [0.18, Math.PI], [0.32, 0]] as const) {
    const sw = Math.sin(step + ph) * s * 0.08;
    x.fillRect(px + lx * s + sw - s * 0.045, py - s * 0.28, s * 0.09, s * 0.28);
  }
  x.beginPath();
  x.ellipse(px, py - s * 0.38, s * 0.42, s * 0.18, 0, 0, TAU);
  x.fill();
  disc(x, px + headDx * s, py + headDy * s, headR * s, c);
}

function starDot(x: CanvasRenderingContext2D, px: number, py: number, r: number): void {
  disc(x, px, py, r, 'rgb(255,230,140)');
}

function horns(x: CanvasRenderingContext2D, px: number, py: number, r: number): void {
  x.strokeStyle = 'rgb(220,200,160)';
  x.lineWidth = Math.max(2, r * 0.25);
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(px - r * 0.2, py - r * 0.6);
  x.quadraticCurveTo(px - r * 0.6, py - r * 1.5, px - r * 1.1, py - r * 0.9);
  x.stroke();
  x.lineCap = 'butt';
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, R * 0.1, R * 0.35, 'rgb(230,225,215)');
    horns(x, R * 0.05, R * 0.05, R * 0.35);
    x.save();
    x.scale(-1, 1);
    horns(x, R * 0.05, R * 0.05, R * 0.35);
    x.restore();
    x.fillStyle = 'rgb(200,195,185)';
    x.beginPath();
    x.moveTo(-R * 0.1, R * 0.4);
    x.lineTo(R * 0.1, R * 0.4);
    x.lineTo(0, R * 0.65);
    x.fill();
    disc(x, -R * 0.14, 0, R * 0.05, 'rgb(30,30,40)');
    disc(x, R * 0.14, 0, R * 0.05, 'rgb(30,30,40)');
  } else if (kind === 1) {
    const pts: [number, number][] = [[-0.5, -0.3], [-0.2, -0.1], [0.1, 0.25], [0.45, 0.1], [0.3, -0.35]];
    x.strokeStyle = 'rgba(255,230,140,0.6)';
    x.lineWidth = R * 0.04;
    x.beginPath();
    pts.forEach(([a, b], k) => (k === 0 ? x.moveTo(a * R, b * R) : x.lineTo(a * R, b * R)));
    x.stroke();
    for (const [a, b] of pts) starDot(x, a * R, b * R, R * 0.08);
  } else {
    x.strokeStyle = 'rgb(140,200,250)';
    x.lineWidth = R * 0.1;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-R * 0.55, R * 0.3);
    x.lineTo(-R * 0.25, -R * 0.3);
    x.lineTo(0, R * 0.2);
    x.lineTo(R * 0.2, -R * 0.1);
    x.lineTo(R * 0.5, R * 0.35);
    x.stroke();
    x.lineCap = 'butt';
  }
}

const LABELS = ['Caprine', 'Capricorn', 'Capricious'];
const LEDGES: [number, number][] = [[0.18, 0.9], [0.36, 0.74], [0.52, 0.6], [0.7, 0.5]];

export const capr: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,14,20)';
  x.fillRect(0, 0, W, H);
  const a = smooth(tt / 0.6);
  x.fillStyle = 'rgba(80,75,85,' + a.toFixed(3) + ')';
  x.beginPath();
  x.moveTo(W * 0.05, H);
  for (const [lx, ly] of LEDGES) {
    x.lineTo(W * (lx - 0.06), H * ly);
    x.lineTo(W * (lx + 0.08), H * ly);
  }
  x.lineTo(W * 0.95, H * 0.5);
  x.lineTo(W * 0.95, H);
  x.fill();
  // hops from ledge to ledge
  const prog = Math.max(0, Math.min(LEDGES.length - 1, (tt - 0.9) / 0.6));
  const i0 = Math.floor(prog);
  const f = prog - i0;
  const p = LEDGES[i0] ?? [0.18, 0.9];
  const q = LEDGES[Math.min(LEDGES.length - 1, i0 + 1)] ?? p;
  const gx = W * lerp(p[0], q[0], smooth(f));
  const gy2 = H * lerp(p[1], q[1], f) - Math.sin(f * Math.PI) * H * 0.15;
  const s = H * 0.4;
  if (tt > 0.6) {
    beast(x, gx, gy2, s, 'rgb(230,225,215)', 0, 0, 0, 0);
    disc(x, gx + s * 0.42, gy2 - s * 0.55, s * 0.14, 'rgb(230,225,215)');
    horns(x, gx + s * 0.4, gy2 - s * 0.55, s * 0.14);
    x.fillStyle = 'rgb(200,195,185)';
    x.beginPath();
    x.moveTo(gx + s * 0.38, gy2 - s * 0.45);
    x.lineTo(gx + s * 0.5, gy2 - s * 0.45);
    x.lineTo(gx + s * 0.44, gy2 - s * 0.3);
    x.fill();
  }
  // pebbles knocked loose: separate dots tumbling down
  for (let i = 0; i < 16; i++) {
    const st = 1.0 + i * 0.15;
    const u = (tt - st) / 0.9;
    if (u < 0 || u > 1) continue;
    const L = LEDGES[Math.min(LEDGES.length - 1, Math.floor((st - 0.9) / 0.6))] ?? [0.5, 0.6];
    disc(x, W * L[0] + (rnd(i, 1) - 0.5) * W * 0.08 - u * 10, H * L[1] + u * u * H * 0.5 + rnd(i, 2) * 4, dot(S), 'rgba(170,160,150,' + (1 - u * 0.6).toFixed(3) + ')');
  }
  const top = smooth((tt - 3.0) / 0.4);
  if (top > 0.01) glow(x, W * 0.7, H * 0.4, H * 0.25, '255,230,140', 0.4 * top);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
