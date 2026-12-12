/* Phil (love) — a ~7s story scene: a kid kneels by a bare patch of soil holding a tiny seed that glints; the kid plants it, waters it gently with a little can, and a sprout grows up into a flower whose petals are hearts, separate heart-pink dots floating up; then three pictograms (Philosophy, Philanthropy, Bibliophile) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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

function heart(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, c: string): void {
  disc(x, cx - r * 0.45, cy - r * 0.2, r * 0.5, c);
  disc(x, cx + r * 0.45, cy - r * 0.2, r * 0.5, c);
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(cx - r * 0.92, cy - r * 0.05);
  x.lineTo(cx, cy + r * 0.85);
  x.lineTo(cx + r * 0.92, cy - r * 0.05);
  x.closePath();
  x.fill();
}

function pictogram(x: CanvasRenderingContext2D, kind: number, R: number): void {
  if (kind === 0) {
    disc(x, -R * 0.1, R * 0.08, R * 0.16, 'rgb(240,200,160)');
    ell(x, R * 0.14, -R * 0.2, R * 0.16, R * 0.1, 'rgb(230,235,250)');
    disc(x, R * 0.04, -R * 0.06, R * 0.04, 'rgb(230,235,250)');
  } else if (kind === 1) {
    ell(x, 0, R * 0.2, R * 0.26, R * 0.1, 'rgb(240,200,160)');
    heart(x, 0, -R * 0.06, R * 0.18, 'rgb(240,90,120)');
  } else {
    x.fillStyle = 'rgb(90,140,220)';
    x.fillRect(-R * 0.3, -R * 0.06, R * 0.28, R * 0.32);
    x.fillStyle = 'rgb(110,160,240)';
    x.fillRect(R * 0.02, -R * 0.06, R * 0.28, R * 0.32);
    heart(x, 0, -R * 0.22, R * 0.12, 'rgb(240,90,120)');
  }
}

const LABELS = ['Philosophy', 'Philanthropy', 'Bibliophile'];

export const phil: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(28,30,46)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(110,80,55)';
  x.fillRect(0, H * 0.84, W, H * 0.16);
  const fx = W * 0.55;
  const kx = W * 0.3;
  // kid kneeling
  x.fillStyle = 'rgb(250,170,60)';
  x.fillRect(kx - W * 0.025, H * 0.66, W * 0.05, H * 0.12);
  disc(x, kx, H * 0.6, H * 0.055, 'rgb(240,200,160)');
  line(x, [kx - W * 0.02, H * 0.78, kx + W * 0.03, H * 0.82], 'rgb(60,70,100)', Math.max(2, H * 0.03));
  // watering can tilts
  const pour = tt > 1.2 && tt < 2.6 ? 1 : 0;
  x.save();
  x.translate(kx + W * 0.07, H * 0.64);
  x.rotate(pour * 0.5);
  x.fillStyle = 'rgb(110,170,240)';
  x.fillRect(-W * 0.03, -H * 0.04, W * 0.06, H * 0.08);
  line(x, [W * 0.03, -H * 0.02, W * 0.07, -H * 0.06], 'rgb(110,170,240)', Math.max(2, H * 0.02));
  x.restore();
  line(x, [kx + W * 0.025, H * 0.68, kx + W * 0.05, H * 0.66], 'rgb(240,200,160)', Math.max(2, H * 0.02));
  // sprout grows into a heart flower
  const grow = smooth((tt - 1.8) / 1.4);
  if (grow > 0) {
    const top = H * (0.84 - 0.3 * grow);
    line(x, [fx, H * 0.84, fx, top], 'rgb(90,170,80)', Math.max(2, H * 0.025));
    ell(x, fx - W * 0.025, H * 0.76, W * 0.025 * grow, H * 0.02 * grow, 'rgb(90,170,80)');
    const bloom = smooth((tt - 2.9) / 0.5);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * TAU;
      heart(x, fx + Math.cos(a) * H * 0.05 * bloom, top + Math.sin(a) * H * 0.05 * bloom, H * 0.035 * bloom, 'rgb(240,90,130)');
    }
    disc(x, fx, top, H * 0.025 * Math.max(0.3, bloom), 'rgb(250,210,80)');
  }
  if (tt < 1.0) disc(x, kx + W * 0.03, H * 0.7, H * 0.014, 'rgba(255,240,180,' + (0.5 + 0.5 * Math.sin(tt * 9)).toFixed(3) + ')');
  // separate dots: water drops, then floating pink dots
  if (tt > 1.2 && tt < 4.2) {
    for (let i = 0; i < 16; i++) {
      const k = ((tt - 1.2) * 1.0 + rnd(i, 1)) % 1;
      const love = tt > 2.6;
      if (love) disc(x, fx + (rnd(i, 2) - 0.5) * W * 0.3, H * (0.6 - 0.3 * k), dot(S), 'rgba(255,130,170,' + (1 - k).toFixed(3) + ')');
      else disc(x, lerp(kx + W * 0.13, fx, rnd(i, 3)), lerp(H * 0.6, H * 0.84, k), dot(S), 'rgba(150,210,255,' + (1 - k * 0.5).toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
