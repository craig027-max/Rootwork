/* Vert (turn) — a ~7s story scene: at dawn a sunflower faces the dark side of the field; the sun rises on the other side, and the big flower head slowly turns all the way round to face it while separate pollen dots drift up; then three pictograms (Convert, Reverse, Vertigo) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(140,200,250)';
    x.fillRect(-R * 0.36, -R * 0.12, R * 0.22, R * 0.22);
    disc(x, R * 0.25, 0, R * 0.12, 'rgb(250,200,90)');
    line(x, [-R * 0.08, 0, R * 0.06, 0], 'rgb(240,240,250)', Math.max(1.5, R * 0.06));
    line(x, [R * 0.0, -R * 0.07, R * 0.07, 0, R * 0.0, R * 0.07], 'rgb(240,240,250)', Math.max(1.5, R * 0.06));
  } else if (kind === 1) {
    line(x, [-R * 0.22, R * 0.28, -R * 0.22, -R * 0.08], 'rgb(250,150,110)', Math.max(2, R * 0.09));
    x.strokeStyle = 'rgb(250,150,110)';
    x.beginPath();
    x.arc(0, -R * 0.08, R * 0.22, Math.PI, 0);
    x.stroke();
    line(x, [R * 0.22, -R * 0.08, R * 0.22, R * 0.16], 'rgb(250,150,110)', Math.max(2, R * 0.09));
    line(x, [R * 0.1, R * 0.06, R * 0.22, R * 0.2, R * 0.34, R * 0.06], 'rgb(250,150,110)', Math.max(2, R * 0.09));
  } else {
    const pts: number[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = i * 0.45;
      const r = R * 0.02 + i * R * 0.008;
      pts.push(Math.cos(a) * r, Math.sin(a) * r);
    }
    line(x, pts, 'rgb(190,150,240)', Math.max(1.5, R * 0.06));
  }
}

const LABELS = ['Convert', 'Reverse', 'Vertigo'];

export const vert: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(' + Math.round(lerp(20, 40, smooth((tt - 0.6) / 2.4))) + ',' + Math.round(lerp(24, 50, smooth((tt - 0.6) / 2.4))) + ',' + Math.round(lerp(48, 90, smooth((tt - 0.6) / 2.4))) + ')';
  x.fillRect(0, 0, W, H);

  const rise = smooth((tt - 0.6) / 2.2);
  // sun rises at the left edge
  const sx = W * 0.08;
  const sy = lerp(H * 1.0, H * 0.62, rise);
  disc(x, sx, sy, H * 0.12, 'rgb(250,200,80)');
  x.fillStyle = 'rgb(60,110,60)';
  x.fillRect(0, H * 0.8, W, H * 0.2);
  // stem and leaves
  const fx = W * 0.62;
  const fy = H * 0.5;
  line(x, [fx, H * 0.82, fx, fy], 'rgb(90,170,80)', Math.max(3, H * 0.04));
  ell(x, fx - W * 0.03, H * 0.68, W * 0.03, H * 0.035, 'rgb(90,170,80)');
  ell(x, fx + W * 0.03, H * 0.62, W * 0.03, H * 0.035, 'rgb(90,170,80)');
  // head turns: face direction goes from +1 (away, right) to -1 (toward sun, left)
  const turn = smooth((tt - 1.6) / 2.0);
  const dir = Math.cos(Math.PI * turn);
  const hr = H * 0.15;
  const sq = Math.max(0.25, Math.abs(dir));
  x.fillStyle = 'rgb(250,200,50)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ell(x, fx + Math.cos(a) * hr * 1.05 * sq, fy + Math.sin(a) * hr * 1.05, hr * 0.32 * sq, hr * 0.32, 'rgb(250,200,50)');
  }
  ell(x, fx + dir * hr * 0.12, fy, hr * 0.72 * sq, hr * 0.72, dir > 0 ? 'rgb(120,150,70)' : 'rgb(110,70,40)');
  if (dir < 0.3) for (let i = 0; i < 6; i++) disc(x, fx + dir * hr * 0.12 + (rnd(i, 3) - 0.5) * hr * 0.8 * sq, fy + (rnd(i, 4) - 0.5) * hr * 0.8, H * 0.02, 'rgb(70,40,20)');
  // separate pollen dots drifting up once it starts turning
  if (tt > 1.2 && tt < 4.4) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.2) * 0.6 + rnd(i, 1)) % 1;
      disc(x, fx + (rnd(i, 2) - 0.5) * W * 0.3 + Math.sin(k * 6 + i) * W * 0.01, fy + H * 0.1 - k * H * 0.3, dot(S), 'rgba(255,240,150,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
