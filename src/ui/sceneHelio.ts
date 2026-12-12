/* Helio (sun) — a ~7s story scene: in a dark field three sunflowers droop asleep; a glow lifts over the hills, separate light dots stream across, and the flowers raise their heads and turn their faces to follow it; then three pictograms (Heliocentric, Helium, Heliotrope) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function flower(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, look: number): void {
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    ell(x, cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05, r * 0.5, r * 0.5, 'rgb(250,200,40)');
  }
  disc(x, cx, cy, r, 'rgb(120,70,30)');
  disc(x, cx + look * r * 0.35, cy - r * 0.1, r * 0.4, 'rgb(150,95,45)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgba(200,210,240,0.8)';
    x.lineWidth = Math.max(1, R * 0.05);
    x.beginPath();
    x.ellipse(0, 0, R * 0.34, R * 0.2, 0, 0, TAU);
    x.stroke();
    disc(x, 0, 0, R * 0.14, 'rgb(255,200,60)');
    disc(x, R * 0.34, 0, R * 0.06, 'rgb(90,170,240)');
  } else if (kind === 1) {
    ell(x, 0, -R * 0.1, R * 0.2, R * 0.25, 'rgb(240,110,160)');
    line(x, [0, R * 0.15, -R * 0.05, R * 0.25, R * 0.04, R * 0.38], 'rgb(220,220,230)', Math.max(1, R * 0.04));
  } else {
    line(x, [0, R * 0.38, R * 0.02, 0], 'rgb(90,170,80)', Math.max(2, R * 0.08));
    flower(x, -R * 0.02, -R * 0.02, R * 0.1, -1);
    disc(x, -R * 0.3, -R * 0.28, R * 0.08, 'rgb(255,200,60)');
  }
}

const LABELS = ['Heliocentric', 'Helium', 'Heliotrope'];

export const helio: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;

  const rise = smooth((tt - 0.6) / 2.4);
  x.fillStyle = 'rgb(' + Math.round(lerp(14, 110, 0.8 * rise)) + ',' + Math.round(lerp(18, 170, 0.8 * rise)) + ',' + Math.round(lerp(40, 230, 0.8 * rise)) + ')';
  x.fillRect(0, 0, W, H);
  const sx = W * 0.1;
  const sy = lerp(H * 1.0, H * 0.52, rise);
  disc(x, sx, sy, H * 0.16, 'rgba(255,200,80,0.25)');
  disc(x, sx, sy, H * 0.11, 'rgb(255,205,70)');
  ell(x, W * 0.25, H * 0.98, W * 0.4, H * 0.3, 'rgb(40,90,50)');
  ell(x, W * 0.8, H * 1.0, W * 0.45, H * 0.32, 'rgb(50,110,60)');
  // flowers lift and turn to face the glow
  for (let i = 0; i < 3; i++) {
    const fx = W * (0.42 + i * 0.2);
    const lift = smooth((tt - 1.4 - i * 0.3) / 1.0);
    const hx = fx + lerp(W * 0.04, -W * 0.02, lift);
    const hy = lerp(H * 0.74, H * 0.5, lift);
    line(x, [fx, H * 0.95, fx, H * 0.7, hx, hy], 'rgb(80,160,70)', Math.max(2, H * 0.03));
    ell(x, fx - W * 0.025, H * 0.78, W * 0.025, H * 0.03, 'rgb(80,160,70)');
    flower(x, hx, hy, H * 0.07, -lift);
  }
  // separate light dots stream from the glow to the flowers
  if (tt > 1.2 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.2) * 0.8 + rnd(i, 1)) % 1;
      const tx = W * (0.42 + (i % 3) * 0.2);
      const ty = H * (0.42 + 0.2 * rnd(i, 2));
      disc(x, lerp(sx + W * 0.06, tx, k), lerp(sy, ty, k) + Math.sin(k * 7 + i) * H * 0.03, dot(S), 'rgba(255,230,140,' + (0.9 * (1 - k * 0.6)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
