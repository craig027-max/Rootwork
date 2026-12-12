/* Card (heart) — a ~7s story scene: a kid stands still beside a calm, slow heart; the kid starts running in place faster and faster, the big heart pumps quicker with each beat sending out separate pulse dots along a zigzag beat line, then the kid stops, puffs, and the heart slows; then three pictograms (Cardiac, Cardiology, Cardiovascular) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function heart(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(cx, cy + s * 0.9);
  x.bezierCurveTo(cx - s * 1.4, cy, cx - s * 0.9, cy - s * 1.1, cx, cy - s * 0.4);
  x.bezierCurveTo(cx + s * 0.9, cy - s * 1.1, cx + s * 1.4, cy, cx, cy + s * 0.9);
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    heart(x, 0, 0, R * 0.34, 'rgb(230,60,80)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.4, R * 0.06);
    x.beginPath();
    x.arc(-R * 0.08, -R * 0.1, R * 0.2, 0, Math.PI);
    x.stroke();
    heart(x, R * 0.2, R * 0.2, R * 0.14, 'rgb(230,60,80)');
  } else {
    line(x, [-R * 0.42, 0, -R * 0.2, 0, -R * 0.1, -R * 0.3, R * 0.04, R * 0.3, R * 0.14, 0, R * 0.42, 0], 'rgb(120,230,150)', Math.max(1.6, R * 0.08));
  }
}

const LABELS = ['Cardiac', 'Cardiology', 'Cardiovascular'];

export const cardio: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,18,30)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,60,80)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const run = smooth((tt - 0.8) / 0.4) * (1 - smooth((tt - 3.0) / 0.4));
  const rate = 2 + run * 9;
  // kid running in place
  const kx = W * 0.2;
  const bob = Math.abs(Math.sin(tt * rate)) * H * 0.04 * run;
  x.fillStyle = 'rgb(250,160,70)';
  x.fillRect(kx - W * 0.02, H * 0.6 - bob, W * 0.04, H * 0.16);
  disc(x, kx, H * 0.54 - bob, H * 0.06, 'rgb(240,200,160)');
  const leg = Math.sin(tt * rate) * run;
  line(x, [kx, H * 0.76 - bob, kx - W * 0.02 + leg * W * 0.02, H * 0.88 - Math.max(0, leg) * H * 0.05], 'rgb(60,80,140)', Math.max(2, H * 0.025));
  line(x, [kx, H * 0.76 - bob, kx + W * 0.02 - leg * W * 0.02, H * 0.88 - Math.max(0, -leg) * H * 0.05], 'rgb(60,80,140)', Math.max(2, H * 0.025));
  // the heart pumps with the rate
  const hx = W * 0.5;
  const hy = H * 0.62;
  const phase = (tt * rate) / TAU;
  const p = Math.max(0, Math.sin(phase * TAU));
  heart(x, hx, hy, H * (0.13 + 0.03 * p), 'rgb(230,50,75)');
  // beat line with separate pulse dots
  const bx0 = W * 0.62;
  const bx1 = W * 0.96;
  for (let i = 0; i < 14; i++) {
    const u = i / 13;
    const lp = (u * 3 - phase) % 1;
    const spike = Math.abs((lp + 1) % 1 - 0.5) < 0.06 ? ((lp + 1) % 1 - 0.5) * -6 : 0;
    disc(x, lerp(bx0, bx1, u), hy + spike * H * 0.2, dot(S), 'rgba(120,230,150,' + (0.45 + 0.5 * Math.abs(spike)).toFixed(3) + ')');
  }
  // each beat throws a ring of separate pulse dots out from the heart
  const ring = (phase + 0.75) % 1;
  for (let i = 0; i < 9; i++) {
    const a = -2.6 + (i / 8) * 2.4 + rnd(i, 7) * 0.2;
    const d = H * (0.17 + 0.16 * ring + 0.03 * rnd(i, 3));
    disc(x, hx + Math.cos(a) * d * 1.3, hy + Math.sin(a) * d * 0.9 + H * 0.05, dot(S), 'rgba(255,150,170,' + (0.85 * (1 - ring)).toFixed(3) + ')');
  }
  if (tt > 3.2 && tt < 4.2) {
    for (let i = 0; i < 6; i++) {
      const k = (tt - 3.2 - i * 0.1) / 0.6;
      if (k < 0 || k > 1) continue;
      disc(x, kx + W * 0.04 + k * W * 0.05, H * 0.55 - k * H * 0.05, dot(S), 'rgba(220,230,250,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
