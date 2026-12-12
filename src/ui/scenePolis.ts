/* Polis (city) — a ~7s story scene: one tiny hut sits on a dark hill with a single flickering light; walls ring the hill, little houses fill the slopes, a columned hall rises on the top and separate torch-light dots twinkle on; then three pictograms (Metropolis, Politics, Acropolis) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { loopVeil, payoff, rnd, smooth, storyScale } from './sceneStory';

const dot = (S: number): number => Math.min(3, Math.max(2.4, 2 * S));
const TAU = Math.PI * 2;
function ell(x: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, c: string): void {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(cx, cy, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
  x.fill();
}

function hall(x: CanvasRenderingContext2D, cx: number, base: number, w: number, h: number, c: string): void {
  x.fillStyle = c;
  x.fillRect(cx - w / 2, base - h * 0.12, w, h * 0.12);
  for (let i = 0; i < 4; i++) x.fillRect(cx - w / 2 + w * 0.06 + i * w * 0.27, base - h * 0.8, w * 0.1, h * 0.68);
  x.beginPath();
  x.moveTo(cx - w * 0.56, base - h * 0.8);
  x.lineTo(cx, base - h);
  x.lineTo(cx + w * 0.56, base - h * 0.8);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    const hs = [0.5, 0.7, 0.4, 0.6];
    for (let i = 0; i < 4; i++) {
      x.fillStyle = 'rgb(150,170,230)';
      x.fillRect(-R * 0.34 + i * R * 0.18, R * 0.32 - R * (hs[i] ?? 0.5), R * 0.14, R * (hs[i] ?? 0.5));
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(200,140,90)';
    x.fillRect(-R * 0.26, -R * 0.02, R * 0.52, R * 0.32);
    x.fillStyle = 'rgb(30,30,40)';
    x.fillRect(-R * 0.12, -R * 0.02, R * 0.24, R * 0.04);
    x.fillStyle = 'rgb(245,245,250)';
    x.fillRect(-R * 0.09, -R * 0.3, R * 0.18, R * 0.28);
  } else {
    ell(x, 0, R * 0.32, R * 0.4, R * 0.14, 'rgb(120,160,90)');
    hall(x, 0, R * 0.22, R * 0.46, R * 0.46, 'rgb(240,235,220)');
  }
}

const LABELS = ['Metropolis', 'Politics', 'Acropolis'];

export const polis: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(16,20,40)';
  x.fillRect(0, 0, W, H);

  ell(x, W * 0.5, H * 1.05, W * 0.42, H * 0.5, 'rgb(60,90,60)');
  const wall = smooth((tt - 0.9) / 0.8);
  const homes = smooth((tt - 1.5) / 1.2);
  const top = smooth((tt - 2.4) / 0.9);
  if (wall > 0) {
    x.strokeStyle = 'rgba(190,170,140,' + wall.toFixed(3) + ')';
    x.lineWidth = Math.max(2, H * 0.03);
    x.beginPath();
    x.ellipse(W * 0.5, H * 1.05, W * 0.36, H * 0.4, 0, Math.PI * 1.08, Math.PI * (1.08 + 0.84 * wall));
    x.stroke();
  }
  for (let i = 0; i < 8; i++) {
    if (homes < (i + 1) / 9) continue;
    const hx = W * (0.24 + i * 0.075);
    const hy = H * (0.86 - Math.sin((i / 7) * Math.PI) * 0.14);
    x.fillStyle = 'rgb(230,200,160)';
    x.fillRect(hx - W * 0.022, hy - H * 0.06, W * 0.044, H * 0.06);
    x.fillStyle = 'rgb(200,90,70)';
    x.beginPath();
    x.moveTo(hx - W * 0.028, hy - H * 0.06);
    x.lineTo(hx, hy - H * 0.1);
    x.lineTo(hx + W * 0.028, hy - H * 0.06);
    x.closePath();
    x.fill();
  }
  // the first hut, then the columned hall rising on the top
  x.fillStyle = 'rgb(170,130,90)';
  x.fillRect(W * 0.47, H * 0.6, W * 0.06, H * 0.06);
  if (top > 0) hall(x, W * 0.5, H * 0.6, W * 0.14 * top, H * 0.2 * top, 'rgb(240,235,220)');
  if (tt < 1.0) disc(x, W * 0.5, H * 0.63, H * 0.012, 'rgba(255,210,120,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate torch-light dots twinkle on
  if (tt > 1.5 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.5) * 1.2 + rnd(i, 1)) % 1;
      disc(x, W * (0.2 + 0.6 * rnd(i, 2)), H * (0.64 + 0.28 * rnd(i, 3)), dot(S), 'rgba(255,210,110,' + (0.4 + 0.6 * Math.sin(k * Math.PI)).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
