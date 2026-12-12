/* Tang (touch) — a ~7s story scene: a little snail rests on a leaf in a dark garden, one glint on its shell; a fingertip slowly reaches in and gently touches its horn, the snail pulls its head in with a ring of separate ripple dots, then slowly peeks back out; then three pictograms (Tangible, Tactile, Tangent) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

import { disc, type SceneFn } from './sceneUtil';
import { lerp, loopVeil, payoff, smooth, storyScale } from './sceneStory';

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
    x.fillStyle = 'rgb(250,170,90)';
    x.fillRect(-R * 0.14, -R * 0.24, R * 0.28, R * 0.28);
    ell(x, 0, R * 0.14, R * 0.26, R * 0.12, 'rgb(240,200,160)');
  } else if (kind === 1) {
    ell(x, 0, -R * 0.04, R * 0.12, R * 0.22, 'rgb(240,200,160)');
    for (let i = 0; i < 3; i++) disc(x, -R * 0.16 + i * R * 0.16, R * 0.28, R * 0.05, 'rgb(140,210,250)');
  } else {
    x.strokeStyle = 'rgb(140,210,250)';
    x.lineWidth = Math.max(1.5, R * 0.06);
    x.beginPath();
    x.arc(0, R * 0.06, R * 0.2, 0, TAU);
    x.stroke();
    line(x, [-R * 0.34, -R * 0.14, R * 0.34, -R * 0.14], 'rgb(250,200,90)', Math.max(1.5, R * 0.06));
  }
}

const LABELS = ['Tangible', 'Tactile', 'Tangent'];

export const tang: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(20,30,30)';
  x.fillRect(0, 0, W, H);

  ell(x, W * 0.45, H * 0.84, W * 0.3, H * 0.08, 'rgb(70,140,70)');
  const sx = W * 0.42;
  const sy = H * 0.74;
  const touch = smooth((tt - 0.8) / 0.9);
  const hide = smooth((tt - 1.7) / 0.2) * (1 - smooth((tt - 2.8) / 0.8));
  // snail body and shell
  const head = 1 - hide;
  ell(x, sx + W * 0.04 * head, sy + H * 0.04, W * (0.06 + 0.05 * head), H * 0.035, 'rgb(200,190,150)');
  if (head > 0.2) {
    const hx = sx + W * 0.1 * head;
    line(x, [hx, sy + H * 0.02, hx + W * 0.01, sy - H * 0.08 * head], 'rgb(200,190,150)', Math.max(2, H * 0.018));
    line(x, [hx - W * 0.02, sy + H * 0.02, hx - W * 0.02, sy - H * 0.06 * head], 'rgb(200,190,150)', Math.max(2, H * 0.018));
    disc(x, hx + W * 0.01, sy - H * 0.08 * head, H * 0.012, 'rgb(40,30,30)');
  }
  disc(x, sx, sy - H * 0.04, H * 0.12, 'rgb(190,120,70)');
  x.strokeStyle = 'rgb(140,80,50)';
  x.lineWidth = Math.max(1.5, H * 0.015);
  x.beginPath();
  x.arc(sx, sy - H * 0.02, H * 0.05, 0, TAU * 0.8);
  x.stroke();
  // a fingertip reaches in from the right
  const fx = lerp(W * 1.05, sx + W * 0.13, touch) + hide * W * 0.04;
  const fy = sy - H * 0.1;
  x.fillStyle = 'rgb(240,200,160)';
  x.fillRect(fx, fy - H * 0.03, W * 0.3, H * 0.06);
  disc(x, fx, fy, H * 0.03, 'rgb(240,200,160)');
  if (tt < 0.8) disc(x, sx + W * 0.02, sy - H * 0.08, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate ripple dots ring out from the touch
  if (tt > 1.6 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.6) * 0.9 + (i % 2) * 0.5) % 1;
      const a = (i / 16) * TAU;
      disc(x, sx + W * 0.11 + Math.cos(a) * W * 0.12 * k, fy + Math.sin(a) * H * 0.2 * k, dot(S), 'rgba(200,240,210,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
