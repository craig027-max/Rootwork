/* Alt (high) — a ~7s story scene: a tall tree with one bright leaf right at its tip; a giraffe walks in, tries, then lifts its long neck higher and higher until it nibbles the topmost leaf while separate leaf-bit dots flutter down; then three pictograms (Altitude, Alto, Altimeter) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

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
    x.fillStyle = 'rgb(200,210,230)';
    x.beginPath();
    x.moveTo(-R * 0.45, R * 0.35);
    x.lineTo(-R * 0.05, -R * 0.4);
    x.lineTo(R * 0.45, R * 0.35);
    x.closePath();
    x.fill();
    x.fillStyle = 'rgb(255,255,255)';
    x.beginPath();
    x.moveTo(-R * 0.17, -R * 0.18);
    x.lineTo(-R * 0.05, -R * 0.4);
    x.lineTo(R * 0.07, -R * 0.18);
    x.closePath();
    x.fill();
  } else if (kind === 1) {
    disc(x, -R * 0.12, R * 0.22, R * 0.14, 'rgb(250,200,90)');
    line(x, [R * 0.02, R * 0.22, R * 0.02, -R * 0.38, R * 0.26, -R * 0.24], 'rgb(250,200,90)', Math.max(1.6, R * 0.07));
  } else {
    x.strokeStyle = 'rgb(200,210,230)';
    x.lineWidth = Math.max(1.6, R * 0.07);
    x.beginPath();
    x.arc(0, R * 0.08, R * 0.38, Math.PI, 0);
    x.stroke();
    line(x, [0, R * 0.08, R * 0.24, -R * 0.18], 'rgb(240,110,90)', Math.max(1.6, R * 0.07));
  }
}

const LABELS = ['Altitude', 'Alto', 'Altimeter'];

export const alt: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,34,48)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(70,130,70)';
  x.fillRect(0, H * 0.9, W, H * 0.1);
  // the tall tree, leaf at the top
  const tx = W * 0.66;
  x.fillStyle = 'rgb(120,85,55)';
  x.fillRect(tx - W * 0.015, H * 0.42, W * 0.03, H * 0.48);
  ell(x, tx, H * 0.48, W * 0.08, H * 0.09, 'rgb(60,140,70)');
  const eaten = tt > 3.4;
  if (!eaten) ell(x, tx - W * 0.05, H * 0.4, W * 0.02, H * 0.04, 'rgb(150,230,90)');
  // the giraffe walks in, then lifts its neck
  const gx = lerp(W * 0.15, W * 0.5, smooth((tt - 0.4) / 1.2));
  const lift = smooth((tt - 2.0) / 1.2);
  const bodyY = H * 0.72;
  const col = 'rgb(240,190,90)';
  ell(x, gx, bodyY, W * 0.06, H * 0.08, col);
  for (const s of [-1, 1]) line(x, [gx + s * W * 0.035, bodyY, gx + s * W * 0.035, H * 0.9], col, Math.max(2, H * 0.03));
  const hx = lerp(gx + W * 0.06, tx - W * 0.06, lift);
  const hy = lerp(H * 0.6, H * 0.42, lift);
  line(x, [gx + W * 0.04, bodyY - H * 0.04, hx, hy], col, Math.max(3, H * 0.05));
  ell(x, hx + W * 0.012, hy, W * 0.024, H * 0.035, col);
  disc(x, hx + W * 0.008, hy - H * 0.02, H * 0.01, 'rgb(30,25,20)');
  for (let i = 0; i < 4; i++) disc(x, gx + (rnd(i, 1) - 0.5) * W * 0.08, bodyY + (rnd(i, 2) - 0.5) * H * 0.1, H * 0.018, 'rgb(170,110,50)');
  for (let i = 0; i < 26; i++) {
    const k = tt - 3.4 - rnd(i, 3) * 0.5;
    if (k < 0 || k > 2) continue;
    disc(x, tx - W * 0.05 + (rnd(i, 4) - 0.5) * W * 0.1 + Math.sin(k * 4 + i) * W * 0.01, H * 0.42 + k * H * 0.24, dot(S), 'rgba(160,230,100,' + (1 - k / 2).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
