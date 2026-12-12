/* Theo (divine) — a ~7s story scene: an old stone temple with tall columns stands on a hilltop under heavy grey clouds; the clouds slowly part, a warm golden glow pours down onto the temple and separate twinkling star dots appear in the opened sky; then three pictograms (Theology, Atheist, Monotheism) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(120,170,240)';
    x.fillRect(-R * 0.36, -R * 0.26, R * 0.34, R * 0.56);
    x.fillStyle = 'rgb(240,140,120)';
    x.fillRect(R * 0.02, -R * 0.26, R * 0.34, R * 0.56);
    disc(x, 0, -R * 0.36, R * 0.08, 'rgb(250,220,120)');
  } else if (kind === 1) {
    disc(x, -R * 0.06, -R * 0.12, R * 0.2, 'rgb(230,225,210)');
    x.fillStyle = 'rgb(230,225,210)';
    x.fillRect(-R * 0.16, R * 0.04, R * 0.2, R * 0.14);
    line(x, [R * 0.12, R * 0.12, R * 0.34, R * 0.34], 'rgb(200,150,90)', Math.max(1.6, R * 0.08));
    disc(x, R * 0.1, R * 0.1, R * 0.09, 'rgb(200,210,230)');
  } else {
    disc(x, 0, 0, R * 0.14, 'rgb(250,220,120)');
    x.strokeStyle = 'rgba(250,220,120,0.6)';
    x.lineWidth = Math.max(1.2, R * 0.05);
    x.beginPath();
    x.arc(0, 0, R * 0.32, 0, TAU);
    x.stroke();
  }
}

const LABELS = ['Theology', 'Atheist', 'Monotheism'];

export const theo: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,26,44)';
  x.fillRect(0, 0, W, H);

  const part = smooth((tt - 0.8) / 2.0);
  // stars appear in the opening sky
  for (let i = 0; i < 26; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 3 + i * 1.9);
    const sx = W * (0.25 + 0.5 * rnd(i, 1));
    const sy = H * (0.38 + 0.2 * rnd(i, 2));
    disc(x, sx, sy, dot(S), 'rgba(255,250,220,' + (part * tw).toFixed(3) + ')');
  }
  // golden glow
  if (part > 0) {
    x.fillStyle = 'rgba(250,210,120,' + (0.22 * part).toFixed(3) + ')';
    x.beginPath();
    x.moveTo(W * 0.42, H * 0.36);
    x.lineTo(W * 0.58, H * 0.36);
    x.lineTo(W * 0.7, H * 0.86);
    x.lineTo(W * 0.3, H * 0.86);
    x.closePath();
    x.fill();
  }
  // hill and temple
  ell(x, W * 0.5, H * 1.02, W * 0.5, H * 0.18, 'rgb(70,110,70)');
  const tx = W * 0.5;
  const ty = H * 0.86;
  const stone = 'rgb(' + Math.round(lerp(150, 235, part)) + ',' + Math.round(lerp(150, 220, part)) + ',' + Math.round(lerp(160, 180, part)) + ')';
  x.fillStyle = stone;
  x.fillRect(tx - W * 0.14, ty - H * 0.03, W * 0.28, H * 0.03);
  for (let i = 0; i < 5; i++) x.fillRect(tx - W * 0.12 + i * W * 0.058, ty - H * 0.22, W * 0.022, H * 0.19);
  x.fillRect(tx - W * 0.14, ty - H * 0.25, W * 0.28, H * 0.03);
  x.beginPath();
  x.moveTo(tx - W * 0.15, ty - H * 0.25);
  x.lineTo(tx, ty - H * 0.36);
  x.lineTo(tx + W * 0.15, ty - H * 0.25);
  x.closePath();
  x.fill();
  // the clouds slide apart
  const cl = 'rgb(110,115,135)';
  for (const s of [-1, 1]) {
    const cx = W * 0.5 + s * (W * 0.15 + part * W * 0.32);
    ell(x, cx, H * 0.44, W * 0.2, H * 0.08, cl);
    ell(x, cx + s * W * 0.08, H * 0.48, W * 0.14, H * 0.07, cl);
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
