/* Cresc (grow) — a ~7s story scene: a tiny green bump sits in a garden patch under the night sky; it swells bigger and bigger into a giant round pumpkin with a curly vine while separate sparkle dots twinkle; then three pictograms (Crescent, Accretion, Concrete) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.38, 'rgb(250,225,130)');
    disc(x, R * 0.16, -R * 0.06, R * 0.32, 'rgb(30,36,50)');
  } else if (kind === 1) {
    disc(x, 0, 0, R * 0.2, 'rgb(200,170,140)');
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      disc(x, Math.cos(a) * R * 0.36, Math.sin(a) * R * 0.36, R * 0.06, 'rgb(200,170,140)');
    }
  } else {
    x.fillStyle = 'rgb(170,175,185)';
    x.fillRect(-R * 0.4, -R * 0.26, R * 0.8, R * 0.52);
    for (let i = 0; i < 5; i++) disc(x, (rnd(i, 7) - 0.5) * R * 0.6, (rnd(i, 8) - 0.5) * R * 0.36, R * 0.05, 'rgb(120,125,135)');
  }
}

const LABELS = ['Crescent', 'Accretion', 'Concrete'];

export const cresc: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(18,20,34)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(90,60,40)';
  x.fillRect(0, H * 0.88, W, H * 0.12);
  const g = smooth((tt - 0.6) / 3.2);
  const cx = W * 0.5;
  const ground = H * 0.9;
  const r = lerp(H * 0.03, H * 0.24, g);
  // vine
  x.strokeStyle = 'rgb(70,150,70)';
  x.lineWidth = Math.max(2, H * 0.02);
  x.beginPath();
  x.moveTo(W * 0.15, ground - H * 0.02);
  x.quadraticCurveTo(W * 0.3, ground - H * 0.12 * g, cx - r * 0.6, ground - r * 1.2);
  x.stroke();
  for (let i = 0; i < 3; i++) ell(x, W * (0.2 + 0.08 * i), ground - H * (0.05 + 0.03 * g), W * 0.025 * (0.4 + g), H * 0.035 * (0.4 + g), 'rgb(80,170,80)');
  // the pumpkin: three lobes
  const col = g < 0.3 ? 'rgb(120,190,80)' : 'rgb(245,140,40)';
  ell(x, cx - r * 0.45, ground - r, r * 0.6, r, col);
  ell(x, cx + r * 0.45, ground - r, r * 0.6, r, col);
  ell(x, cx, ground - r, r * 0.65, r, g < 0.3 ? 'rgb(140,205,90)' : 'rgb(250,160,60)');
  x.fillStyle = 'rgb(90,120,50)';
  x.fillRect(cx - r * 0.08, ground - r * 2.15, r * 0.16, r * 0.25);
  for (let i = 0; i < 26; i++) {
    const tw = 0.5 + 0.5 * Math.sin(tt * 4 + i * 2.3);
    const on = smooth((tt - 1.0 - rnd(i, 1)) / 0.4);
    if (on <= 0) continue;
    const a = rnd(i, 2) * TAU;
    const d = r * (1.3 + 0.6 * rnd(i, 3));
    const yy = ground - r + Math.sin(a) * d * 0.8;
    if (yy > ground - H * 0.02 || yy < H * 0.36) continue;
    disc(x, cx + Math.cos(a) * d * 1.4, yy, dot(S), 'rgba(255,240,170,' + (0.9 * tw * on).toFixed(3) + ')');
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
