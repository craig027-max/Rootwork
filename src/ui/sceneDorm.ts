/* Dorm (sleep) — a ~7s story scene: a bear stands outside a cave as the sky turns from dusk to night; it yawns, curls up inside, its eyes close, and slow breath bubbles rise as separate dots while snow falls outside; then three pictograms (Dormitory, Dormant, Dormouse) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    x.fillStyle = 'rgb(160,120,90)';
    x.fillRect(-R * 0.42, -R * 0.06, R * 0.84, R * 0.12);
    x.fillRect(-R * 0.42, R * 0.24, R * 0.84, R * 0.12);
    x.fillRect(-R * 0.42, -R * 0.36, R * 0.06, R * 0.72);
    x.fillRect(R * 0.36, -R * 0.36, R * 0.06, R * 0.72);
    disc(x, -R * 0.22, -R * 0.14, R * 0.08, 'rgb(240,200,160)');
    disc(x, -R * 0.22, R * 0.16, R * 0.08, 'rgb(240,200,160)');
  } else if (kind === 1) {
    disc(x, 0, R * 0.12, R * 0.22, 'rgb(150,110,70)');
    line(x, [0, -R * 0.1, 0, -R * 0.34], 'rgb(120,200,120)', Math.max(1.4, R * 0.06));
    ell(x, R * 0.08, -R * 0.3, R * 0.08, R * 0.04, 'rgb(120,200,120)');
  } else {
    ell(x, 0, R * 0.08, R * 0.32, R * 0.2, 'rgb(190,170,150)');
    disc(x, -R * 0.24, -R * 0.12, R * 0.1, 'rgb(220,180,180)');
    line(x, [R * 0.3, R * 0.1, R * 0.42, -R * 0.2], 'rgb(190,170,150)', Math.max(1.4, R * 0.06));
  }
}

const LABELS = ['Dormitory', 'Dormant', 'Dormouse'];

export const dorm: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(14,16,30)';
  x.fillRect(0, 0, W, H);

  const dusk = 1 - smooth((tt - 0.4) / 2.0);
  if (dusk > 0) {
    x.fillStyle = 'rgba(200,110,80,' + (0.35 * dusk).toFixed(3) + ')';
    x.fillRect(0, 0, W, H);
  }
  x.fillStyle = 'rgb(225,230,240)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  // the cave
  ell(x, W * 0.6, H * 0.88, W * 0.24, H * 0.42, 'rgb(90,85,95)');
  ell(x, W * 0.6, H * 0.9, W * 0.15, H * 0.26, 'rgb(20,18,26)');
  const walk = smooth((tt - 0.8) / 1.4);
  const curl = smooth((tt - 2.2) / 0.6);
  const bx = lerp(W * 0.22, W * 0.6, walk);
  const col = 'rgb(140,90,55)';
  const by = H * 0.8 + curl * H * 0.02;
  ell(x, bx, by, W * lerp(0.07, 0.08, curl), H * lerp(0.1, 0.07, curl), col);
  const hx = bx - W * lerp(0.06, 0.07, curl);
  const hy = by - H * lerp(0.1, 0.02, curl);
  disc(x, hx, hy, H * 0.06, col);
  disc(x, hx - H * 0.04, hy - H * 0.05, H * 0.022, col);
  disc(x, hx + H * 0.04, hy - H * 0.05, H * 0.022, col);
  const asleep = tt > 2.8;
  if (asleep) line(x, [hx - H * 0.03, hy - H * 0.005, hx - H * 0.01, hy - H * 0.005], 'rgb(20,15,10)', Math.max(1, H * 0.01));
  else disc(x, hx - H * 0.02, hy - H * 0.01, H * 0.01, 'rgb(20,15,10)');
  const yawn = tt > 1.8 && tt < 2.4 ? Math.sin(((tt - 1.8) / 0.6) * Math.PI) : 0;
  if (yawn > 0) disc(x, hx - H * 0.04, hy + H * 0.02, H * 0.02 * yawn, 'rgb(60,20,20)');
  // breath bubbles as separate dots
  if (asleep) {
    for (let i = 0; i < 10; i++) {
      const ph = ((still ? 0.5 : tt * 0.4) + i / 10) % 1;
      disc(x, hx - H * 0.05 + Math.sin(ph * 6 + i) * W * 0.01, hy - H * 0.06 - ph * H * 0.2, dot(S) * (0.8 + ph * 0.6), 'rgba(200,220,255,' + (0.7 * (1 - ph)).toFixed(3) + ')');
    }
  }
  for (let i = 0; i < 26; i++) {
    const ph = ((still ? 0.3 : tt * 0.12) + rnd(i, 1)) % 1;
    const on = smooth((tt - 1.0 - rnd(i, 2)) / 0.4);
    if (on <= 0) continue;
    disc(x, W * rnd(i, 3) + Math.sin(tt + i) * W * 0.01, H * (0.36 + 0.52 * ph), dot(S), 'rgba(255,255,255,' + (0.85 * on).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
