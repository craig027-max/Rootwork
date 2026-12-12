/* Gyn (woman) — a ~7s story scene: a quiet honeycomb hive hums in the dusk with one glow at its door; worker bees zip about as separate dots, then the queen bee steps out wearing a tiny crown and all the bees swirl in to gather around her; then three pictograms (Gynecology, Gynarchy, Androgynous) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function bee(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, flap: number): void {
  ell(x, cx - r * 0.2, cy - r * 0.8, r * 0.6, r * (0.35 + 0.2 * flap), 'rgba(230,240,255,0.7)');
  ell(x, cx, cy, r * 1.1, r * 0.75, 'rgb(250,200,50)');
  x.fillStyle = 'rgb(40,30,30)';
  x.fillRect(cx - r * 0.3, cy - r * 0.7, r * 0.22, r * 1.4);
  x.fillRect(cx + r * 0.2, cy - r * 0.65, r * 0.22, r * 1.3);
  disc(x, cx + r * 1.1, cy - r * 0.1, r * 0.45, 'rgb(40,30,30)');
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.5, R * 0.06);
    x.beginPath();
    x.arc(0, -R * 0.08, R * 0.2, 0, Math.PI);
    x.stroke();
    line(x, [0, R * 0.12, R * 0.08, R * 0.26], 'rgb(200,210,230)', Math.max(1.5, R * 0.06));
    disc(x, R * 0.1, R * 0.28, R * 0.07, 'rgb(140,200,250)');
  } else if (kind === 1) {
    disc(x, 0, -R * 0.06, R * 0.11, 'rgb(240,200,160)');
    x.fillStyle = 'rgb(220,110,170)';
    x.beginPath();
    x.moveTo(0, R * 0.04);
    x.lineTo(R * 0.18, R * 0.34);
    x.lineTo(-R * 0.18, R * 0.34);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(250,200,50)';
    x.fillRect(-R * 0.1, -R * 0.26, R * 0.2, R * 0.08);
  } else {
    x.fillStyle = 'rgb(240,140,180)';
    x.beginPath();
    x.arc(0, 0, R * 0.3, Math.PI / 2, Math.PI * 1.5);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(110,170,240)';
    x.beginPath();
    x.arc(0, 0, R * 0.3, -Math.PI / 2, Math.PI / 2);
    x.closePath();
    x.fill();
  }
}

const LABELS = ['Gynecology', 'Gynarchy', 'Androgynous'];

export const gyn: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(30,26,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,110,60)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  // hive
  const hx = W * 0.5;
  for (let i = 0; i < 4; i++) ell(x, hx, H * (0.58 + i * 0.07), W * (0.07 + 0.012 * (i === 0 || i === 3 ? 0 : 1)), H * 0.05, i % 2 ? 'rgb(220,160,60)' : 'rgb(240,180,70)');
  ell(x, hx, H * 0.72, W * 0.025, H * 0.03, 'rgb(60,40,30)');
  const queen = smooth((tt - 1.8) / 0.6);
  const gather = smooth((tt - 2.4) / 1.0);
  const qx = hx;
  const qy = lerp(H * 0.72, H * 0.58, queen);
  // workers: scattered, then swirl in around the queen
  for (let i = 0; i < 6; i++) {
    const a = tt * (1.5 + rnd(i, 1)) + i;
    const fx = W * (0.15 + 0.7 * rnd(i, 2)) + Math.cos(a) * W * 0.05;
    const fy = H * (0.45 + 0.35 * rnd(i, 3)) + Math.sin(a * 1.3) * H * 0.05;
    const ga = (i / 6) * TAU + tt * 1.2;
    const gx = qx + Math.cos(ga) * W * 0.14;
    const gy = qy + Math.sin(ga) * H * 0.16;
    bee(x, lerp(fx, gx, gather), lerp(fy, gy, gather), H * 0.04, Math.abs(Math.sin(tt * 30 + i)));
  }
  if (queen > 0) {
    bee(x, qx, qy, H * 0.07 * queen, Math.abs(Math.sin(tt * 20)));
    x.fillStyle = 'rgb(250,210,60)';
    x.fillRect(qx + H * 0.03, qy - H * 0.07, H * 0.04 * queen, H * 0.02 * queen);
  }
  if (tt < 1.0) disc(x, hx, H * 0.72, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate pollen dots
  if (tt > 0.6 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 0.6) * 0.8 + rnd(i, 4)) % 1;
      disc(x, W * (0.1 + 0.8 * rnd(i, 5)) + Math.sin(k * 8 + i) * W * 0.02, H * (0.82 - 0.36 * k), dot(S), 'rgba(255,220,90,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
