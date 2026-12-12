/* Civ (citizen) — a ~7s story scene: a grey little park full of scattered litter; neighbours walk in from both sides, pick the litter up into a bin, and the park blooms with flowers and a sparkle of separate dots; then three pictograms (Civic, Civil, Civilization) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function person(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, c: string, bend: number): void {
  x.fillStyle = c;
  x.fillRect(cx - s * 0.3, cy - s * 1.6 + bend * s * 0.4, s * 0.6, s * 1.1);
  disc(x, cx + bend * s * 0.3, cy - s * 1.9 + bend * s * 0.6, s * 0.4, 'rgb(240,200,160)');
  line(x, [cx - s * 0.15, cy - s * 0.5, cx - s * 0.2, cy], 'rgb(60,70,100)', Math.max(2, s * 0.2));
  line(x, [cx + s * 0.15, cy - s * 0.5, cx + s * 0.2, cy], 'rgb(60,70,100)', Math.max(2, s * 0.2));
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.fillStyle = 'rgb(220,220,235)';
    x.beginPath();
    x.moveTo(-R * 0.36, -R * 0.12);
    x.lineTo(0, -R * 0.36);
    x.lineTo(R * 0.36, -R * 0.12);
    x.closePath();
    x.fill();
    for (let i = 0; i < 4; i++) x.fillRect(-R * 0.3 + i * R * 0.18, -R * 0.08, R * 0.08, R * 0.32);
    x.fillRect(-R * 0.36, R * 0.24, R * 0.72, R * 0.08);
  } else if (kind === 1) {
    ell(x, -R * 0.14, 0, R * 0.2, R * 0.12, 'rgb(240,200,160)');
    ell(x, R * 0.14, 0, R * 0.2, R * 0.12, 'rgb(200,150,110)');
    x.fillStyle = 'rgb(120,170,230)';
    x.fillRect(-R * 0.4, -R * 0.06, R * 0.1, R * 0.12);
    x.fillRect(R * 0.3, -R * 0.06, R * 0.1, R * 0.12);
  } else {
    x.fillStyle = 'rgb(230,190,110)';
    x.beginPath();
    x.moveTo(-R * 0.36, R * 0.3);
    x.lineTo(-R * 0.04, -R * 0.24);
    x.lineTo(R * 0.28, R * 0.3);
    x.closePath();
    x.fill();
    disc(x, R * 0.26, -R * 0.24, R * 0.09, 'rgb(255,200,60)');
  }
}

const LABELS = ['Civic', 'Civil', 'Civilization'];
const COLS = ['rgb(240,120,90)', 'rgb(110,170,240)', 'rgb(250,200,70)', 'rgb(150,110,220)'];

export const civ: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,30,40)';
  x.fillRect(0, 0, W, H);

  const bloom = smooth((tt - 2.8) / 1.0);
  x.fillStyle = 'rgb(' + Math.round(lerp(90, 80, bloom)) + ',' + Math.round(lerp(95, 165, bloom)) + ',' + Math.round(lerp(90, 80, bloom)) + ')';
  x.fillRect(0, H * 0.82, W, H * 0.18);
  // bin in the middle
  x.fillStyle = 'rgb(80,140,110)';
  x.fillRect(W * 0.47, H * 0.68, W * 0.06, H * 0.16);
  x.fillRect(W * 0.46, H * 0.66, W * 0.08, H * 0.03);
  // litter: scattered, then carried to the bin
  for (let i = 0; i < 6; i++) {
    const lx = W * (0.08 + 0.84 * rnd(i, 1));
    const k = smooth((tt - 1.4 - (i % 3) * 0.3) / 0.8);
    if (k >= 1) continue;
    x.fillStyle = 'rgb(200,200,190)';
    x.fillRect(lerp(lx, W * 0.5, k) - H * 0.02, lerp(H * 0.84, H * 0.66, k) - Math.sin(Math.PI * k) * H * 0.12, H * 0.04, H * 0.03);
  }
  // neighbours walk in and bend to help
  const walk = smooth((tt - 0.4) / 1.0);
  const bend = Math.max(0, Math.sin((tt - 1.4) * 4)) * (tt > 1.4 && tt < 2.8 ? 1 : 0);
  for (let i = 0; i < 4; i++) {
    const side = i < 2 ? -1 : 1;
    const hx = W * 0.5 + side * W * (0.14 + (i % 2) * 0.12);
    const sx = W * 0.5 + side * W * 0.62;
    person(x, lerp(sx, hx, walk), H * 0.84, H * 0.1, COLS[i] ?? 'rgb(240,120,90)', bend * (i % 2 ? 1 : 0.6));
  }
  // flowers bloom
  for (let i = 0; i < 7; i++) {
    const g = smooth((tt - 2.8 - i * 0.1) / 0.5);
    if (g <= 0) continue;
    const fx = W * (0.06 + i * 0.145);
    line(x, [fx, H * 0.92, fx, H * 0.92 - g * H * 0.08], 'rgb(70,150,70)', Math.max(1.5, H * 0.015));
    disc(x, fx, H * 0.84 - g * H * 0.02, H * 0.03 * g, COLS[i % 4] ?? 'rgb(240,120,90)');
  }
  // separate sparkle dots
  if (tt > 1.4 && tt < 4.2) {
    for (let i = 0; i < 14; i++) {
      const k = ((tt - 1.4) * 0.9 + rnd(i, 2)) % 1;
      disc(x, W * (0.1 + 0.8 * rnd(i, 3)), H * (0.8 - 0.35 * k), dot(S), 'rgba(255,240,170,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
