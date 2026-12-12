/* Quint (five) — a ~7s story scene: a closed fist rests on a sandy beach; the fingers pop open one by one, and with each a starfish arm grows on a starfish in the sand beside it until it has its full set, bubble dots rising from a tide pool; then three pictograms (Quintet, Quintuple, Quintessential) snap together. No words unless opts.reveal; reduced motion is one calm frame. */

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
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - Math.PI / 2;
      disc(x, Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3, R * 0.1, 'rgb(250,200,90)');
    }
  } else if (kind === 1) {
    for (let i = 0; i < 5; i++) {
      x.fillStyle = 'rgb(120,200,250)';
      x.fillRect(-R * 0.42 + i * R * 0.18, R * 0.3 - (i + 1) * R * 0.12, R * 0.12, (i + 1) * R * 0.12);
    }
  } else {
    disc(x, 0, 0, R * 0.2, 'rgb(250,240,200)');
    disc(x, 0, 0, R * 0.36, 'rgba(250,240,200,0.3)');
  }
}

const LABELS = ['Quintet', 'Quintuple', 'Quintessential'];

export const quint: SceneFn = (x, W, H, t, pal, opts) => {
  const still = opts?.still === true;
  const tt = still ? 6.4 : t % 7.2;
  const S = storyScale(H);
  void pal;
  x.fillStyle = 'rgb(24,40,56)';
  x.fillRect(0, 0, W, H);

  x.fillStyle = 'rgb(230,200,140)';
  x.fillRect(0, H * 0.7, W, H * 0.3);
  ell(x, W * 0.86, H * 0.86, W * 0.12, H * 0.07, 'rgb(60,130,180)');
  for (let i = 0; i < 16; i++) {
    const ph = ((still ? 0.4 : tt * 0.5) + rnd(i, 1)) % 1;
    disc(x, W * (0.78 + 0.16 * rnd(i, 2)), H * (0.86 - ph * 0.4), dot(S), 'rgba(200,235,255,' + (0.8 * (1 - ph)).toFixed(3) + ')');
  }
  // the hand: palm and five fingers that pop up one at a time
  const hx = W * 0.25;
  const hy = H * 0.8;
  const skin = 'rgb(160,100,70)';
  ell(x, hx, hy, W * 0.06, H * 0.08, skin);
  let n = 0;
  for (let i = 0; i < 5; i++) {
    const k = smooth((tt - 0.8 - i * 0.5) / 0.25);
    if (k > 0.5) n++;
    const a = -Math.PI * (0.95 - i * 0.2);
    const len = lerp(H * 0.03, i === 0 ? H * 0.11 : H * 0.15, k);
    line(x, [hx + Math.cos(a) * W * 0.035, hy + Math.sin(a) * H * 0.05, hx + Math.cos(a) * (W * 0.035 + len), hy + Math.sin(a) * (H * 0.05 + len)], skin, Math.max(3, H * 0.04));
  }
  // the starfish grows one arm per finger
  const sx = W * 0.56;
  const sy = H * 0.8;
  for (let i = 0; i < 5; i++) {
    const k = smooth((tt - 0.8 - i * 0.5) / 0.3);
    if (k <= 0) continue;
    const a = (i / 5) * TAU - Math.PI / 2;
    line(x, [sx, sy, sx + Math.cos(a) * H * 0.13 * k, sy + Math.sin(a) * H * 0.13 * k], 'rgb(250,120,80)', Math.max(4, H * 0.06));
  }
  disc(x, sx, sy, H * 0.05, 'rgb(250,140,90)');
  if (n === 5 && tt < 4.4) {
    const p = smooth((tt - 3.2) / 0.3) * (1 - smooth((tt - 4.0) / 0.4));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      disc(x, sx + Math.cos(a) * H * 0.2, sy + Math.sin(a) * H * 0.16, dot(S), 'rgba(255,240,170,' + p.toFixed(3) + ')');
    }
  }

  payoff(x, tt, { cx: W * 0.5, cy: H * 0.17, R: Math.min(0.075 * W, 0.15 * H), S, spread: W * 0.3, t0: 4.4, draw: pictogram, labels: LABELS, reveal: opts?.reveal === true });
  loopVeil(x, W, H, tt, 7.2, still);
};
