/* Peri (around) — a ~7s story scene: a lone flower stands in a meadow; a bee buzzes in and loops round and round it, leaving a ring of separate pollen dots that closes into a circle, then lands on the bloom; then three pictograms (Periscope, Perimeter, Perigee) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    line(x, [-R * 0.3, -R * 0.36, R * 0.05, -R * 0.36, R * 0.05, R * 0.36, R * 0.35, R * 0.36], 'rgb(150,200,190)', Math.max(2, R * 0.14));
    disc(x, -R * 0.3, -R * 0.36, R * 0.08, 'rgb(250,220,120)');
  } else if (kind === 1) {
    x.strokeStyle = 'rgb(120,230,200)';
    x.lineWidth = Math.max(1.6, R * 0.07);
    x.setLineDash([R * 0.12, R * 0.08]);
    x.strokeRect(-R * 0.4, -R * 0.32, R * 0.8, R * 0.64);
    x.setLineDash([]);
    disc(x, 0, 0, R * 0.1, 'rgb(250,200,90)');
  } else {
    disc(x, -R * 0.12, 0, R * 0.2, 'rgb(90,160,240)');
    x.strokeStyle = 'rgb(200,210,225)';
    x.lineWidth = Math.max(1, R * 0.04);
    x.beginPath();
    x.ellipse(R * 0.08, 0, R * 0.42, R * 0.28, 0, 0, TAU);
    x.stroke();
    disc(x, -R * 0.32, 0, R * 0.08, 'rgb(230,230,240)');
  }
}

const LABELS = ['Periscope', 'Perimeter', 'Perigee'];

export const peri: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,36,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(50,110,70)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const fx = W * 0.5;
  const fy = H * 0.64;
  line(x, [fx, H * 0.88, fx, fy], 'rgb(70,150,80)', Math.max(2, H * 0.025));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    disc(x, fx + Math.cos(a) * H * 0.05, fy + Math.sin(a) * H * 0.05, H * 0.04, 'rgb(240,120,170)');
  }
  disc(x, fx, fy, H * 0.035, 'rgb(250,210,80)');
  const rx = W * 0.2;
  const ry = H * 0.14;
  // angle: enter from the right, then two loops, then land
  const loop = smooth((tt - 1.0) / 3.0);
  const ang = loop * TAU * 2;
  const ring = Math.min(1, Math.max(0, (tt - 1.0) / 1.6));
  for (let i = 0; i < 36; i++) {
    if (i / 36 > ring) break;
    const a = (i / 36) * TAU;
    disc(x, fx + Math.cos(a) * rx, fy + Math.sin(a) * ry, dot(S), 'rgba(250,220,110,0.85)');
  }
  let bx: number;
  let by: number;
  if (tt < 1.0) {
    bx = lerp(W * 1.05, fx + rx, smooth(tt / 1.0));
    by = fy + Math.sin(tt * 10) * H * 0.02;
  } else if (tt < 4.0) {
    bx = fx + Math.cos(ang) * rx;
    by = fy + Math.sin(ang) * ry;
  } else {
    const k = smooth((tt - 4.0) / 0.4);
    bx = lerp(fx + rx, fx, k);
    by = lerp(fy, fy - H * 0.07, k);
  }
  const wing = 0.5 + 0.5 * Math.sin(tt * 40);
  ell(x, bx - W * 0.008, by - H * 0.04, W * 0.016, H * (0.02 + 0.015 * wing), 'rgba(220,240,255,0.8)');
  ell(x, bx, by, W * 0.026, H * 0.035, 'rgb(250,200,40)');
  x.fillStyle = 'rgb(30,30,30)';
  x.fillRect(bx - W * 0.005, by - H * 0.035, W * 0.01, H * 0.07);

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
