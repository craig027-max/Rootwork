/* Epi (upon) — a ~7s story scene: a plain bare cupcake sits on a plate under a dim glow; a swirl of frosting piles up on top, separate sprinkle dots rain down upon it, and a cherry drops onto the very top with a bounce; then three pictograms (Epidemic, Epilogue, Epidermis) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, 0, 0, R * 0.2, 'rgb(90,160,230)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      disc(x, Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3, R * 0.05, 'rgb(240,110,110)');
    }
  } else if (kind === 1) {
    x.fillStyle = 'rgb(150,90,200)';
    x.fillRect(-R * 0.24, -R * 0.3, R * 0.48, R * 0.6);
    x.fillStyle = 'rgb(240,235,220)';
    x.fillRect(R * 0.14, -R * 0.28, R * 0.06, R * 0.56);
    x.fillStyle = 'rgb(250,200,60)';
    x.fillRect(-R * 0.06, -R * 0.3, R * 0.06, R * 0.38);
  } else {
    x.fillStyle = 'rgb(240,190,150)';
    x.fillRect(-R * 0.34, -R * 0.04, R * 0.68, R * 0.14);
    x.fillStyle = 'rgb(220,120,110)';
    x.fillRect(-R * 0.34, R * 0.1, R * 0.68, R * 0.18);
    for (let i = 0; i < 4; i++) line(x, [-R * 0.24 + i * R * 0.16, -R * 0.04, -R * 0.22 + i * R * 0.16, -R * 0.16], 'rgb(120,80,60)', Math.max(1, R * 0.03));
  }
}

const LABELS = ['Epidemic', 'Epilogue', 'Epidermis'];
const SPR = ['rgb(250,90,120)', 'rgb(90,200,250)', 'rgb(250,220,80)', 'rgb(140,230,120)'];

export const epi: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(34,26,40)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(200,200,215)';
  ell(x, W * 0.5, H * 0.88, W * 0.16, H * 0.05, 'rgb(200,200,215)');
  const cx = W * 0.5;
  // the cupcake
  x.fillStyle = 'rgb(200,140,80)';
  x.beginPath();
  x.moveTo(cx - W * 0.08, H * 0.66);
  x.lineTo(cx + W * 0.08, H * 0.66);
  x.lineTo(cx + W * 0.06, H * 0.87);
  x.lineTo(cx - W * 0.06, H * 0.87);
  x.closePath();
  x.fill();
  ell(x, cx, H * 0.66, W * 0.085, H * 0.06, 'rgb(170,110,60)');
  // frosting piles up in layers
  const fr = smooth((tt - 0.8) / 1.2);
  for (let i = 0; i < 3; i++) {
    const g = Math.max(0, Math.min(1, fr * 3 - i));
    if (g <= 0) continue;
    ell(x, cx, H * (0.63 - i * 0.06), W * (0.09 - i * 0.025) * g, H * 0.045 * g, 'rgb(255,200,225)');
  }
  // cherry drops on top
  const ch = smooth((tt - 2.6) / 0.5);
  const bounce = tt > 3.1 && tt < 3.6 ? Math.abs(Math.sin((tt - 3.1) * TAU)) * H * 0.04 : 0;
  if (tt > 2.6) {
    const cy = lerp(H * 0.2, H * 0.44, ch) - bounce;
    line(x, [cx, cy - H * 0.03, cx + W * 0.015, cy - H * 0.08], 'rgb(90,150,70)', Math.max(1.5, H * 0.012));
    disc(x, cx, cy, H * 0.04, 'rgb(220,40,60)');
    disc(x, cx - H * 0.012, cy - H * 0.012, H * 0.01, 'rgb(255,170,180)');
  }
  if (tt < 0.8) disc(x, cx, H * 0.5, H * 0.012, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate sprinkle dots rain down upon it
  if (tt > 1.4 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.4) * 0.9 + rnd(i, 1)) % 1;
      disc(x, cx + (rnd(i, 2) - 0.5) * W * 0.3, lerp(H * 0.38, H * 0.62, k), dot(S), SPR[i % 4] ?? 'rgb(250,90,120)');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
