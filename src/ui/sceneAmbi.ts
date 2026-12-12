/* Ambi (both) — a ~7s story scene: a kid stands ready with both hands out while two shapes glint on either side; two balls fly in at once from the left and the right, and the kid catches both, one in each hand, with a burst of separate sparkle dots; then three pictograms (Ambidextrous, Ambiguous, Amphibian) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function kid(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, c: string): void {
  x.fillStyle = c;
  x.fillRect(cx - s * 0.3, cy - s * 1.6, s * 0.6, s * 1.0);
  disc(x, cx, cy - s * 1.95, s * 0.42, 'rgb(240,200,160)');
  line(x, [cx - s * 0.15, cy - s * 0.6, cx - s * 0.2, cy], 'rgb(60,70,100)', Math.max(2, s * 0.2));
  line(x, [cx + s * 0.15, cy - s * 0.6, cx + s * 0.2, cy], 'rgb(60,70,100)', Math.max(2, s * 0.2));
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    for (const s of [-1, 1]) {
      ell(x, s * R * 0.16, R * 0.06, R * 0.12, R * 0.14, 'rgb(240,200,160)');
      for (let i = 0; i < 3; i++) line(x, [s * R * (0.1 + i * 0.05), -R * 0.04, s * R * (0.1 + i * 0.05), -R * 0.24], 'rgb(240,200,160)', Math.max(1.5, R * 0.05));
    }
  } else if (kind === 1) {
    line(x, [-R * 0.3, -R * 0.08, R * 0.1, -R * 0.08], 'rgb(140,210,250)', Math.max(2, R * 0.07));
    line(x, [R * 0.02, -R * 0.18, R * 0.12, -R * 0.08, R * 0.02, R * 0.02], 'rgb(140,210,250)', Math.max(2, R * 0.07));
    line(x, [R * 0.3, R * 0.14, -R * 0.1, R * 0.14], 'rgb(250,180,90)', Math.max(2, R * 0.07));
    line(x, [-R * 0.02, R * 0.04, -R * 0.12, R * 0.14, -R * 0.02, R * 0.24], 'rgb(250,180,90)', Math.max(2, R * 0.07));
  } else {
    x.fillStyle = 'rgb(80,150,220)';
    x.fillRect(-R * 0.36, R * 0.1, R * 0.36, R * 0.2);
    x.fillStyle = 'rgb(150,110,70)';
    x.fillRect(0, R * 0.1, R * 0.36, R * 0.2);
    disc(x, 0, -R * 0.02, R * 0.16, 'rgb(110,200,90)');
    disc(x, -R * 0.08, -R * 0.16, R * 0.06, 'rgb(110,200,90)');
    disc(x, R * 0.08, -R * 0.16, R * 0.06, 'rgb(110,200,90)');
  }
}

const LABELS = ['Ambidextrous', 'Ambiguous', 'Amphibian'];

export const ambi: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(26,30,48)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(80,120,80)';
  x.fillRect(0, H * 0.86, W, H * 0.14);
  const cx = W * 0.5;
  kid(x, cx, H * 0.86, H * 0.12, 'rgb(250,170,60)');
  const fly = smooth((tt - 1.0) / 1.2);
  const caught = fly >= 1;
  const lift = smooth((tt - 2.4) / 0.4);
  const hy = H * (0.68 - 0.08 * lift);
  for (const s of [-1, 1]) {
    line(x, [cx + s * H * 0.04, H * 0.7, cx + s * W * 0.1, hy], 'rgb(240,200,160)', Math.max(2, H * 0.025));
    const bx = lerp(cx + s * W * 0.55, cx + s * W * 0.1, fly);
    const by = lerp(H * 0.55, hy, fly) - Math.sin(Math.PI * fly) * H * 0.12;
    disc(x, caught ? cx + s * W * 0.1 : bx, caught ? hy - H * 0.03 : by, H * 0.045, s < 0 ? 'rgb(240,90,110)' : 'rgb(90,170,240)');
  }
  if (tt < 1.0) {
    disc(x, W * 0.06, H * 0.55, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
    disc(x, W * 0.94, H * 0.55, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.cos(tt * 9)).toFixed(3) + ')');
  }
  // separate sparkle dots: trails, then a burst at the catch
  if (tt > 1.0 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.0) * 1.0 + rnd(i, 1)) % 1;
      const s = i % 2 ? 1 : -1;
      const a = rnd(i, 2) * TAU;
      disc(x, cx + s * W * 0.1 + Math.cos(a) * W * 0.08 * k, H * 0.62 + Math.sin(a) * H * 0.2 * k, dot(S), 'rgba(255,240,170,' + (1 - k).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
